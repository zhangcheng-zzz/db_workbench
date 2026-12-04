import fs from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import tls from "node:tls";
import { fileURLToPath } from "node:url";
import mysql, { escapeId } from "mysql2/promise";

const name = "dsh-db";
const inject = ["tools"];

const DEFAULTS = Object.freeze({
  maxRows: 500,
  autoLimit: 500,
  queryTimeoutMs: 20_000,
  connectTimeoutMs: 8_000
});

const CRLF = Buffer.from("\r\n");

class DbError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = "DbError";
    this.status = status;
  }
}

function cleanText(value, max = 200) {
  return String(value ?? "").trim().slice(0, max);
}

function clampInteger(value, fallback, min, max) {
  const parsed = Number.parseInt(String(value), 10);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

// 为未带 LIMIT 的 SELECT/WITH 追加服务端行数上限，避免一键 select * 拉全表卡死。
function applyAutoLimit(sql, autoLimit) {
  if (!autoLimit || autoLimit <= 0) return sql;
  const statement = String(sql ?? "").trim().replace(/;\s*$/, "");
  if (!/^\s*(select|with)\b/i.test(statement)) return statement;
  if (/\blimit\b/i.test(statement)) return statement;
  return `${statement} LIMIT ${autoLimit}`;
}

function defaultId(connection) {
  if (connection.type === "mysql") {
    const user = connection.user ? connection.user + "@" : "";
    return `mysql://${user}${connection.host}:${connection.port}/${connection.database || ""}`;
  }
  return `redis://${connection.host}:${connection.port}/${connection.db}`;
}

function normalizeConnection(input, extras = {}) {
  if (!input || typeof input !== "object") throw new DbError("连接配置必须是对象", 400);
  const type = cleanText(input.type, 20).toLowerCase();
  if (type !== "mysql" && type !== "redis") throw new DbError("连接类型只支持 mysql 或 redis", 422);
  const host = cleanText(input.host, 200) || "127.0.0.1";
  const port = clampInteger(input.port, type === "mysql" ? 3306 : 6379, 1, 65_535);
  const connection = {
    id: cleanText(input.id, 120),
    type,
    label: cleanText(input.label, 80) || `${host}:${port}`,
    host,
    port,
    password: typeof input.password === "string" ? input.password : ""
  };
  if (type === "mysql") {
    connection.user = cleanText(input.user, 120) || "root";
    connection.database = cleanText(input.database, 120);
    connection.ssl = Boolean(input.ssl);
  } else {
    connection.username = cleanText(input.username, 120);
    connection.db = clampInteger(input.db, 0, 0, 15);
    connection.tls = Boolean(input.tls);
  }
  connection.id = connection.id || extras.id || defaultId(connection);
  return connection;
}

function normalizeConfig(raw) {
  let connections = [];
  if (Array.isArray(raw)) connections = raw;
  else if (raw && typeof raw === "object" && Array.isArray(raw.connections)) connections = raw.connections;
  else if (raw === null || raw === undefined) connections = [];
  else throw new DbError("配置文件格式应为 { \"connections\": [...] }", 500);
  return {
    connections: connections.map((item, index) => {
      try {
        return normalizeConnection(item);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new DbError(`第 ${index + 1} 个连接配置无效：${message}`, 500);
      }
    })
  };
}

async function loadConfig(file) {
  let text;
  try {
    text = await fs.readFile(file, "utf8");
  } catch (error) {
    if (error && error.code === "ENOENT") return { connections: [] };
    throw error;
  }
  if (!text.trim()) return { connections: [] };
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new DbError(`配置文件 ${path.basename(file)} 不是合法 JSON：${message}`, 500);
  }
  return normalizeConfig(raw);
}

async function saveConfig(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const serialized = JSON.stringify({ connections: data.connections }, null, 2) + "\n";
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, serialized, { encoding: "utf8", mode: 0o600 });
  await fs.rename(tmp, file);
}

// ---- Redis 最小 RESP 客户端（node:net / node:tls，零依赖） ----

