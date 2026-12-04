# dsh-db

语言 / Language: [中文](#中文) | [English](#english)

MySQL / Redis 数据库查询工作台插件，为 DeepSeek Harness（DSH）提供：侧边栏 Tab，可在界面里维护连接、浏览库表、执行 SQL 与 Redis 命令；连接配置保存为插件目录下的本地 JSON 文件。

---

## 中文

### 功能

- 以 **dsh-better-sidebar 侧边栏 Tab** 形式接入:在侧栏「+」(新建标签)里选择「数据库工作台」打开,和 Git/文件树等页面并列。
- 一个工作台同时管理 **MySQL** 与 **Redis** 连接。
- **顶部库下拉 + 左侧表列表**:顶部可搜索下拉选择数据库;左侧以列表展开该库的表 / 视图(上方带搜索框可筛选),点表自动填入 `SELECT ... LIMIT 100`;右侧为 SQL 编辑与执行。库 / 表清单不受 `maxRows` 截断。
- **两种显示模式**:侧栏 Tab(标准)与全屏「大屏」——点右上角 ⤢ 进入大屏(整层固定覆盖整个窗口,含中间会话区),再点 ⤡ 或按 Esc 退出;退出即还原为侧栏 Tab。大屏下列表更高、SQL 与结果区更宽,且与侧栏是**同一实例**,查询内容、库表选择与结果始终保留。
- **选择数据 / 复制 INSERT**:结果表每行可勾选(表头全选本页),「复制为 INSERT SQL」把选中行生成 INSERT 语句复制到剪贴板(自动推断当前库与表名)。
- 在界面中 **新增 / 编辑 / 删除 / 测试** 连接，改动写回本地 JSON。
- **MySQL**：输入单条 SQL 执行，表格展示列与行，超过 `maxRows` 自动截断；执行时使用对象页当前选中的库（卡片左上角「当前库」）。
- **分页 / 默认行数**：SQL 结果支持分页与页大小切换（50/100/200/500 行/页）；未写 `LIMIT` 的 SELECT 会自动补 `autoLimit`（默认 500）上限，避免 `select *` 拉全表卡死；表数据预览同样支持「上一页 / 下一页」。
- **Redis**：输入命令（空格分隔、支持引号），展示原始响应。
- 同时向模型注册只读/执行类工具，便于 Agent 调用。

### 安装

1. 将 `d_db` 目录放入 DSH 插件目录。
2. 安装依赖（会拉取 `mysql2` 运行时；Redis 使用自写 RESP 客户端，零额外依赖）：

   ```bash
   cd d_db
   npm install --omit=dev
   ```

3. 由 DSH 按 `package.json` 的 `dsh.bundle.patch` 与 `dsh.client` 加载 `dist/`。

> UI 依赖 **dsh-better-sidebar**(提供 `ctx.betterSidebar.registerTab` 服务)。未安装时客户端不会渲染面板,但宿主工具/RPC 仍可用。

### 连接配置

配置文件默认位于插件目录下：`d_db/db-connections.json`（**已加入 .gitignore，不会被提交**）。
首次可复制模板：

```bash
cp db-connections.example.json db-connections.json
```

也可直接在界面里新增连接，插件会把配置写回该文件。结构：

```json
{
  "connections": [
    {
      "id": "local-mysql",
      "type": "mysql",
      "label": "本地 MySQL",
      "host": "127.0.0.1",
      "port": 3306,
      "user": "root",
      "password": "",
      "database": "app",
      "ssl": false
    },
    {
      "id": "local-redis",
      "type": "redis",
      "label": "本地 Redis",
      "host": "127.0.0.1",
      "port": 6379,
      "username": "",
      "password": "",
      "db": 0,
      "tls": false
    }
  ]
}
```

字段说明：

- `id`：连接唯一标识，省略时按 `type://host:port/db` 生成稳定 id。
- `type`：`mysql` 或 `redis`。
- MySQL：`user`、`database`、`ssl`（是否启用 TLS）。
- Redis：`username`（ACL 用户名，可选）、`db`（0–15）、`tls`（是否启用 TLS）。

修改文件后，在工作台点右上角 **↻** 重新加载配置即可。

### 工作台使用

1. 在侧边栏「+」(新建标签)中选择「数据库工作台」打开(或从侧栏的标签入口打开)。
2. 顶部下拉选择连接；`新增 / 编辑 / 删除 / 测试` 管理连接。
3. 按连接类型出现对应输入区：
   - MySQL：输入 SQL → 执行 → 表格展示结果。
   - Redis：输入命令（如 `GET key`、`HGETALL key`、`SCAN 0 MATCH user:* COUNT 100`）→ 执行 → 展示响应。

### 模型工具

| 工具 | 说明 |
| --- | --- |
| `db_list_connections` | 列出已保存连接（不含密码） |
| `db_mysql_query` | 对指定连接执行单条 SQL |
| `db_redis_command` | 对指定连接执行一条 Redis 命令 |

### RPC

工作台与宿主之间通过 `POST /api/d-db/rpc` 通信，`method` 支持：
`connections.list` / `connections.save` / `connections.delete` / `connections.test` / `mysql.query` / `mysql.databases` / `mysql.tables` / `mysql.columns` / `mysql.preview` / `redis.command`。

### 安全说明

- 连接密码以**明文**保存在本地 `db-connections.json`，仅适合在本机开发环境使用。
- 插件具备执行任意 SQL / Redis 命令的能力，`DELETE`、`DROP`、`FLUSHALL` 等**破坏性操作会真实生效**，请谨慎使用。
- 不要把工作台暴露到公网。

### 开发与校验

```bash
cd d_db
node --check dist/index.js
node --check dist/client.js
npm test
```

---

## English

A MySQL / Redis query workbench plugin for DeepSeek Harness (DSH), delivered as a dsh-better-sidebar tab: browse the schema, run SQL / Redis commands, with connection config stored in a local JSON file under the plugin folder.

### Features

- Registers as a **dsh-better-sidebar tab**: open it from the sidebar "+" (new tab) menu, alongside Git / file-tree pages.
- Manage **MySQL** and **Redis** connections in one workbench.
- Add / edit / delete / test connections in the UI; changes persist to the local JSON file.
- **MySQL**: run a single SQL statement, show rows in a table, truncate beyond `maxRows`; SQL runs against the database selected in the object browser (shown top-left).
- **Paging / default row limit**: query results are paged with a page-size selector (50/100/200/500); SELECTs without `LIMIT` get an automatic `autoLimit` (default 500) cap so `select *` cannot pull a whole big table; table data preview also has prev/next paging.
- **Database dropdown + table list**: a searchable dropdown at the top picks the database; the left column lists its tables/views with a filter box (click one to fill `SELECT ... LIMIT 100`); the right side is the SQL editor and runner. Schema lists are not capped by `maxRows`.
- **Two display modes**: the sidebar tab (standard) and a full-screen "large" view — click ⤢ to enter (the same panel becomes a fixed full-window layer over the center chat area), then click ⤡ or press Esc to exit and it snaps back to the sidebar tab. The large view has taller lists and a wider SQL/result area, and shares the same instance, so the query, selection and results are always preserved.
- **Row selection / copy INSERT**: check rows in the result table (header selects the page); "复制为 INSERT SQL" copies INSERT statements for the selected rows (infers the current database/table).
- **Redis**: run a command (whitespace separated, quotes supported) and show the raw reply.
- Registers tools for the model/agent to call.

### Install

1. Put the `d_db` directory into the DSH plugins directory.
2. Install dependencies (pulls `mysql2`; Redis uses a built-in zero-dependency RESP client):

   ```bash
   cd d_db
   npm install --omit=dev
   ```

3. DSH loads `dist/` via `dsh.bundle.patch` and `dsh.client` in `package.json`.

> The UI depends on **dsh-better-sidebar** (provides `ctx.betterSidebar.registerTab`). Without it the client renders no panel, but host tools / RPC still work.

### Connection config

Default location: `d_db/db-connections.json` (**git-ignored, never committed**). Copy the template or use the in-UI editor:

```bash
cp db-connections.example.json db-connections.json
```

Schema: `{ "connections": [ ... ] }`. `type` is `mysql` or `redis`; `id` defaults to `type://host:port/db`. MySQL uses `user` / `database` / `ssl`; Redis uses `username` / `db` / `tls`. Click **↻** to reload after editing the file.

### Model tools

`db_list_connections`, `db_mysql_query`, `db_redis_command`.

### RPC

`POST /api/d-db/rpc` with methods `connections.list|save|delete|test`, `mysql.query`, `mysql.databases|tables|columns|preview`, `redis.command`.

### Security

Passwords are stored in **plaintext** in the local JSON — local dev only. Destructive SQL / Redis commands take real effect; do not expose the workbench to the public internet.

### Development

```bash
cd d_db
node --check dist/index.js && node --check dist/client.js
npm test
```
