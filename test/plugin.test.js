import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import {
  DbError,
  applyAutoLimit,
  createService,
  encodeRespCommand,
  normalizeConfig,
  normalizeConnection,
  parseResp,
  tokenizeCommand
} from "../dist/index.js";

test("normalizeConnection 为 MySQL 补齐默认值与稳定 id", () => {
  const connection = normalizeConnection({ type: "MYSQL", host: "db.local" });
  assert.equal(connection.type, "mysql");
  assert.equal(connection.port, 3306);
  assert.equal(connection.user, "root");
  assert.equal(connection.id, "mysql://root@db.local:3306/");
  assert.equal(connection.ssl, false);
});

test("normalizeConnection 为 Redis 补齐默认值与稳定 id", () => {
  const connection = normalizeConnection({ type: "redis", host: "cache", port: 6380, db: 3 });
  assert.equal(connection.port, 6380);
  assert.equal(connection.db, 3);
  assert.equal(connection.id, "redis://cache:6380/3");
});

test("normalizeConnection 拒绝未知类型", () => {
  assert.throws(() => normalizeConnection({ type: "mongo" }), (error) => {
    assert.ok(error instanceof DbError);
    assert.equal(error.status, 422);
    return true;
  });
});

test("normalizeConfig 接受裸数组并校验每一项", () => {
  const config = normalizeConfig([{ type: "redis", host: "r" }]);
  assert.equal(config.connections.length, 1);
  assert.throws(() => normalizeConfig([{ type: "bad" }]), /第 1 个连接配置无效/);
});

test("tokenizeCommand 支持引号与转义", () => {
  assert.deepEqual(tokenizeCommand("SCAN 0 MATCH user:* COUNT 100"), ["SCAN", "0", "MATCH", "user:*", "COUNT", "100"]);
  assert.deepEqual(tokenizeCommand('SET key "hello world"'), ["SET", "key", "hello world"]);
  assert.deepEqual(tokenizeCommand("SET k 'a\\'b'"), ["SET", "k", "a'b"]);
  assert.deepEqual(tokenizeCommand("   "), []);
});

test("encodeRespCommand 生成标准 RESP 数组", () => {
  const buffer = encodeRespCommand(["SET", "a", "b"]);
  assert.equal(buffer.toString("utf8"), "*3\r\n$3\r\nSET\r\n$1\r\na\r\n$1\r\nb\r\n");
});

test("parseResp 解析各种 RESP 类型", () => {
  assert.deepEqual(parseResp(Buffer.from("+OK\r\n")), { value: "OK", offset: 5 });
  assert.deepEqual(parseResp(Buffer.from(":42\r\n")), { value: 42, offset: 5 });
  assert.equal(parseResp(Buffer.from("$-1\r\n")).value, null);
  assert.equal(parseResp(Buffer.from("$5\r\nhello\r\n")).value, "hello");
  assert.deepEqual(parseResp(Buffer.from("*2\r\n$3\r\nfoo\r\n$3\r\nbar\r\n")).value, ["foo", "bar"]);
  const error = parseResp(Buffer.from("-ERR bad\r\n")).value;
  assert.ok(error instanceof Error);
  assert.equal(error.message, "ERR bad");
});

test("parseResp 在数据不完整时返回 null", () => {
  assert.equal(parseResp(Buffer.from("$5\r\nhel")), null);
  assert.equal(parseResp(Buffer.from("*2\r\n$3\r\nfoo\r\n")), null);
});

test("applyAutoLimit 只为无 LIMIT 的 SELECT/WITH 追加行数上限", () => {
  assert.equal(applyAutoLimit("select * from t", 500), "select * from t LIMIT 500");
  assert.equal(applyAutoLimit("SELECT * FROM t;", 500), "SELECT * FROM t LIMIT 500");
  assert.equal(applyAutoLimit("select * from t limit 10", 500), "select * from t limit 10");
  assert.equal(applyAutoLimit("update t set a = 1", 500), "update t set a = 1");
  assert.equal(applyAutoLimit("select 1", 0), "select 1");
  assert.equal(applyAutoLimit("  with x as (select 1) select * from x ", 200), "with x as (select 1) select * from x LIMIT 200");
});

test("service 增删改查持久化到 JSON 文件", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "dsh-db-"));
  const file = path.join(dir, "db-connections.json");
  const service = createService({ file });
  try {
    assert.deepEqual((await service.list()).connections, []);

    const saved = await service.save({ type: "mysql", host: "127.0.0.1", user: "root", database: "app", password: "secret" });
    assert.equal(saved.connections.length, 1);
    assert.equal(saved.saved.password, "secret");

    const updated = await service.save({ id: saved.saved.id, type: "mysql", host: "127.0.0.1", user: "root", database: "app2", password: "secret" });
    assert.equal(updated.connections.length, 1);
    assert.equal(updated.connections[0].database, "app2");

    const onDisk = JSON.parse(await readFile(file, "utf8"));
    assert.equal(onDisk.connections[0].database, "app2");

    const afterRemove = await service.remove(saved.saved.id);
    assert.equal(afterRemove.connections.length, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