function encodeRespCommand(args) {
  const parts = [Buffer.from(`*${args.length}\r\n`, "utf8")];
  for (const arg of args) {
    const buf = Buffer.isBuffer(arg) ? arg : Buffer.from(String(arg), "utf8");
    parts.push(Buffer.from(`$${buf.length}\r\n`, "utf8"), buf, CRLF);
  }
  return Buffer.concat(parts);
}

function parseResp(buffer, offset = 0, depth = 0) {
  if (depth > 64) throw new DbError("Redis 响应嵌套过深", 502);
  if (offset >= buffer.length) return null;
  const type = String.fromCharCode(buffer[offset]);
  const lineEnd = buffer.indexOf(CRLF, offset + 1);
  if (lineEnd === -1) return null;
  const line = buffer.toString("utf8", offset + 1, lineEnd);
  const next = lineEnd + 2;
  if (type === "+") return { value: line, offset: next };
  if (type === "-") {
    const error = new DbError(line, 502);
    error.redis = true;
    return { value: error, offset: next };
  }
  if (type === ":") return { value: Number(line), offset: next };
  if (type === "$") {
    const len = Number(line);
    if (len === -1) return { value: null, offset: next };
    if (len < 0) throw new DbError(`无效的 Redis 批量字符串长度：${line}`, 502);
    if (buffer.length < next + len + 2) return null;
    return { value: buffer.toString("utf8", next, next + len), offset: next + len + 2 };
  }
  if (type === "*") {
    const count = Number(line);
    if (count === -1) return { value: null, offset: next };
    if (count < 0) throw new DbError(`无效的 Redis 数组长度：${line}`, 502);
    const items = [];
    let cursor = next;
    for (let i = 0; i < count; i += 1) {
      const item = parseResp(buffer, cursor, depth + 1);
      if (item === null) return null;
      items.push(item.value);
      cursor = item.offset;
    }
    return { value: items, offset: cursor };
  }
  throw new DbError(`无法解析的 Redis 响应类型：${type}`, 502);
}

function normalizeRedisValue(value) {
  if (value instanceof Error) return { error: value.message };
  if (Array.isArray(value)) return value.map(normalizeRedisValue);
  return value;
}

function tokenizeCommand(text) {
  const source = String(text ?? "");
  const tokens = [];
  let index = 0;
  while (index < source.length) {
    while (index < source.length && /\s/.test(source[index])) index += 1;
    if (index >= source.length) break;
    let token = "";
    let quote = null;
    while (index < source.length) {
      const ch = source[index];
      if (quote) {
        if (ch === "\\" && index + 1 < source.length) { token += source[index + 1]; index += 2; continue; }
        if (ch === quote) { quote = null; index += 1; continue; }
        token += ch; index += 1;
      } else if (ch === '"' || ch === "'") {
        quote = ch; index += 1;
      } else if (/\s/.test(ch)) {
        break;
      } else {
        token += ch; index += 1;
      }
    }
    tokens.push(token);
  }
  return tokens;
}

function wrapNetError(error, host, port) {
  const message = error instanceof Error ? error.message : String(error);
  return new DbError(`无法连接 Redis（${host}:${port}）：${message}`, 502);
}

class RedisSession {
  constructor(options) {
    this.options = options;
    this.socket = null;
    this.buffer = Buffer.alloc(0);
    this.pending = [];
    this.closed = false;
  }

  connect() {
    return new Promise((resolve, reject) => {
      const { host, port, tls: useTls, connectTimeoutMs, tlsRejectUnauthorized } = this.options;
      let settled = false;
      const fail = (error) => { if (!settled) { settled = true; reject(error); } };
      const socket = useTls
        ? tls.connect({ host, port, servername: host, rejectUnauthorized: tlsRejectUnauthorized !== false })
        : net.connect({ host, port });
      this.socket = socket;
      socket.setNoDelay(true);
      if (connectTimeoutMs) {
        socket.setTimeout(connectTimeoutMs, () => {
          socket.destroy(new DbError(`连接 Redis 超时（${host}:${port}）`, 504));
        });
      }
      socket.once(useTls ? "secureConnect" : "connect", () => {
        if (settled) return;
        settled = true;
        socket.setTimeout(0);
        resolve();
      });
      socket.on("data", (chunk) => this.onData(chunk));
      socket.once("error", (error) => {
        this.failAll(error);
        fail(wrapNetError(error, host, port));
      });
      socket.once("close", () => {
        this.closed = true;
        this.failAll(new DbError("Redis 连接已关闭", 502));
      });
    });
  }

