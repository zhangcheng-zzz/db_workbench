// dsh-db — 无框架、无构建步骤的 MySQL / Redis 数据库查询工作台。
window.__ModuleLoader__.load({ id: "dsh-db", factory: (require) => {
var module = { exports: {} };
var exports = module.exports;
var ReactRuntime = null;
try { ReactRuntime = require("react"); } catch (error) {}

var STYLE_ID = "dsh-db-style";
var ROOT_ID = "dsh-db-root";
var PANEL_WIDTH_STORAGE_KEY = "dsh-db:panel-width";
var DEFAULT_PANEL_WIDTH = 560;
var MIN_PANEL_WIDTH = 420;
var MAX_PANEL_WIDTH = 1000;

var CSS = [
  ":root{color-scheme:light;--ddb-bg:#f2f4f8;--ddb-panel:#fff;--ddb-panel2:#f4f6f9;--ddb-field:#f2f4f8;--ddb-hover:#e9edf3;--ddb-tag:#eef1f6;--ddb-text:#202836;--ddb-muted:#68758c;--ddb-line:#edf0f5;--ddb-line-strong:#dde2ea;--ddb-brand:#4f46e5;--ddb-brand-solid:#4f46e5;--ddb-brand-weak:rgba(79,70,229,.1);--ddb-danger:#d6453f;--ddb-danger-solid:#c73e37;--ddb-danger-weak:rgba(217,73,63,.09);--ddb-ok:#17754c;--ddb-ok-weak:rgba(46,166,109,.12);--ddb-warn:#a56207;--ddb-warn-weak:rgba(235,164,74,.16);--ddb-shadow:0 24px 60px rgba(15,23,42,.16),0 4px 14px rgba(15,23,42,.06);--ddb-shadow-sm:0 1px 2px rgba(16,24,40,.04),0 6px 16px rgba(16,24,40,.05)}",
  "@media(prefers-color-scheme:dark){:root{color-scheme:dark;--ddb-bg:#12161d;--ddb-panel:#1a1f28;--ddb-panel2:#20262f;--ddb-field:#1d232c;--ddb-hover:#272e39;--ddb-tag:#242b35;--ddb-text:#e8ecf3;--ddb-muted:#8b98ad;--ddb-line:#262d37;--ddb-line-strong:#333c49;--ddb-brand:#a5b4fc;--ddb-brand-solid:#4f46e5;--ddb-brand-weak:rgba(165,180,252,.13);--ddb-danger:#ef8377;--ddb-danger-solid:#d6453f;--ddb-danger-weak:rgba(242,121,107,.11);--ddb-ok:#53c896;--ddb-ok-weak:rgba(83,200,150,.13);--ddb-warn:#e5ab52;--ddb-warn-weak:rgba(232,163,61,.14);--ddb-shadow:0 24px 64px rgba(0,0,0,.5),0 4px 16px rgba(0,0,0,.3);--ddb-shadow-sm:0 1px 2px rgba(0,0,0,.2),0 6px 16px rgba(0,0,0,.2)}}",
  ".ddb-root,.ddb-root *{box-sizing:border-box}",
  ".ddb-slot-host{width:100%;height:100%;min-height:0}",
  ".ddb-right-panel{position:absolute;inset:0 0 0 auto;width:var(--ddb-workspace-width,560px);min-width:0;overflow:hidden;pointer-events:auto;background:var(--ddb-bg);box-shadow:-12px 0 32px rgba(15,23,42,.08)}",
  "[data-ddb-workspace-open='true']{grid-template-columns:var(--ddb-sidebar-track,280px) minmax(0,1fr) var(--ddb-workspace-width,560px)!important}[data-ddb-workspace-open='true'] [data-side='details']{left:calc(100% - var(--ddb-workspace-width,560px))!important}",
  ".ddb-resize-handle{position:absolute;z-index:50;inset:0 auto 0 0;width:8px;cursor:col-resize;touch-action:none;outline:0}.ddb-resize-handle::after{content:'';position:absolute;inset:0 auto 0 0;width:2px;background:transparent;transition:background .15s}.ddb-resize-handle:hover::after,.ddb-resize-handle:focus-visible::after,.ddb-resize-handle.active::after{background:var(--ddb-brand)}.ddb-resizing,.ddb-resizing *{cursor:col-resize!important;user-select:none!important}",
  ".ddb-preview-host{position:fixed;inset:12px 12px 12px auto;width:min(600px,calc(100vw - 24px));z-index:2147482500;overflow:hidden;border-radius:12px;box-shadow:var(--ddb-shadow)}",
  ".ddb-root{position:relative;width:100%;height:100%;min-height:0;container-type:inline-size;font:13.5px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;color:var(--ddb-text);pointer-events:auto}",
  ".ddb-root button:focus-visible,.ddb-root [tabindex]:focus-visible{outline:2px solid var(--ddb-brand);outline-offset:1px}",
  ".ddb-sidebar-trigger{position:relative;width:100%;min-height:34px;flex:1 1 100%;padding:7px 10px;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:8px;color:inherit;background:transparent;cursor:pointer;font:inherit;font-size:13px;container-type:inline-size}.ddb-sidebar-trigger:hover{color:var(--ddb-brand);background:var(--ddb-brand-weak)}.ddb-sidebar-trigger[data-wide='true']{justify-content:flex-start}.ddb-sidebar-trigger-mark{width:20px;height:20px;flex:none;display:grid;place-items:center;border-radius:6px;color:#fff;background:linear-gradient(135deg,#6366f1,#4f46e5);font-size:10px;font-weight:700}.ddb-sidebar-trigger-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@container(max-width:150px){.ddb-sidebar-trigger .ddb-sidebar-trigger-label{display:none}}",
  "*:has(> .ddb-sidebar-trigger){flex:1 1 100%;flex-wrap:wrap;row-gap:2px}",
  ".dshp-footerActions:has(.ddb-sidebar-trigger){flex-wrap:wrap;row-gap:2px}",
  ".ddb-shell{position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);overflow:hidden;background:var(--ddb-bg)}",
  ".ddb-hidden{display:none!important}",
  ".ddb-head{display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 14px 10px 18px;background:transparent}",
  ".ddb-logo{width:34px;height:34px;flex:none;display:grid;place-items:center;border-radius:11px;color:#fff;background:linear-gradient(135deg,#6366f1,#4f46e5);font-size:12px;font-weight:700;box-shadow:0 4px 12px rgba(79,70,229,.28)}",
  ".ddb-head-copy{min-width:0;flex:1}.ddb-head-copy strong{display:block;font-size:14.5px;font-weight:650;line-height:1.35}.ddb-head-copy span{display:block;color:var(--ddb-muted);font-size:12px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".ddb-body{min-height:0;display:grid;grid-template-rows:minmax(0,1fr)}",
  ".ddb-main{min-width:0;overflow:auto;padding:14px 18px 26px;scrollbar-width:thin;scrollbar-color:var(--ddb-line-strong) transparent}",
  ".ddb-section{max-width:100%;margin:0 auto}",
  ".ddb-card{padding:14px 16px 16px;border:0;border-radius:16px;background:var(--ddb-panel);box-shadow:var(--ddb-shadow-sm)}.ddb-card+.ddb-card{margin-top:12px}",
  ".ddb-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.ddb-card-head h3{margin:0;font-size:14px;font-weight:600}.ddb-card-head small{color:var(--ddb-muted);font-size:12px}",
  ".ddb-btn{min-height:31px;padding:5px 13px;border:0;border-radius:10px;color:var(--ddb-text);background:var(--ddb-tag);cursor:pointer;font:inherit;font-size:13px;white-space:nowrap;transition:background .15s,color .15s}.ddb-btn:hover{background:var(--ddb-hover)}.ddb-btn.primary{color:#fff;background:var(--ddb-brand-solid);box-shadow:0 3px 10px color-mix(in srgb,var(--ddb-brand-solid) 30%,transparent)}.ddb-btn.primary:hover{background:color-mix(in srgb,var(--ddb-brand-solid) 88%,#000)}.ddb-btn.danger{color:var(--ddb-danger)}.ddb-btn.danger:hover{background:var(--ddb-danger-weak)}.ddb-btn.danger-solid{color:#fff;background:var(--ddb-danger-solid)}.ddb-btn.danger-solid:hover{background:color-mix(in srgb,var(--ddb-danger-solid) 88%,#000)}.ddb-btn:disabled{opacity:.5;cursor:not-allowed}",
  ".ddb-btn-sm{min-height:27px;padding:2px 9px;font-size:12px;border-radius:8px}",
  ".ddb-close{width:32px;height:32px;min-height:32px;padding:0;border:0;border-radius:10px;color:var(--ddb-muted);background:transparent;cursor:pointer;font-size:17px;line-height:1}.ddb-close:hover{color:var(--ddb-text);background:var(--ddb-hover)}",
  ".ddb-icon-btn{width:30px;min-height:30px;padding:0;border:0;border-radius:9px;color:var(--ddb-muted);background:transparent;cursor:pointer;font:inherit;font-size:15px;line-height:1}.ddb-icon-btn:hover{color:var(--ddb-brand);background:var(--ddb-brand-weak)}.ddb-icon-btn:disabled{opacity:.45;cursor:not-allowed}",
  ".ddb-field{display:grid;gap:5px}.ddb-field label{color:var(--ddb-muted);font-size:12px}",
  ".ddb-input,.ddb-select,.ddb-textarea{width:100%;min-height:34px;padding:6px 11px;border:1.5px solid transparent;border-radius:10px;color:var(--ddb-text);background:var(--ddb-field);outline:0;font:inherit;font-size:13px;transition:border-color .15s,background .15s,box-shadow .15s}.ddb-textarea{min-height:120px;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.6}",
  ".ddb-input:focus,.ddb-select:focus,.ddb-textarea:focus{border-color:color-mix(in srgb,var(--ddb-brand) 45%,transparent);background:var(--ddb-panel);box-shadow:0 0 0 3px var(--ddb-brand-weak)}",
  ".ddb-input::placeholder,.ddb-textarea::placeholder{color:color-mix(in srgb,var(--ddb-muted) 72%,transparent)}",
  ".ddb-connbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.ddb-connbar .ddb-select{flex:1 1 200px;min-width:150px}.ddb-connbar-actions{display:flex;gap:6px;flex-wrap:wrap}",
  ".ddb-meta-line{margin:10px 0 0;color:var(--ddb-muted);font-size:12px}.ddb-meta-line strong{color:var(--ddb-text);font-weight:600}",
  ".ddb-query-actions{margin-top:10px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ddb-hint{color:var(--ddb-muted);font-size:12px}",
  ".ddb-table-wrap{overflow:auto;border:0;border-radius:12px;background:var(--ddb-panel);box-shadow:var(--ddb-shadow-sm);max-height:340px;scrollbar-width:thin;scrollbar-color:var(--ddb-line-strong) transparent}",
  ".ddb-table{width:100%;border-collapse:collapse;font-size:12.5px}.ddb-table th,.ddb-table td{padding:7px 11px;border-bottom:1px solid var(--ddb-line);text-align:left;vertical-align:top;white-space:nowrap;max-width:320px;overflow:hidden;text-overflow:ellipsis}.ddb-table th{position:sticky;top:0;z-index:1;color:var(--ddb-muted);background:var(--ddb-panel2);font-size:12px;font-weight:600}.ddb-table tr:last-child td{border-bottom:0}.ddb-table tbody tr:hover{background:var(--ddb-panel2)}",
  ".ddb-null{color:var(--ddb-muted);font-style:italic}.ddb-json{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px}",
  ".ddb-pre{margin:0;padding:12px 14px;border-radius:12px;background:var(--ddb-panel2);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto}",
  ".ddb-ok-box{padding:12px 14px;border-radius:12px;background:var(--ddb-ok-weak);color:var(--ddb-ok);font-size:13px}",
  ".ddb-err-box{padding:12px 14px;border-radius:12px;background:var(--ddb-danger-weak);color:var(--ddb-danger);font-size:12.5px;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Menlo,Consolas,monospace}",
  ".ddb-empty{padding:34px 16px;text-align:center;color:var(--ddb-muted);font-size:13px}.ddb-empty strong{display:block;margin-bottom:4px;color:var(--ddb-text);font-size:14px;font-weight:600}",
  ".ddb-drawer{position:absolute;inset:0;z-index:30;display:grid;place-items:center;padding:20px;background:color-mix(in srgb,var(--ddb-bg) 55%,transparent);backdrop-filter:blur(2px)}",
  ".ddb-confirm{width:min(460px,100%);padding:18px;border:0;border-radius:16px;background:var(--ddb-panel);box-shadow:var(--ddb-shadow);max-height:calc(100% - 8px);overflow:auto}.ddb-confirm h3{margin:0 0 12px;font-size:15px;font-weight:650}.ddb-confirm p{margin:0 0 8px;color:var(--ddb-text);font-size:13px;line-height:1.6}",
  ".ddb-form{display:grid;gap:10px}.ddb-form-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ddb-check{display:flex;align-items:center;gap:7px;color:var(--ddb-text);font-size:13px;cursor:pointer;user-select:none;min-height:34px}.ddb-check input{width:15px;height:15px;flex:none;margin:0;accent-color:var(--ddb-brand-solid);cursor:pointer}",
  ".ddb-confirm-actions{margin-top:14px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.ddb-confirm-actions .ddb-spacer{flex:1}",
  ".ddb-toast-wrap{position:absolute;z-index:60;left:14px;bottom:14px;display:grid;gap:8px;pointer-events:none}.ddb-toast{max-width:340px;padding:10px 14px;border:0;border-radius:12px;background:var(--ddb-panel);box-shadow:var(--ddb-shadow);font-size:13px}.ddb-toast.error{color:var(--ddb-danger)}",
  ".ddb-loading{opacity:.55;pointer-events:none}",
  "@container(max-width:470px){.ddb-main{padding:12px 14px 20px}.ddb-form-row{grid-template-columns:1fr}}",
  "@media(max-width:760px){.ddb-preview-host{inset:0;width:100%;border-radius:0}}",
  // 对象浏览器：左列数据库、右列表(表/视图)，点表看结构与数据
  ".ddb-view{display:flex;flex:none;gap:2px;padding:2px;border-radius:9px;background:var(--ddb-tag)}.ddb-view button{min-height:26px;padding:3px 10px;border:0;border-radius:7px;color:var(--ddb-muted);background:transparent;cursor:pointer;font:inherit;font-size:12px;white-space:nowrap}.ddb-view button:hover{color:var(--ddb-text)}.ddb-view button.active{color:var(--ddb-brand);background:var(--ddb-panel);font-weight:600;box-shadow:0 1px 3px rgba(15,23,42,.08)}",
  ".ddb-browser{display:grid;grid-template-columns:minmax(140px,.85fr) minmax(0,1.6fr);gap:10px}",
  ".ddb-browse-col{min-width:0;display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:12px;background:var(--ddb-panel2)}",
  ".ddb-browse-head{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:2px 4px;color:var(--ddb-muted);font-size:12px;font-weight:600}",
  ".ddb-detail-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ddb-text);font-weight:650;font-size:13px}",
  ".ddb-tree{display:flex;flex-direction:column;gap:2px;max-height:340px;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--ddb-line-strong) transparent}",
  ".ddb-tree-item{display:flex;align-items:center;gap:8px;width:100%;min-height:30px;padding:5px 8px;border:0;border-radius:8px;background:transparent;color:var(--ddb-text);cursor:pointer;font:inherit;font-size:13px;text-align:left}.ddb-tree-item:hover{background:var(--ddb-hover)}.ddb-tree-item.active{background:var(--ddb-brand-weak);color:var(--ddb-brand);font-weight:600}",
  ".ddb-tree-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".ddb-tree-item .ddb-badge{margin-left:auto}.ddb-badge.view{color:var(--ddb-warn);background:var(--ddb-warn-weak)}",
  ".ddb-tree-hint{padding:10px 6px;color:var(--ddb-muted);font-size:12.5px}",
  ".ddb-subhead{margin:12px 2px 6px;color:var(--ddb-muted);font-size:12px;font-weight:600}",
  ".ddb-detail{display:flex;flex-direction:column;min-width:0}",
  ".ddb-mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px}",
  "@container(max-width:470px){.ddb-browser{grid-template-columns:1fr}}",
  // 右上角：连接选择器 + 操作菜单
  ".ddb-head-actions{margin-left:auto;display:flex;align-items:center;gap:8px;flex:none;min-width:0}",
  ".ddb-conn-select{width:auto;max-width:200px;min-width:110px;min-height:32px;padding:5px 30px 5px 10px;font-size:12.5px;background:var(--ddb-field)}",
  ".ddb-menu-wrap{position:relative;flex:none}",
  ".ddb-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:40;min-width:150px;padding:5px;border-radius:12px;background:var(--ddb-panel);box-shadow:var(--ddb-shadow);display:grid;gap:2px}",
  ".ddb-menu-item{display:flex;align-items:center;width:100%;min-height:30px;padding:6px 10px;border:0;border-radius:8px;background:transparent;color:var(--ddb-text);cursor:pointer;font:inherit;font-size:13px;text-align:left}.ddb-menu-item:hover{background:var(--ddb-hover)}.ddb-menu-item.danger{color:var(--ddb-danger)}.ddb-menu-item.danger:hover{background:var(--ddb-danger-weak)}.ddb-menu-item:disabled{opacity:.45;cursor:not-allowed;background:transparent}",
  ".ddb-menu-sep{height:1px;margin:3px 6px;background:var(--ddb-line)}",
  ".ddb-selectors{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}",
  ".ddb-selector{display:grid;gap:5px;min-width:0}",
  ".ddb-selector label{color:var(--ddb-muted);font-size:12px}",
  ".ddb-search-input{min-height:32px}",
  ".ddb-filter-input{min-height:30px;font-size:12.5px}",
  ".ddb-db-field{margin-bottom:10px}",
  ".ddb-sql-pane{min-width:0;display:flex;flex-direction:column;gap:8px}",
  ".ddb-expand-btn{flex:none}",
  ".ddb-overlay{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:var(--ddb-bg)}",
  ".ddb-overlay-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 18px;background:var(--ddb-panel);border-bottom:1px solid var(--ddb-line)}",
  ".ddb-overlay-title{font-size:14px;font-weight:650}",
  ".ddb-overlay-body{flex:1;min-height:0;position:relative;overflow:hidden}",
  ".ddb-overlay .ddb-browser{grid-template-columns:minmax(240px,.55fr) minmax(0,1.9fr)}",
  ".ddb-overlay .ddb-tree{max-height:none}",
  ".ddb-overlay .ddb-main{padding:16px 22px 24px}",
  ".ddb-overlay .ddb-table-wrap{max-height:none}",
  ".ddb-overlay .ddb-textarea{min-height:180px}",
  "@container(max-width:470px){.ddb-selectors{grid-template-columns:1fr}}",
  ".ddb-pager{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px}",
  ".ddb-pager-left,.ddb-pager-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".ddb-pager-info{color:var(--ddb-muted);font-size:12px}",
  ".ddb-result-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;flex-wrap:wrap}",
  ".ddb-check-col{width:34px;text-align:center}",
  ".ddb-check-col input{width:15px;height:15px;margin:0;accent-color:var(--ddb-brand-solid);cursor:pointer;vertical-align:middle}",
  ".ddb-page-size{width:auto;min-height:30px;padding:3px 26px 3px 8px;font-size:12px;background:var(--ddb-field)}",
  ".ddb-card-title{display:flex;align-items:center;gap:6px;min-width:0;flex:1}",
  ".ddb-db-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ddb-muted);font-size:12px;font-weight:500}",
  "@container(max-width:470px){.ddb-head{flex-wrap:wrap}.ddb-head-actions{order:3;width:100%;justify-content:flex-end}.ddb-conn-select{flex:1 1 auto;max-width:none}}"
].join("");

function node(tag, className, text) {
  var element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}

function button(text, className, handler) {
  var value = node("button", "ddb-btn" + (className ? " " + className : ""), text);
  value.type = "button";
  if (handler) value.addEventListener("click", handler);
  return value;
}

function field(label, control) {
  var wrap = node("div", "ddb-field");
  wrap.append(node("label", "", label), control);
  return wrap;
}

function input(type, placeholder, value) {
  var element = node("input", "ddb-input");
  element.type = type || "text";
  if (placeholder) element.placeholder = placeholder;
  if (value !== undefined && value !== null) element.value = value;
  return element;
}

function textarea(placeholder, value) {
  var element = node("textarea", "ddb-textarea");
  element.spellcheck = false;
  if (placeholder) element.placeholder = placeholder;
  if (value !== undefined && value !== null) element.value = value;
  return element;
}

function setBusy(element, busy) {
  if (!element) return;
  element.classList.toggle("ddb-loading", Boolean(busy));
}

function shortMs(ms) {
  var value = Number(ms);
  return Number.isFinite(value) ? value + "ms" : "-";
}

function rpc(method, args) {
  return fetch("/api/d-db/rpc", {
    method: "POST",
    cache: "no-store",
    headers: { "content-type": "application/json", "cache-control": "no-cache" },
    body: JSON.stringify({ method: method, args: args || {} })
  }).then(function (response) {
    return response.text().then(function (text) {
      var payload = {};
      try { payload = JSON.parse(text); } catch (error) {}
      if (!response.ok || !payload.ok) throw new Error(payload.message || ("请求失败（HTTP " + response.status + "）"));
      return payload.data;
    });
  });
}

function connectionSummary(connection) {
  if (!connection) return "";
  if (connection.type === "mysql") {
    return "MySQL · " + (connection.user || "root") + "@" + connection.host + ":" + connection.port + (connection.database ? "/" + connection.database : "");
  }
  return "Redis · " + connection.host + ":" + connection.port + "/" + (connection.db || 0);
}

function cloneConnection(connection) {
  return Object.assign({}, connection);
}

function renderCellValue(text) {
  return String(text === null || text === undefined ? "" : text);
}

function createWorkspace(onRequestClose, options) {
  options = options || {};
  var allowExpand = options.allowExpand !== false;
  var initialActiveId = options.initialActiveId || "";
  var overlayEl = null;
  var overlayKeyHandler = null;
  var mountContainer = null;
  var root = null;
  var drawer = null;
  var toastWrap = null;
  var connSelect = null;
  var connMeta = null;
  var mysqlPanel = null;
  var redisPanel = null;
  var sqlInput = null;
  var redisInput = null;
  var resultBody = null;
  var resultMeta = null;
  var runButtons = [];
  var actionButtons = {};
  var menuItems = {};
  var menuDocHandler = null;
  var mysqlDbLabel = null;
  var dbInput = null;
  var dbDatalist = null;
  var tableListEl = null;
  var tableSearch = null;
  var editorEls = {};
  var disposed = false;

  var state = {
    connections: [],
    activeId: "",
    running: false,
    result: null,
    editor: null,
    saving: false,
    mysqlView: "objects",
    browseConnId: "",
    databasesLoadedFor: "",
    databases: [],
    databasesLoading: false,
    databasesError: "",
    pendingPreselect: "",
    selectedDb: "",
    tables: [],
    tablesLoading: false,
    tablesError: "",
    tableFilter: "",
    tableDetail: null,
    resultPage: 1,
    resultPageSize: 100,
    lastSql: "",
    resultSelection: null
  };

  function toast(message, isError) {
    if (!toastWrap) return;
    var item = node("div", "ddb-toast" + (isError ? " error" : ""), message);
    toastWrap.append(item);
    setTimeout(function () { item.remove(); }, 3600);
  }

  function activeConnection() {
    for (var i = 0; i < state.connections.length; i += 1) {
      if (state.connections[i].id === state.activeId) return state.connections[i];
    }
    return null;
  }

  // ---- 结果渲染 ----

  function buildResultTable(columns, rows) {
    var wrap = node("div", "ddb-table-wrap");
    var table = node("table", "ddb-table");
    var thead = node("thead");
    var headRow = node("tr");
    columns.forEach(function (column) { headRow.append(node("th", "", column)); });
    thead.append(headRow);
    table.append(thead);
    var tbody = node("tbody");
    rows.forEach(function (row) {
      var tr = node("tr");
      columns.forEach(function (column) {
        var cell = node("td");
        var value = row ? row[column] : null;
        if (value === null || value === undefined) {
          cell.append(node("span", "ddb-null", "NULL"));
        } else if (typeof value === "object") {
          cell.append(node("span", "ddb-json", JSON.stringify(value)));
        } else {
          cell.textContent = renderCellValue(value);
        }
        tr.append(cell);
      });
      tbody.append(tr);
    });
    table.append(tbody);
    wrap.append(table);
    return wrap;
  }

  function renderResult() {
    if (!resultBody || !resultMeta) return;
    resultMeta.textContent = "";
    resultBody.textContent = "";
    var result = state.result;
    if (!result) {
      resultBody.append(node("div", "ddb-empty", "执行查询后在此显示结果"));
      return;
    }
    if (!result.ok) {
      resultMeta.append(node("span", "", (result.type === "mysql" ? "MySQL" : "Redis") + " 执行失败"));
      resultBody.append(node("div", "ddb-err-box", result.error || "未知错误"));
      return;
    }
    var data = result.data || {};
    if (result.type === "mysql") {
      if (data.kind === "rows") {
        var allRows = data.rows || [];
        var columns = data.columns || [];
        var total = allRows.length;
        var pageSize = state.resultPageSize || 100;
        var totalPages = Math.max(1, Math.ceil(total / pageSize));
        var page = Math.min(Math.max(1, state.resultPage || 1), totalPages);
        state.resultPage = page;
        var start = (page - 1) * pageSize;
        var pageRows = allRows.slice(start, start + pageSize);
        resultMeta.append(
          document.createTextNode("MySQL · 共 "),
          node("strong", "", String(data.rowCount != null ? data.rowCount : total)),
          document.createTextNode(" 行 · 耗时 " + shortMs(data.durationMs) + (data.truncated ? " · 已达上限" : ""))
        );
        if (!total) {
          resultBody.append(node("div", "ddb-empty", "查询成功，但没有返回数据行"));
        } else {
          if (!state.resultSelection) state.resultSelection = new Set();
          var selBar = node("div", "ddb-result-toolbar");
          var selCount = node("span", "ddb-pager-info", "已选 0 行");
          var copyBtn = button("复制为 INSERT SQL", "ddb-btn-sm", copySelectedAsInsert);
          copyBtn.disabled = true;
          selBar.append(selCount, copyBtn);
          var updateSel = function () {
            var n = state.resultSelection ? state.resultSelection.size : 0;
            selCount.textContent = "已选 " + n + " 行";
            copyBtn.disabled = n === 0;
          };
          resultBody.append(selBar);
          resultBody.append(buildSelectableResultTable(columns, pageRows, start, updateSel));
          resultBody.append(buildResultPager(total, page, totalPages, pageSize));
          updateSel();
        }
      } else {
        resultMeta.append(document.createTextNode("MySQL · 语句执行成功 · 耗时 " + shortMs(data.durationMs)));
        var okBox = node("div", "ddb-ok-box");
        okBox.append(node("div", "", "影响行数：" + (data.affectedRows || 0)));
        if (data.insertId !== null && data.insertId !== undefined) okBox.append(node("div", "", "自增 ID：" + data.insertId));
        if (data.info) okBox.append(node("div", "", "附加信息：" + data.info));
        resultBody.append(okBox);
      }
    } else {
      resultMeta.append(document.createTextNode("Redis · 耗时 " + shortMs(data.durationMs)));
      var pre = node("pre", "ddb-pre");
      pre.textContent = "> " + (data.command || []).join(" ") + "\n\n" + JSON.stringify(data.reply, null, 2);
      resultBody.append(pre);
    }
  }

  function buildResultPager(total, page, totalPages, pageSize) {
    var bar = node("div", "ddb-pager");
    var pageCount = total === 0 ? 0 : Math.min(pageSize, total - (page - 1) * pageSize);
    var info = node("span", "ddb-pager-info", "第 " + page + " / " + totalPages + " 页 · 本页 " + pageCount + " 行");
    var sizeSel = node("select", "ddb-select ddb-page-size");
    [50, 100, 200, 500].forEach(function (n) { var option = node("option", "", n + " 行/页"); option.value = String(n); sizeSel.append(option); });
    sizeSel.value = String(pageSize);
    sizeSel.addEventListener("change", function () { state.resultPageSize = Number(sizeSel.value) || 100; state.resultPage = 1; renderResult(); });
    var prev = button("上一页", "ddb-btn-sm", function () { if (state.resultPage > 1) { state.resultPage -= 1; renderResult(); } });
    var next = button("下一页", "ddb-btn-sm", function () { if (state.resultPage < totalPages) { state.resultPage += 1; renderResult(); } });
    prev.disabled = page <= 1;
    next.disabled = page >= totalPages;
    var left = node("div", "ddb-pager-left");
    left.append(sizeSel, info);
    var right = node("div", "ddb-pager-right");
    right.append(prev, next);
    bar.append(left, right);
    return bar;
  }

  function buildSelectableResultTable(columns, pageRows, pageOffset, onSelectionChange) {
    var wrap = node("div", "ddb-table-wrap");
    var table = node("table", "ddb-table ddb-table-selectable");
    var thead = node("thead");
    var headRow = node("tr");
    var thCheck = node("th", "ddb-check-col");
    var selectAll = node("input");
    selectAll.type = "checkbox";
    selectAll.title = "全选本页";
    thCheck.append(selectAll);
    headRow.append(thCheck);
    columns.forEach(function (column) { headRow.append(node("th", "", column)); });
    thead.append(headRow);
    table.append(thead);
    var tbody = node("tbody");
    var rowBoxes = [];
    var pageIndices = [];
    pageRows.forEach(function (row, index) {
      var gi = pageOffset + index;
      pageIndices.push(gi);
      var tr = node("tr");
      var tdCheck = node("td", "ddb-check-col");
      var box = node("input");
      box.type = "checkbox";
      box.checked = state.resultSelection.has(gi);
      box.addEventListener("change", function () {
        if (box.checked) state.resultSelection.add(gi); else state.resultSelection.delete(gi);
        syncHeader();
        onSelectionChange();
      });
      tdCheck.append(box);
      tr.append(tdCheck);
      rowBoxes.push({ box: box, gi: gi });
      columns.forEach(function (column) {
        var cell = node("td");
        var value = row ? row[column] : null;
        if (value === null || value === undefined) cell.append(node("span", "ddb-null", "NULL"));
        else if (typeof value === "object") cell.append(node("span", "ddb-json", JSON.stringify(value)));
        else cell.textContent = renderCellValue(value);
        tr.append(cell);
      });
      tbody.append(tr);
    });
    table.append(tbody);
    wrap.append(table);

    function selectedOnPage() {
      var n = 0;
      pageIndices.forEach(function (gi) { if (state.resultSelection.has(gi)) n += 1; });
      return n;
    }
    function syncHeader() {
      var n = selectedOnPage();
      selectAll.checked = pageIndices.length > 0 && n === pageIndices.length;
      selectAll.indeterminate = n > 0 && n < pageIndices.length;
    }
    selectAll.addEventListener("change", function () {
      var checked = selectAll.checked;
      pageIndices.forEach(function (gi) { if (checked) state.resultSelection.add(gi); else state.resultSelection.delete(gi); });
      rowBoxes.forEach(function (rb) { rb.box.checked = state.resultSelection.has(rb.gi); });
      syncHeader();
      onSelectionChange();
    });
    syncHeader();
    return wrap;
  }

  function inferTableName(sql) {
    var match = String(sql || "").match(/\bfrom\s+`?([A-Za-z0-9_$.]+)`?/i);
    if (!match) return "";
    var parts = match[1].split(".");
    return parts[parts.length - 1].replace(/`/g, "");
  }

  function quoteIdent(name) {
    return "`" + String(name).replace(/`/g, "``") + "`";
  }

  function sqlLiteral(value) {
    if (value === null || value === undefined) return "NULL";
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (typeof value === "boolean") return value ? "1" : "0";
    if (typeof value === "object") value = JSON.stringify(value);
    return "'" + String(value).replace(/\\/g, "\\\\").replace(/'/g, "''") + "'";
  }

  function buildInsertSql() {
    var result = state.result;
    if (!result || !result.ok || !result.data || result.data.kind !== "rows") return "";
    if (!state.resultSelection || !state.resultSelection.size) return "";
    var data = result.data;
    var columns = data.columns || [];
    var rows = data.rows || [];
    if (!columns.length) return "";
    var selected = [];
    state.resultSelection.forEach(function (gi) { if (gi >= 0 && gi < rows.length) selected.push(gi); });
    selected.sort(function (a, b) { return a - b; });
    if (!selected.length) return "";
    var connection = activeConnection();
    var db = state.selectedDb || (connection && connection.database) || "";
    var table = inferTableName(state.lastSql) || "your_table";
    var target = (db ? quoteIdent(db) + "." : "") + quoteIdent(table);
    var head = "INSERT INTO " + target + " (" + columns.map(quoteIdent).join(", ") + ") VALUES";
    var values = selected.map(function (gi) {
      var row = rows[gi] || {};
      return "  (" + columns.map(function (column) { return sqlLiteral(row[column]); }).join(", ") + ")";
    });
    return head + "\n" + values.join(",\n") + ";";
  }

  function copyToClipboard(text) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
    } catch (error) { /* 回退到 execCommand */ }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.append(area);
        area.select();
        var ok = document.execCommand && document.execCommand("copy");
        area.remove();
        if (ok) resolve(); else reject(new Error("copy failed"));
      } catch (error) { reject(error); }
    });
  }

  function copySelectedAsInsert() {
    var sql = buildInsertSql();
    if (!sql) { toast("未选择数据行", true); return; }
    var count = state.resultSelection ? state.resultSelection.size : 0;
    copyToClipboard(sql).then(function () {
      toast("已复制 " + count + " 行 INSERT SQL");
    }).catch(function () {
      toast("复制失败", true);
    });
  }

  // ---- 连接栏 ----

  function refreshConnOptions() {
    if (!connSelect) return;
    connSelect.textContent = "";
    if (!state.connections.length) {
      var empty = node("option", "", "（暂无连接，点右上角 ⋯ 新增）");
      empty.value = "";
      connSelect.append(empty);
      connSelect.disabled = true;
      return;
    }
    connSelect.disabled = false;
    state.connections.forEach(function (connection) {
      var option = node("option", "", connection.label || connection.id);
      option.value = connection.id;
      connSelect.append(option);
    });
    connSelect.value = state.activeId;
  }

  function renderAll() {
    var connection = activeConnection();
    refreshConnOptions();
    if (connMeta) {
      connMeta.textContent = connection ? connectionSummary(connection) : "MySQL · Redis 查询";
    }
    var isMysql = Boolean(connection && connection.type === "mysql");
    var isRedis = Boolean(connection && connection.type === "redis");
    if (mysqlPanel) mysqlPanel.classList.toggle("ddb-hidden", !isMysql);
    if (redisPanel) redisPanel.classList.toggle("ddb-hidden", !isRedis);
    if (menuItems.test) menuItems.test.disabled = !connection;
    if (menuItems.edit) menuItems.edit.disabled = !connection;
    if (menuItems.del) menuItems.del.disabled = !connection;
    if (isMysql) {
      if (state.browseConnId !== connection.id) {
        resetBrowseFor(connection.id);
        state.pendingPreselect = connection.database || "";
      }
      ensureBrowse();
      updateSelectors();
    }
    updateMysqlDbLabel();
    updateRunButtons();
    renderResult();
  }

  function updateRunButtons() {
    runButtons.forEach(function (btn) {
      btn.disabled = state.running || !activeConnection();
    });
  }

  // ---- 执行查询 ----

  function run() {
    var connection = activeConnection();
    if (!connection || state.running) return;
    var method;
    var args;
    if (connection.type === "mysql") {
      var sql = (sqlInput.value || "").trim();
      if (!sql) { toast("请输入 SQL", true); return; }
      method = "mysql.query";
      var targetDb = state.selectedDb || connection.database || "";
      state.lastSql = sql;
      args = { connectionId: connection.id, sql: sql, database: targetDb };
    } else {
      var command = (redisInput.value || "").trim();
      if (!command) { toast("请输入 Redis 命令", true); return; }
      method = "redis.command";
      args = { connectionId: connection.id, command: command };
    }
    state.running = true;
    updateRunButtons();
    setBusy(resultBody, true);
    rpc(method, args).then(function (data) {
      state.result = { ok: true, type: connection.type, data: data };
      state.resultPage = 1;
      state.resultSelection = new Set();
      renderResult();
    }).catch(function (error) {
      state.result = { ok: false, type: connection.type, error: error instanceof Error ? error.message : String(error) };
      renderResult();
    }).then(function () {
      state.running = false;
      updateRunButtons();
      setBusy(resultBody, false);
    });
  }

  // ---- 连接测试 ----

  function testActive() {
    var connection = activeConnection();
    if (!connection) return;
    toast("正在测试连接…");
    rpc("connections.test", { connectionId: connection.id }).then(function (result) {
      toast("连接成功 · " + shortMs(result.durationMs));
    }).catch(function (error) {
      toast("连接失败：" + (error instanceof Error ? error.message : String(error)), true);
    });
  }

  // ---- 配置重载 ----

  function loadConnections() {
    return rpc("connections.list").then(function (data) {
      state.connections = data.connections || [];
      var exists = state.connections.some(function (item) { return item.id === state.activeId; });
      if (!exists) {
        var preferred = initialActiveId && state.connections.some(function (item) { return item.id === initialActiveId; });
        state.activeId = preferred ? initialActiveId : (state.connections[0] ? state.connections[0].id : "");
      }
      renderAll();
    }).catch(function (error) {
      toast("读取连接配置失败：" + (error instanceof Error ? error.message : String(error)), true);
    });
  }

  function reloadConnections() {
    var previous = state.activeId;
    return rpc("connections.list").then(function (data) {
      state.connections = data.connections || [];
      var exists = state.connections.some(function (item) { return item.id === previous; });
      state.activeId = exists ? previous : (state.connections[0] ? state.connections[0].id : "");
      renderAll();
      toast("已重新加载配置文件");
    }).catch(function (error) {
      toast("重载失败：" + (error instanceof Error ? error.message : String(error)), true);
    });
  }

  // ---- 编辑器（新增 / 编辑） ----

  function openEditor(connection) {
    state.editor = connection
      ? cloneConnection(connection)
      : { type: "mysql", host: "127.0.0.1", port: 3306, user: "root", database: "", password: "", label: "" };
    renderEditor();
  }

  function closeEditor() {
    state.editor = null;
    if (drawer) { drawer.textContent = ""; drawer.classList.add("ddb-hidden"); }
  }

  function setEditorTypeVisibility() {
    var isMysql = state.editor && state.editor.type === "mysql";
    if (editorEls.mysqlGroup) editorEls.mysqlGroup.classList.toggle("ddb-hidden", !isMysql);
    if (editorEls.redisGroup) editorEls.redisGroup.classList.toggle("ddb-hidden", isMysql);
  }

  function collectEditor() {
    var draft = state.editor;
    if (!draft) return draft;
    draft.label = editorEls.label.value.trim();
    draft.host = editorEls.host.value.trim();
    draft.port = Number(editorEls.port.value);
    draft.password = editorEls.password.value;
    if (draft.type === "mysql") {
      draft.user = editorEls.user.value.trim();
      draft.database = editorEls.database.value.trim();
      draft.ssl = editorEls.ssl.checked;
    } else {
      draft.username = editorEls.username.value.trim();
      draft.db = Number(editorEls.db.value);
      draft.tls = editorEls.tls.checked;
    }
    return draft;
  }

  function renderEditor() {
    if (!drawer) return;
    drawer.textContent = "";
    var draft = state.editor;
    if (!draft) { drawer.classList.add("ddb-hidden"); return; }
    var isNew = !draft.id;

    var confirm = node("div", "ddb-confirm");
    confirm.setAttribute("role", "dialog");
    confirm.append(node("h3", "", isNew ? "新增连接" : "编辑连接"));

    var form = node("div", "ddb-form");

    editorEls.type = node("select", "ddb-select");
    [["mysql", "MySQL"], ["redis", "Redis"]].forEach(function (pair) {
      var option = node("option", "", pair[1]); option.value = pair[0]; editorEls.type.append(option);
    });
    editorEls.type.value = draft.type;
    editorEls.type.disabled = !isNew;
    editorEls.type.addEventListener("change", function () {
      draft.type = editorEls.type.value;
      if (isNew) {
        var isMysql = draft.type === "mysql";
        var current = Number(editorEls.port.value);
        if (!current || current === 3306 || current === 6379) editorEls.port.value = String(isMysql ? 3306 : 6379);
      }
      setEditorTypeVisibility();
    });

    editorEls.label = input("text", "连接别名，例如 本地测试库", draft.label || "");
    editorEls.host = input("text", "127.0.0.1", draft.host || "127.0.0.1");
    editorEls.port = input("number", "", draft.port || (draft.type === "mysql" ? 3306 : 6379));
    editorEls.password = input("password", "密码（可留空）", draft.password || "");

    var rowOne = node("div", "ddb-form-row");
    rowOne.append(field("类型", editorEls.type), field("别名", editorEls.label));
    var rowTwo = node("div", "ddb-form-row");
    rowTwo.append(field("主机", editorEls.host), field("端口", editorEls.port));
    form.append(rowOne, rowTwo, field("密码", editorEls.password));

    editorEls.mysqlGroup = node("div", "ddb-form");
    editorEls.user = input("text", "root", draft.user || "root");
    editorEls.database = input("text", "库名（可留空）", draft.database || "");
    editorEls.ssl = input("checkbox");
    editorEls.ssl.checked = Boolean(draft.ssl);
    var mysqlRow = node("div", "ddb-form-row");
    mysqlRow.append(field("用户名", editorEls.user), field("数据库", editorEls.database));
    var sslLabel = node("label", "ddb-check");
    sslLabel.append(editorEls.ssl, node("span", "", "使用 SSL/TLS 连接"));
    editorEls.mysqlGroup.append(mysqlRow, sslLabel);

    editorEls.redisGroup = node("div", "ddb-form");
    editorEls.username = input("text", "ACL 用户名（可留空）", draft.username || "");
    editorEls.db = input("number", "0", draft.db === undefined ? 0 : draft.db);
    editorEls.tls = input("checkbox");
    editorEls.tls.checked = Boolean(draft.tls);
    var redisRow = node("div", "ddb-form-row");
    redisRow.append(field("用户名", editorEls.username), field("数据库序号", editorEls.db));
    var tlsLabel = node("label", "ddb-check");
    tlsLabel.append(editorEls.tls, node("span", "", "使用 TLS 连接"));
    editorEls.redisGroup.append(redisRow, tlsLabel);

    form.append(editorEls.mysqlGroup, editorEls.redisGroup);

    var actions = node("div", "ddb-confirm-actions");
    var testBtn = button("测试", "", function () {
      collectEditor();
      toast("正在测试连接…");
      rpc("connections.test", { connection: state.editor }).then(function (result) {
        toast("连接成功 · " + shortMs(result.durationMs));
      }).catch(function (error) {
        toast("连接失败：" + (error instanceof Error ? error.message : String(error)), true);
      });
    });
    var spacer = node("div", "ddb-spacer");
    var cancelBtn = button("取消", "", closeEditor);
    var saveBtn = button("保存", "primary", function () {
      saveEditor(saveBtn);
    });
    actions.append(testBtn, spacer, cancelBtn, saveBtn);

    confirm.append(form, actions);
    drawer.append(confirm);
    drawer.classList.remove("ddb-hidden");
    setEditorTypeVisibility();
  }

  function saveEditor(saveBtn) {
    if (state.saving) return;
    collectEditor();
    state.saving = true;
    if (saveBtn) saveBtn.disabled = true;
    rpc("connections.save", { connection: state.editor }).then(function (data) {
      state.connections = data.connections || [];
      if (data.saved && data.saved.id) state.activeId = data.saved.id;
      closeEditor();
      renderAll();
      toast("已保存到 db-connections.json");
    }).catch(function (error) {
      toast("保存失败：" + (error instanceof Error ? error.message : String(error)), true);
    }).then(function () {
      state.saving = false;
      if (saveBtn) saveBtn.disabled = false;
    });
  }

  // ---- 删除确认 ----

  function confirmDelete() {
    var connection = activeConnection();
    if (!connection || !drawer) return;
    drawer.textContent = "";
    var confirm = node("div", "ddb-confirm");
    confirm.append(
      node("h3", "", "删除连接"),
      node("p", "", "确认从配置文件中删除连接「" + (connection.label || connection.id) + "」？此操作只修改本地 db-connections.json。")
    );
    if (connection.password) confirm.append(node("p", "", "该连接含密码，删除后需重新录入。"));
    var actions = node("div", "ddb-confirm-actions");
    var cancelBtn = button("取消", "", function () { drawer.textContent = ""; drawer.classList.add("ddb-hidden"); });
    var delBtn = button("删除", "danger-solid", function () {
      delBtn.disabled = true;
      cancelBtn.disabled = true;
      rpc("connections.delete", { id: connection.id }).then(function (data) {
        state.connections = data.connections || [];
        if (!state.connections.some(function (item) { return item.id === state.activeId; })) {
          state.activeId = state.connections[0] ? state.connections[0].id : "";
        }
        drawer.textContent = "";
        drawer.classList.add("ddb-hidden");
        renderAll();
        toast("已删除连接");
      }).catch(function (error) {
        toast("删除失败：" + (error instanceof Error ? error.message : String(error)), true);
        delBtn.disabled = false;
        cancelBtn.disabled = false;
      });
    });
    actions.append(cancelBtn, delBtn);
    confirm.append(actions);
    drawer.append(confirm);
    drawer.classList.remove("ddb-hidden");
  }

  // ---- 构建骨架 ----

  // ---- MySQL：数据库 / 表 搜索选择器 ----

  function updateMysqlDbLabel() {
    if (!mysqlDbLabel) return;
    var connection = activeConnection();
    if (!connection || connection.type !== "mysql") { mysqlDbLabel.textContent = ""; return; }
    var db = state.selectedDb || connection.database || "";
    mysqlDbLabel.textContent = db ? "· 当前库 " + db : "";
  }

  function resetBrowseFor(connectionId) {
    state.browseConnId = connectionId;
    state.databasesLoadedFor = "";
    state.databases = [];
    state.databasesLoading = false;
    state.databasesError = "";
    state.pendingPreselect = "";
    state.selectedDb = "";
    state.tables = [];
    state.tablesLoading = false;
    state.tablesError = "";
    state.tableFilter = "";
    state.selectedTable = "";
    state.tableDetail = null;
  }

  function ensureBrowse() {
    var connection = activeConnection();
    if (!connection || connection.type !== "mysql") return;
    if (state.databasesLoadedFor === connection.id) return;
    state.databasesLoadedFor = connection.id;
    loadDatabases(connection);
  }

  function loadDatabases(connection) {
    state.databasesLoading = true;
    state.databasesError = "";
    updateSelectors();
    rpc("mysql.databases", { connectionId: connection.id }).then(function (data) {
      if (state.browseConnId !== connection.id) return;
      state.databases = data.databases || [];
      state.databasesLoading = false;
      var want = state.pendingPreselect;
      state.pendingPreselect = "";
      if (want && state.databases.indexOf(want) >= 0) {
        state.selectedDb = want;
        updateMysqlDbLabel();
        loadTables(connection, want);
      }
      updateSelectors();
    }).catch(function (error) {
      if (state.browseConnId !== connection.id) return;
      state.databasesLoading = false;
      state.databasesError = error instanceof Error ? error.message : String(error);
      updateSelectors();
      toast("读取数据库失败：" + state.databasesError, true);
    });
  }

  function selectDatabase(db) {
    var connection = activeConnection();
    if (!connection || !db) return;
    if (state.selectedDb === db) return;
    state.selectedDb = db;
    state.selectedTable = "";
    state.tables = [];
    state.tablesError = "";
    state.tableFilter = "";
    updateMysqlDbLabel();
    loadTables(connection, db);
    updateSelectors();
  }

  function loadTables(connection, db) {
    state.tablesLoading = true;
    state.tablesError = "";
    updateSelectors();
    rpc("mysql.tables", { connectionId: connection.id, database: db }).then(function (data) {
      if (state.browseConnId !== connection.id || state.selectedDb !== db) return;
      state.tables = data.tables || [];
      state.tablesLoading = false;
      updateSelectors();
    }).catch(function (error) {
      if (state.browseConnId !== connection.id || state.selectedDb !== db) return;
      state.tablesLoading = false;
      state.tablesError = error instanceof Error ? error.message : String(error);
      updateSelectors();
      toast("读取数据表失败：" + state.tablesError, true);
    });
  }

  function selectTable(name) {
    if (!name) return;
    state.selectedTable = name;
    var connection = activeConnection();
    var db = state.selectedDb || (connection && connection.database) || "";
    sqlInput.value = db
      ? "SELECT * FROM `" + db + "`.`" + name + "` LIMIT 100"
      : "SELECT * FROM `" + name + "` LIMIT 100";
    updateSelectors();
  }

  function bindDatabaseInput() {
    var connection = activeConnection();
    if (!connection || connection.type !== "mysql") return;
    var value = (dbInput.value || "").trim();
    if (!value) { updateSelectors(); return; }
    if (state.databases.indexOf(value) >= 0) selectDatabase(value);
    else { updateSelectors(); toast("请选择列表中的数据库", true); }
  }

  function fillDatalist(datalist, values) {
    datalist.textContent = "";
    (values || []).forEach(function (value) {
      var option = node("option");
      option.value = value;
      datalist.append(option);
    });
  }

  function renderTableList() {
    if (!tableListEl) return;
    tableListEl.textContent = "";
    if (!state.selectedDb) { tableListEl.append(node("div", "ddb-tree-hint", "请先选择数据库")); return; }
    if (state.tablesLoading) { tableListEl.append(node("div", "ddb-tree-hint", "加载中…")); return; }
    if (state.tablesError) { tableListEl.append(node("div", "ddb-err-box", state.tablesError)); return; }
    if (!state.tables.length) { tableListEl.append(node("div", "ddb-tree-hint", "无表")); return; }
    var filter = (state.tableFilter || "").trim().toLowerCase();
    var tables = filter ? state.tables.filter(function (t) { return t.name.toLowerCase().indexOf(filter) >= 0; }) : state.tables;
    if (!tables.length) { tableListEl.append(node("div", "ddb-tree-hint", "无匹配表")); return; }
    tables.forEach(function (table) {
      var item = node("button", "ddb-tree-item" + (table.name === state.selectedTable ? " active" : ""));
      item.type = "button";
      item.append(node("span", "ddb-tree-name", table.name));
      item.append(node("span", "ddb-badge" + (table.kind === "view" ? " view" : ""), table.kind === "view" ? "视图" : "表"));
      item.addEventListener("click", function () { selectTable(table.name); });
      tableListEl.append(item);
    });
  }

  function updateSelectors() {
    if (dbInput) {
      var connection = activeConnection();
      if (connection && connection.type === "mysql") {
        var db = state.selectedDb || connection.database || "";
        dbInput.value = db;
        dbInput.placeholder = state.databasesLoading ? "加载数据库…" : "搜索 / 选择数据库";
        if (dbDatalist) fillDatalist(dbDatalist, state.databases);
      }
    }
    if (tableSearch) {
      tableSearch.value = state.tableFilter || "";
      tableSearch.disabled = !state.selectedDb;
    }
    renderTableList();
  }

  function build() {
    root = node("div", "ddb-root"); root.id = ROOT_ID;
    var shell = node("div", "ddb-shell");

    var head = node("header", "ddb-head");
    var logo = node("div", "ddb-logo", "DB");
    var copy = node("div", "ddb-head-copy");
    copy.append(node("strong", "", "数据库工作台"));
    connMeta = node("span", "", "MySQL · Redis 查询");
    copy.append(connMeta);

    // 右上角：连接选择器 + 操作菜单（删除等破坏性操作收进菜单并二次确认）
    var headActions = node("div", "ddb-head-actions");
    connSelect = node("select", "ddb-select ddb-conn-select");
    connSelect.title = "选择连接";
    connSelect.setAttribute("aria-label", "选择数据库连接");
    connSelect.addEventListener("change", function () {
      state.activeId = connSelect.value;
      state.result = null;
      renderAll();
    });
    var menuWrap = node("div", "ddb-menu-wrap");
    var menuBtn = node("button", "ddb-icon-btn ddb-menu-btn", "⋯");
    menuBtn.type = "button";
    menuBtn.title = "连接操作";
    menuBtn.setAttribute("aria-label", "连接操作");
    menuBtn.setAttribute("aria-haspopup", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    var menu = node("div", "ddb-menu ddb-hidden");
    function closeMenu() { menu.classList.add("ddb-hidden"); menuBtn.setAttribute("aria-expanded", "false"); }
    function toggleMenu() {
      var open = menu.classList.contains("ddb-hidden");
      menu.classList.toggle("ddb-hidden", !open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    function menuItem(label, handler, danger) {
      var item = node("button", "ddb-menu-item" + (danger ? " danger" : ""), label);
      item.type = "button";
      item.addEventListener("click", function () { if (!item.disabled) handler(); });
      return item;
    }
    menuItems.add = menuItem("新增连接", function () { closeMenu(); openEditor(null); });
    menuItems.edit = menuItem("编辑连接", function () { closeMenu(); openEditor(activeConnection()); });
    menuItems.test = menuItem("测试连接", function () { closeMenu(); testActive(); });
    menuItems.reload = menuItem("重新加载配置", function () { closeMenu(); reloadConnections(); });
    menuItems.del = menuItem("删除连接", function () { closeMenu(); confirmDelete(); }, true);
    menu.append(menuItems.add, menuItems.edit, menuItems.test, menuItems.reload, node("div", "ddb-menu-sep"), menuItems.del);
    menuBtn.addEventListener("click", function (event) { event.stopPropagation(); toggleMenu(); });
    menu.addEventListener("click", function (event) { event.stopPropagation(); });
    if (menuDocHandler) document.removeEventListener("click", menuDocHandler);
    menuDocHandler = function () { closeMenu(); };
    document.addEventListener("click", menuDocHandler);
    menuWrap.append(menuBtn, menu);
    headActions.append(connSelect, menuWrap);
    if (allowExpand) {
      var expandBtn = node("button", "ddb-icon-btn ddb-expand-btn", "⤢");
      expandBtn.type = "button";
      expandBtn.title = "大屏显示";
      expandBtn.setAttribute("aria-label", "大屏显示");
      expandBtn.addEventListener("click", openLarge);
      headActions.append(expandBtn);
    }
    head.append(logo, copy, headActions);
    if (typeof onRequestClose === "function") {
      var closeButton = button("×", "ddb-close", close);
      closeButton.setAttribute("aria-label", "关闭数据库工作台");
      head.append(closeButton);
    }

    var main = node("main", "ddb-main");
    var section = node("div", "ddb-section");

    // MySQL 面板：顶部数据库下拉（可搜索）+ 左侧表列表 + 右侧 SQL
    mysqlPanel = node("div", "ddb-card");
    var mysqlHead = node("div", "ddb-card-head");
    var mysqlTitle = node("div", "ddb-card-title");
    mysqlTitle.append(node("h3", "", "MySQL"));
    mysqlDbLabel = node("span", "ddb-db-label", "");
    mysqlTitle.append(mysqlDbLabel);
    mysqlHead.append(mysqlTitle);

    var dbField = node("div", "ddb-selector ddb-db-field");
    dbField.append(node("label", "", "数据库"));
    dbInput = node("input", "ddb-input ddb-search-input");
    dbInput.type = "text";
    dbInput.setAttribute("list", "ddb-db-list");
    dbInput.placeholder = "搜索 / 选择数据库";
    dbInput.autocomplete = "off";
    dbInput.addEventListener("change", bindDatabaseInput);
    dbDatalist = node("datalist");
    dbDatalist.id = "ddb-db-list";
    dbField.append(dbInput, dbDatalist);

    var browser = node("div", "ddb-browser");
    var tablesCol = node("div", "ddb-browse-col");
    var tablesHead = node("div", "ddb-browse-head");
    tablesHead.append(node("span", "", "表"));
    tableSearch = node("input", "ddb-input ddb-filter-input");
    tableSearch.type = "text";
    tableSearch.placeholder = "搜索表";
    tableSearch.autocomplete = "off";
    tableSearch.addEventListener("input", function () {
      state.tableFilter = tableSearch.value || "";
      renderTableList();
    });
    tableListEl = node("div", "ddb-tree");
    tablesCol.append(tablesHead, tableSearch, tableListEl);

    var sqlCol = node("div", "ddb-sql-pane");
    sqlInput = textarea("SELECT * FROM your_table LIMIT 20");
    var mysqlActions = node("div", "ddb-query-actions");
    mysqlActions.append(node("span", "ddb-hint", "支持 SELECT / INSERT / UPDATE 等单条语句；未写 LIMIT 会自动补上限"));
    var mysqlRun = button("执行", "primary", run);
    runButtons.push(mysqlRun);
    mysqlActions.append(mysqlRun);
    sqlCol.append(sqlInput, mysqlActions);

    browser.append(tablesCol, sqlCol);
    mysqlPanel.append(mysqlHead, dbField, browser);

    // Redis 面板
    redisPanel = node("div", "ddb-card");
    var redisHead = node("div", "ddb-card-head");
    redisHead.append(node("h3", "", "Redis 命令"), node("small", "", "空格分隔，支持引号"));
    redisInput = input("text", "SCAN 0 MATCH user:* COUNT 100", "PING");
    var redisActions = node("div", "ddb-query-actions");
    redisActions.append(node("span", "ddb-hint", "例如 GET key / HGETALL key / SCAN 0 MATCH pattern COUNT 100"));
    var redisRun = button("执行", "primary", run);
    runButtons.push(redisRun);
    redisActions.append(redisRun);
    redisPanel.append(redisHead, redisInput, redisActions);

    // 结果
    var resultCard = node("div", "ddb-card");
    resultMeta = node("div", "ddb-meta-line");
    resultBody = node("div");
    resultCard.append(resultMeta, resultBody);

    section.append(mysqlPanel, redisPanel, resultCard);
    main.append(section);

    drawer = node("div", "ddb-drawer ddb-hidden");
    toastWrap = node("div", "ddb-toast-wrap");

    var body = node("div", "ddb-body");
    body.append(main);
    shell.append(head, body, drawer, toastWrap);
    root.append(shell);
  }

  function openLarge() {
    if (overlayEl || !root) return;
    overlayEl = node("div", "ddb-overlay");
    var bar = node("div", "ddb-overlay-head");
    bar.append(node("div", "ddb-overlay-title", "数据库工作台 · 大屏"));
    bar.append(button("退出大屏", "ddb-btn-sm", closeLarge));
    var bodyEl = node("div", "ddb-overlay-body");
    overlayEl.append(bar, bodyEl);
    document.body.append(overlayEl);
    // 移动同一个工作台 DOM 到大屏，保留查询、结果与库表选择等全部状态
    bodyEl.append(root);
    overlayKeyHandler = function (event) { if (event.key === "Escape") closeLarge(); };
    document.addEventListener("keydown", overlayKeyHandler);
  }

  function closeLarge() {
    if (overlayKeyHandler) { document.removeEventListener("keydown", overlayKeyHandler); overlayKeyHandler = null; }
    if (root && mountContainer && root.parentNode !== mountContainer) mountContainer.append(root);
    if (overlayEl) { overlayEl.remove(); overlayEl = null; }
  }

  function mount(container) {
    mountContainer = container || document.body;
    build();
    mountContainer.append(root);
    renderAll();
    loadConnections();
  }

  function close() {
    if (typeof onRequestClose === "function") onRequestClose();
    else dispose();
  }

  function dispose() {
    disposed = true;
    closeLarge();
    if (menuDocHandler) { document.removeEventListener("click", menuDocHandler); menuDocHandler = null; }
    if (root) root.remove();
    root = null;
  }

  return { mount: mount, dispose: dispose };
}

function dbTabIcon(size) {
  return ReactRuntime.createElement("span", {
    style: {
      display: "inline-grid",
      placeItems: "center",
      width: size + "px",
      height: size + "px",
      borderRadius: "5px",
      background: "linear-gradient(135deg,#6366f1,#4f46e5)",
      color: "#fff",
      fontSize: Math.max(8, Math.round(size * 0.42)) + "px",
      fontWeight: 700,
      lineHeight: 1
    }
  }, "DB");
}

function DbTabView() {
  var hostRef = ReactRuntime.useRef(null);
  ReactRuntime.useEffect(function () {
    if (!hostRef.current) return undefined;
    var workspace = createWorkspace(null);
    workspace.mount(hostRef.current);
    return function () { workspace.dispose(); };
  }, []);
  return ReactRuntime.createElement("div", {
    ref: hostRef,
    className: "ddb-slot-host",
    style: { width: "100%", height: "100%", minHeight: 0 }
  });
}

function apply(ctx) {
  var existingStyle = document.getElementById(STYLE_ID);
  var style = existingStyle || node("style");
  if (!existingStyle) { style.id = STYLE_ID; style.textContent = CSS; document.head.append(style); }

  var canRender = Boolean(ReactRuntime && typeof ReactRuntime.createElement === "function");
  if (!canRender) {
    // 宿主里没有 React 时退化为独立预览，便于单独调试界面。
    var previewHost = node("div", "ddb-preview-host");
    document.body.append(previewHost);
    var previewWorkspace = createWorkspace(function () { previewHost.remove(); });
    previewWorkspace.mount(previewHost);
    ctx.effect(function () { return function () { previewWorkspace.dispose(); previewHost.remove(); if (!existingStyle) style.remove(); }; }, "dsh-db: standalone preview");
    return;
  }

  ctx.effect(function () {
    return ctx.betterSidebar.registerTab({
      id: "dsh-db",
      title: "数据库工作台",
      description: "MySQL / Redis 查询工作台",
      order: 120,
      icon: function (size) { return dbTabIcon(size); },
      component: DbTabView
    });
  }, "dsh-db: sidebar tab");

  ctx.effect(function () { return function () { if (!existingStyle) style.remove(); }; }, "dsh-db: style");
}

exports.apply = apply;
exports.inject = ["betterSidebar"];
return module.exports;
}});