  onData(chunk) {
    this.buffer = this.buffer.length ? Buffer.concat([this.buffer, chunk]) : chunk;
    while (this.pending.length) {
      let parsed;
      try {
        parsed = parseResp(this.buffer, 0, 0);
      } catch (error) {
        this.failAll(error);
        return;
      }
      if (parsed === null) return;
      this.buffer = this.buffer.subarray(parsed.offset);
      const entry = this.pending.shift();
      if (parsed.value instanceof Error) entry.reject(parsed.value);
      else entry.resolve(parsed.value);
    }
  }

  failAll(error) {
    const entries = this.pending;
    this.pending = [];
    for (const entry of entries) entry.reject(error instanceof Error ? error : new DbError(String(error), 502));
  }

  command(args) {
    if (this.closed || !this.socket || this.socket.destroyed) {
      return Promise.reject(new DbError("Redis 连接不可用", 502));
    }
    return new Promise((resolve, reject) => {
      const timeoutMs = this.options.commandTimeoutMs || DEFAULTS.queryTimeoutMs;
      const timer = setTimeout(() => reject(new DbError("Redis 命令超时", 504)), timeoutMs);
      this.pending.push({
        resolve: (value) => { clearTimeout(timer); resolve(value); },
        reject: (error) => { clearTimeout(timer); reject(error); }
      });
      this.socket.write(encodeRespCommand(args));
    });
  }

  close() {
    this.closed = true;
    this.failAll(new DbError("Redis 连接已关闭", 502));
    if (this.socket && !this.socket.destroyed) this.socket.destroy();
  }
}

async function runRedisCommand(connection, commandText, options) {
  const args = tokenizeCommand(commandText);
  if (!args.length) throw new DbError("Redis 命令不能为空", 422);
  const session = new RedisSession({
    host: connection.host,
    port: connection.port,
    password: connection.password || "",
    username: connection.username || "",
    db: connection.db || 0,
    tls: Boolean(connection.tls),
    connectTimeoutMs: options.connectTimeoutMs,
    commandTimeoutMs: options.queryTimeoutMs
  });
  const started = Date.now();
  try {
    await session.connect();
    if (connection.password) {
      const auth = connection.username ? ["AUTH", connection.username, connection.password] : ["AUTH", connection.password];
      await session.command(auth);
    }
    if (connection.db) await session.command(["SELECT", String(connection.db)]);
    const reply = await session.command(args);
    return { command: args, reply: normalizeRedisValue(reply), durationMs: Date.now() - started };
  } finally {
    session.close();
  }
}

async function runMysqlQuery(connection, sql, options, params) {
  const statement = String(sql ?? "").trim();
  if (!statement) throw new DbError("SQL 不能为空", 422);
  let conn;
  try {
    conn = await mysql.createConnection({
      host: connection.host,
      port: connection.port,
      user: connection.user,
      password: connection.password || "",
      database: connection.database || undefined,
      ssl: connection.ssl ? {} : undefined,
      connectTimeout: options.connectTimeoutMs,
      dateStrings: true,
      supportBigNumbers: true,
      bigNumberStrings: true,
      multipleStatements: false
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new DbError(`MySQL 连接失败：${message}`, 502);
  }
  const started = Date.now();
  try {
    const [rows, fields] = await conn.query({ sql: statement, values: params, timeout: options.queryTimeoutMs });
    if (Array.isArray(fields)) {
      const columns = fields.map((field) => field.name);
      const truncated = rows.length > options.maxRows;
      return {
        kind: "rows",
        columns,
        rows: truncated ? rows.slice(0, options.maxRows) : rows,
        rowCount: rows.length,
        truncated,
        durationMs: Date.now() - started
      };
    }
    return {
      kind: "ok",
      affectedRows: Number(rows.affectedRows) || 0,
      insertId: rows.insertId ?? null,
      info: rows.info ?? "",
      durationMs: Date.now() - started
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new DbError(`MySQL 执行失败：${message}`, 502);
  } finally {
    try { await conn.end(); } catch { /* 忽略关闭错误 */ }
  }
}

function createService(options) {
  const settings = {
    file: options.file,
    maxRows: clampInteger(options.maxRows, DEFAULTS.maxRows, 1, 10_000),
    autoLimit: clampInteger(options.autoLimit, DEFAULTS.autoLimit, 0, 100_000),
    queryTimeoutMs: clampInteger(options.queryTimeoutMs, DEFAULTS.queryTimeoutMs, 1000, 120_000),
    connectTimeoutMs: clampInteger(options.connectTimeoutMs, DEFAULTS.connectTimeoutMs, 1000, 60_000)
  };
  // 元数据（库/表/列）列表不应被结果的 maxRows 截断，否则对象列表会缺项。
  const metaSettings = { ...settings, maxRows: 100_000 };

  const findConnection = (data, id) => {
    const connection = data.connections.find((item) => item.id === String(id));
    if (!connection) throw new DbError(`未找到连接：${id}`, 404);
    return connection;
  };
  const loadMysqlConnection = async (id) => {
    const data = await loadConfig(settings.file);
    const connection = findConnection(data, id);
    if (connection.type !== "mysql") throw new DbError("该连接不是 MySQL 连接", 422);
    return connection;
  };

  return {
    settings,
    async list() {
      const data = await loadConfig(settings.file);
      return { file: settings.file, connections: data.connections };
    },
    async save(input) {
      const data = await loadConfig(settings.file);
      const connection = normalizeConnection(input);
      const index = data.connections.findIndex((item) => item.id === connection.id);
      if (index >= 0) data.connections[index] = { ...data.connections[index], ...connection };
      else data.connections.push(connection);
      await saveConfig(settings.file, data);
      return { connections: data.connections, saved: connection };
    },
    async remove(id) {
      const data = await loadConfig(settings.file);
      const next = data.connections.filter((item) => item.id !== String(id));
      if (next.length === data.connections.length) throw new DbError("未找到该连接", 404);
      data.connections = next;
      await saveConfig(settings.file, data);
      return { connections: data.connections };
    },
    async test(payload = {}) {
      const connection = payload.connection
        ? normalizeConnection(payload.connection)
        : findConnection(await loadConfig(settings.file), payload.connectionId);
      if (connection.type === "mysql") {
        const result = await runMysqlQuery(connection, "SELECT 1 AS ok", settings);
        return { ok: true, type: "mysql", durationMs: result.durationMs };
      }
      const result = await runRedisCommand(connection, "PING", settings);
      return { ok: true, type: "redis", reply: result.reply, durationMs: result.durationMs };
    },
    async mysqlQuery(payload = {}) {
      const data = await loadConfig(settings.file);
      const connection = findConnection(data, payload.connectionId);
      if (connection.type !== "mysql") throw new DbError("该连接不是 MySQL 连接", 422);
      const database = cleanText(payload.database, 120);
      const target = database ? { ...connection, database } : connection;
      const statement = applyAutoLimit(payload.sql, settings.autoLimit);
      return runMysqlQuery(target, statement, settings);
    },
    async redisCommand(payload = {}) {
      const data = await loadConfig(settings.file);
      const connection = findConnection(data, payload.connectionId);
      if (connection.type !== "redis") throw new DbError("该连接不是 Redis 连接", 422);
      return runRedisCommand(connection, payload.command, settings);
    },
    async mysqlDatabases(payload = {}) {
      const connection = await loadMysqlConnection(payload.connectionId);
      const result = await runMysqlQuery(connection, "SHOW DATABASES", metaSettings);
      const databases = (result.rows || [])
        .map((row) => String(row.Database ?? Object.values(row)[0] ?? ""))
        .filter(Boolean);
      return { databases };
    },
    async mysqlTables(payload = {}) {
      const database = cleanText(payload.database, 120);
      if (!database) throw new DbError("缺少数据库名", 422);
      const connection = await loadMysqlConnection(payload.connectionId);
      const sql = "SELECT TABLE_NAME AS name, TABLE_TYPE AS type, TABLE_ROWS AS rowEstimate, TABLE_COMMENT AS comment FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME";
      const result = await runMysqlQuery(connection, sql, metaSettings, [database]);
      const tables = (result.rows || []).map((row) => {
        const type = String(row.type ?? "");
        return {
          name: String(row.name ?? ""),
          type,
          kind: type.toUpperCase().includes("VIEW") ? "view" : "table",
          rows: row.rowEstimate === null || row.rowEstimate === undefined ? null : Number(row.rowEstimate),
          comment: String(row.comment ?? "")
        };
      });
      return { database, tables };
    },
    async mysqlColumns(payload = {}) {
      const database = cleanText(payload.database, 120);
      const table = cleanText(payload.table, 160);
      if (!database || !table) throw new DbError("缺少数据库名或表名", 422);
      const connection = await loadMysqlConnection(payload.connectionId);
      const sql = "SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type, IS_NULLABLE AS nullable, COLUMN_KEY AS keyType, COLUMN_DEFAULT AS defaultValue, COLUMN_COMMENT AS comment FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION";
      const result = await runMysqlQuery(connection, sql, metaSettings, [database, table]);
      const columns = (result.rows || []).map((row) => ({
        name: String(row.name ?? ""),
        type: String(row.type ?? ""),
        nullable: String(row.nullable ?? ""),
        key: String(row.keyType ?? ""),
        defaultValue: row.defaultValue === null || row.defaultValue === undefined ? null : String(row.defaultValue),
        comment: String(row.comment ?? "")
      }));
      return { database, table, columns };
    },
    async mysqlPreview(payload = {}) {
      const database = cleanText(payload.database, 120);
      const table = cleanText(payload.table, 160);
      if (!database || !table) throw new DbError("缺少数据库名或表名", 422);
      const limit = clampInteger(payload.limit, 100, 1, settings.maxRows);
      const offset = clampInteger(payload.offset, 0, 0, 1_000_000_000);
      const connection = await loadMysqlConnection(payload.connectionId);
      const sql = `SELECT * FROM ${escapeId(database)}.${escapeId(table)} LIMIT ${limit} OFFSET ${offset}`;
      const result = await runMysqlQuery(connection, sql, settings);
      return { database, table, offset, ...result };
    }
  };
}

function createRpc(service) {
  return async function rpc(method, args = {}) {
    switch (cleanText(method, 60)) {
      case "connections.list":
        return service.list();
      case "connections.save":
        return service.save(args.connection || args);
      case "connections.delete":
        return service.remove(args.id);
      case "connections.test":
        return service.test(args);
      case "mysql.query":
        return service.mysqlQuery(args);
      case "mysql.databases":
        return service.mysqlDatabases(args);
      case "mysql.tables":
        return service.mysqlTables(args);
      case "mysql.columns":
        return service.mysqlColumns(args);
      case "mysql.preview":
        return service.mysqlPreview(args);
      case "redis.command":
        return service.redisCommand(args);
      default:
        throw new DbError(`未知操作：${cleanText(method, 60)}`, 404);
    }
  };
}

function registerTools(ctx, service, toolTimeoutMs) {
  ctx.tools.register({
    name: "db_list_connections",
    description: "列出已保存的数据库连接（MySQL / Redis），返回连接 id、类型、主机端口与库名。连接配置文件位于插件目录下的 db-connections.json。",
    parameters: { type: "object", additionalProperties: false, properties: {} },
    timeoutMs: toolTimeoutMs,
    isConcurrencySafe: () => true,
    output: {
      schema: { type: "object", additionalProperties: true },
      render: (_args, value) => [{ type: "text", text: JSON.stringify(value, null, 2) }]
    },
    execute: async () => {
      const { connections } = await service.list();
      return { connections: connections.map(({ password, ...rest }) => rest) };
    }
  });

  ctx.tools.register({
    name: "db_mysql_query",
    description: "对已保存的 MySQL 连接执行单条 SQL 并返回列名与行数据（默认截断到 maxRows 行）。破坏性语句（UPDATE/DELETE/DROP/TRUNCATE 等）会真实修改数据库，调用前务必确认。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        connectionId: { type: "string", description: "连接 id（来自 db_list_connections）" },
        sql: { type: "string", description: "要执行的单条 SQL 语句" }
      },
      required: ["connectionId", "sql"]
    },
    timeoutMs: toolTimeoutMs,
    isConcurrencySafe: () => false,
    output: {
      schema: { type: "object", additionalProperties: true },
      render: (_args, value) => [{ type: "text", text: JSON.stringify(value, null, 2) }]
    },
    execute: async (args) => service.mysqlQuery(args || {})
  });

  ctx.tools.register({
    name: "db_redis_command",
    description: "对已保存的 Redis 连接执行一条命令（空格分隔，支持引号，如 SCAN 0 MATCH user:* COUNT 100）。破坏性命令（DEL/FLUSHDB/FLUSHALL 等）会真实修改数据，调用前务必确认。",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        connectionId: { type: "string", description: "连接 id（来自 db_list_connections）" },
        command: { type: "string", description: "要执行的 Redis 命令" }
      },
      required: ["connectionId", "command"]
    },
    timeoutMs: toolTimeoutMs,
    isConcurrencySafe: () => false,
    output: {
      schema: { type: "object", additionalProperties: true },
      render: (_args, value) => [{ type: "text", text: JSON.stringify(value, null, 2) }]
    },
    execute: async (args) => service.redisCommand(args || {})
  });
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new DbError("请求内容过大", 413));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) { resolve({}); return; }
      try {
        const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        resolve(value && typeof value === "object" ? value : {});
      } catch {
        reject(new DbError("请求 JSON 格式错误", 400));
      }
    });
    req.on("error", reject);
  });
}

function writeJson(res, status, payload) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  res.end(JSON.stringify(payload));
}

function apply(ctx, suppliedConfig = {}, options = {}) {
  const defaultFile = fileURLToPath(new URL("../db-connections.json", import.meta.url));
  const settings = {
    file: suppliedConfig.file ? path.resolve(String(suppliedConfig.file)) : (options.file || defaultFile),
    maxRows: suppliedConfig.maxRows,
    autoLimit: suppliedConfig.autoLimit,
    queryTimeoutMs: suppliedConfig.queryTimeoutMs,
    connectTimeoutMs: suppliedConfig.connectTimeoutMs
  };
  const service = createService(settings);
  const toolTimeoutMs = service.settings.queryTimeoutMs + 5000;
  registerTools(ctx, service, toolTimeoutMs);

  const rpc = createRpc(service);
  ctx.inject(["webServer"], (httpCtx) => {
    httpCtx.effect(() => httpCtx.webServer.register({
      kind: "exact",
      path: "/api/d-db/rpc",
      handler: async (req, res) => {
        if (req.method !== "POST") {
          writeJson(res, 405, { ok: false, message: "仅支持 POST" });
          return;
        }
        try {
          const body = await readJsonBody(req);
          const data = await rpc(cleanText(body.method, 60), body.args || {});
          writeJson(res, 200, { ok: true, data });
        } catch (error) {
          const status = error instanceof DbError ? error.status : 500;
          const message = error instanceof Error ? error.message : String(error);
          writeJson(res, status >= 400 && status < 600 ? status : 500, { ok: false, message });
        }
      }
    }), "dsh-db: rpc route");
  });
}

export {
  DEFAULTS,
  DbError,
  apply,
  applyAutoLimit,
  createService,
  createRpc,
  encodeRespCommand,
  inject,
  loadConfig,
  name,
  normalizeConfig,
  normalizeConnection,
  normalizeRedisValue,
  parseResp,
  registerTools,
  runMysqlQuery,
  runRedisCommand,
  saveConfig,
  tokenizeCommand
};
