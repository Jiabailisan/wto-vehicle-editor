/**
 * Self-contained offline HTML/CSS/JS panel for the In-Game Vehicle Parameter Editor.
 * Zero external CDN dependencies and zero native `alert`/`confirm`/`prompt` calls
 * (which can freeze War Thunder's embedded Chromium browser).
 */
import {
  COMMON_PARAM_GROUPS,
  CONTEXT_PARAM_META,
  DOMAIN_SECTION_RULES,
  PARAM_META_EXACT,
  PRIORITY_PARAM_NAMES,
  SENSOR_PARAM_META,
  WEAPON_PARAM_META,
  WPCOST_SECTION_RULES,
} from './param-i18n.ts';
import { TUNING_CSS, TUNING_SCRIPT } from './panel-tuning.ts';

export const PANEL_ASSET_VERSION = '1.4.0-r4';

export function renderPanelCss(): string {
  return `
  :root {
    --bg: #0f141b;
    --panel: #161d26;
    --panel-2: #1c2531;
    --border: #2a3647;
    --text: #e6edf5;
    --muted: #8fa1b8;
    --accent: #e0a83b;
    --accent-dim: rgba(224, 168, 59, 0.16);
    --ok: #3fb950;
    --danger: #f85149;
    --info: #58a6ff;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; height: 100%;
    background: var(--bg); color: var(--text);
    font-family: "Segoe UI", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
    font-size: 13px;
  }
  .app { display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
  header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 9px 16px; background: #131a23; border-bottom: 1px solid var(--border);
    gap: 12px; flex-shrink: 0;
  }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand h1 { margin: 0; font-size: 15px; font-weight: 600; }
  .badge {
    display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 999px;
    font-size: 11px; font-weight: 600; background: var(--panel-2); color: var(--muted);
    border: 1px solid var(--border);
  }
  .badge.accent { background: var(--accent-dim); color: var(--accent); border-color: rgba(224,168,59,0.45); }
  .badge.info { background: rgba(88,166,255,0.14); color: #8cc4ff; border-color: rgba(88,166,255,0.35); }
  .badge.domain { background: rgba(63,185,80,0.15); color: #6ee787; border-color: rgba(63,185,80,0.4); }
  .header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  button, select, input {
    font: inherit; color: var(--text); background: var(--panel-2);
    border: 1px solid var(--border); border-radius: 5px; padding: 5px 9px; outline: none;
  }
  input:focus, select:focus { border-color: var(--accent); }
  button { cursor: pointer; transition: background 0.12s, border-color 0.12s; }
  button:hover { background: #243040; border-color: #3d4f66; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  button.primary { background: var(--accent); color: #11161d; border-color: var(--accent); font-weight: 600; }
  button.primary:hover { background: #eab74f; }
  button.danger { color: #ff8e88; border-color: rgba(248,81,73,0.4); }
  button.danger:hover { background: rgba(248,81,73,0.16); }
  button.small { padding: 3px 8px; font-size: 12px; }

  .main { display: grid; grid-template-columns: 330px 1fr; flex: 1; min-height: 0; }
  .sidebar {
    display: flex; flex-direction: column; border-right: 1px solid var(--border);
    background: var(--panel); min-height: 0;
  }
  .filters { padding: 10px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 7px; }
  .filter-row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .filter-row-3 { display: grid; grid-template-columns: 1fr 1fr auto; gap: 6px; align-items: center; }
  .check-label { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--muted); cursor: pointer; user-select: none; }
  .list-meta {
    padding: 6px 10px; font-size: 11px; color: var(--muted);
    display: flex; justify-content: space-between; border-bottom: 1px solid var(--border);
  }
  .vehicle-list { flex: 1; overflow-y: auto; padding: 6px; }
  .veh-item {
    padding: 8px 9px; border-radius: 6px; border: 1px solid transparent;
    cursor: pointer; margin-bottom: 4px; background: rgba(255,255,255,0.015);
  }
  .veh-item:hover { background: var(--panel-2); border-color: var(--border); }
  .veh-item.active { background: var(--accent-dim); border-color: var(--accent); }
  .veh-title { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-weight: 600; }
  .veh-sub { display: flex; justify-content: space-between; gap: 6px; margin-top: 3px; font-size: 11px; color: var(--muted); }
  .mono { font-family: Consolas, "Cascadia Code", monospace; }
  .mod-dot {
    display: inline-block; padding: 1px 6px; border-radius: 4px;
    background: rgba(63,185,80,0.18); color: var(--ok); font-size: 10px; font-weight: 600;
  }
  .pager {
    padding: 7px 10px; border-top: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center; font-size: 12px;
  }

  .editor-pane { display: flex; flex-direction: column; min-height: 0; background: var(--bg); }
  .empty-state { margin: auto; text-align: center; color: var(--muted); max-width: 480px; padding: 24px; }
  .editor-header {
    padding: 10px 16px; background: var(--panel); border-bottom: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
  }
  .editor-header h2 { margin: 0 0 4px; font-size: 16px; }
  .tags { display: flex; gap: 6px; flex-wrap: wrap; }
  .quick-bar {
    padding: 7px 16px; background: #131a23; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
  }
  .tabs {
    display: flex; gap: 4px; padding: 7px 16px 0; background: #131a23;
    border-bottom: 1px solid var(--border);
  }
  .tab-btn {
    border-radius: 6px 6px 0 0; border-bottom: none; padding: 7px 13px;
    background: transparent; color: var(--muted);
  }
  .tab-btn.active { background: var(--bg); color: var(--accent); border-color: var(--border); font-weight: 600; }
  .editor-body { flex: 1; overflow-y: auto; padding: 12px 16px; min-height: 0; }

  .section {
    background: var(--panel); border: 1px solid var(--border); border-radius: 8px;
    padding: 11px 13px; margin-bottom: 11px;
  }
  .section h3 {
    margin: 0 0 9px; font-size: 13px; color: var(--accent);
    display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
  }
  .field-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 9px; }
  .field { background: var(--panel-2); border: 1px solid var(--border); border-radius: 6px; padding: 8px 10px; }
  .field.changed { border-color: var(--accent); box-shadow: 0 0 0 1px rgba(224,168,59,0.25); }
  .field label { display: flex; justify-content: space-between; align-items: center; font-size: 12px; margin-bottom: 5px; }
  .field .key { font-size: 10px; color: var(--muted); }
  .field-input-row { display: flex; align-items: center; gap: 6px; }
  .field-input-row input { width: 100%; }
  .br-pill {
    min-width: 56px; text-align: center; padding: 4px 6px; border-radius: 4px;
    background: #10161e; border: 1px solid var(--border); color: var(--accent);
    font-weight: 600; font-size: 12px;
  }
  .base-hint { font-size: 11px; color: var(--muted); margin-top: 4px; display: flex; justify-content: space-between; }

  /* Grouped Section BLK Explorer */
  .blk-toolbar {
    display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px;
    background: var(--panel); border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px;
  }
  .blk-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .blk-row input[type="text"] { flex: 1; min-width: 180px; }
  .blk-chips { display: flex; gap: 5px; flex-wrap: wrap; }
  .chip {
    padding: 3px 9px; border-radius: 999px; font-size: 11px; background: var(--panel-2);
    border: 1px solid var(--border); color: var(--muted); cursor: pointer; user-select: none;
  }
  .chip:hover, .chip.active { background: var(--accent-dim); border-color: var(--accent); color: var(--accent); }

  .blk-section {
    background: var(--panel); border: 1px solid var(--border); border-radius: 8px;
    margin-bottom: 10px; overflow: hidden;
  }
  .blk-section > summary {
    list-style: none; cursor: pointer; padding: 9px 13px; background: #141c26;
    border-bottom: 1px solid var(--border); display: flex; justify-content: space-between;
    align-items: center; gap: 10px; user-select: none;
  }
  .blk-section > summary::-webkit-details-marker { display: none; }
  .blk-section:not([open]) > summary { border-bottom: none; }
  .sec-title { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--accent); font-size: 13px; }
  .sec-title .sec-en { color: var(--muted); font-weight: 400; font-size: 11px; }
  .sec-arrow { display: inline-block; width: 12px; color: var(--muted); font-size: 11px; transition: transform 0.12s; }
  .blk-section[open] .sec-arrow { transform: rotate(90deg); }

  .blk-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .blk-table th, .blk-table td {
    border-bottom: 1px solid rgba(42,54,71,0.6); padding: 6px 9px; text-align: left; vertical-align: middle;
    word-break: break-word;
  }
  .blk-table tr:last-child td { border-bottom: none; }
  .blk-table th { background: #121821; font-size: 11px; color: var(--muted); font-weight: 600; }
  .blk-table tr.subblock-row td {
    background: #121a24; color: #9db4ce; font-size: 11px; font-weight: 600; padding: 4px 10px;
    border-top: 1px solid rgba(42,54,71,0.9); border-bottom: 1px solid rgba(42,54,71,0.8);
  }
  .blk-table tr.changed { background: rgba(224,168,59,0.09); }
  .blk-table tr.changed td:first-child { border-left: 3px solid var(--accent); }
  .blk-table input, .blk-table select { width: 100%; padding: 4px 6px; font-size: 12px; }
  .param-zh { font-weight: 600; color: var(--text); font-size: 12.5px; display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .star-tag {
    display: inline-block; padding: 0px 5px; border-radius: 3px; font-size: 10px; font-weight: 600;
    background: rgba(224,168,59,0.2); color: var(--accent); border: 1px solid rgba(224,168,59,0.45);
  }
  .param-key { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .param-effect { font-size: 11.5px; color: #b7c8dc; line-height: 1.45; }
  .type-tag {
    display: inline-block; padding: 1px 5px; border-radius: 4px; font-size: 10px;
    background: #10161e; border: 1px solid var(--border); color: #8cc4ff; margin-left: 4px;
  }
  .multi-tag {
    display: inline-block; padding: 1px 5px; border-radius: 4px; font-size: 10px; margin-left: 4px;
    background: rgba(224,168,59,0.15); border: 1px solid rgba(224,168,59,0.4); color: var(--accent);
  }
  .shared-tag {
    display: inline-block; padding: 1px 5px; border-radius: 4px; font-size: 10px; margin-left: 4px;
    background: rgba(248,81,73,0.14); border: 1px solid rgba(248,81,73,0.4); color: #ff9f9a;
    cursor: help;
  }
  .dirty-pill {
    display: none; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;
    background: rgba(224,168,59,0.18); color: var(--accent); border: 1px solid rgba(224,168,59,0.5);
  }
  .dirty-pill.show { display: inline-flex; align-items: center; }
  .stock-val { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .blk-pager {
    display: flex; justify-content: space-between; align-items: center; padding: 8px 12px;
    background: var(--panel); border: 1px solid var(--border); border-radius: 8px;
    font-size: 12px; color: var(--muted); margin-top: 8px;
  }
  .footer-bar {
    padding: 9px 16px; background: var(--panel); border-top: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
  }
  .toast {
    position: fixed; right: 18px; bottom: 56px; max-width: 480px;
    padding: 10px 14px; border-radius: 7px; background: #1e2a38;
    border: 1px solid var(--accent); color: var(--text);
    box-shadow: 0 8px 24px rgba(0,0,0,0.45); display: none; z-index: 50; line-height: 1.45;
  }
  .toast.ok { border-color: var(--ok); }
  .toast.err { border-color: var(--danger); }

  /* In-page modal (safe inside War Thunder embedded Chromium, never freezes!) */
  .modal-backdrop {
    position: fixed; inset: 0; background: rgba(7, 10, 15, 0.72);
    display: none; align-items: center; justify-content: center; z-index: 100;
  }
  .modal-backdrop.open { display: flex; }
  .modal-card {
    width: 420px; max-width: 92vw; background: var(--panel); border: 1px solid var(--border);
    border-radius: 10px; padding: 18px 20px; box-shadow: 0 14px 40px rgba(0,0,0,0.6);
  }
  .modal-card h3 { margin: 0 0 8px; font-size: 15px; color: var(--accent); }
  .modal-card p { margin: 0 0 16px; color: var(--muted); line-height: 1.5; font-size: 13px; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 8px; }
  .sync-tag {
    display: inline-block; padding: 1px 5px; border-radius: 4px; font-size: 10px; margin-left: 4px;
    background: rgba(88,166,255,0.12); border: 1px solid rgba(88,166,255,0.35); color: #8cc4ff; cursor: help;
  }
${TUNING_CSS}
`;
}

export function renderPanelHtml(): string {
  const v = PANEL_ASSET_VERSION;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>WT-Offline 载具参数修改器 / Vehicle Parameter Editor</title>
<link rel="stylesheet" href="/mods/jiabailisan.vehicle-editor/assets/panel.css?v=${v}">
</head>
<body>
<div class="app">
  <header>
    <div class="brand">
      <h1 id="t_title">WT-Offline 载具参数修改器</h1>
      <span class="badge accent" id="statModified">0 辆已修改</span>
      <span class="badge" id="statPatches">0 wpcost / 0 aces</span>
    </div>
    <div class="header-actions">
      <button class="small" id="btnPrivateWeapons" title="开启后修改武器 BLK 时自动克隆为当前载具专属私有文件，不污染其他载具或 AI">私有武器克隆: 开</button>
      <button class="small" id="btnCopyUrl" title="复制本地面板地址以在 Chrome/Edge 外置浏览器打开">外置浏览器地址</button>
      <button class="small" id="btnBatchModal">批量操作</button>
      <button class="small" id="btnLang">EN / 中文</button>
      <button class="small" id="btnExport">导出配置</button>
      <button class="small" id="btnImport">导入配置</button>
      <input type="file" id="importFile" accept=".json" style="display:none">
      <button class="small danger" id="btnResetAll">全部还原</button>
    </div>
  </header>

  <div class="main">
    <aside class="sidebar">
      <div class="filters">
        <input id="qInput" type="text" placeholder="搜索载具 ID / 中文名 / 英文名...">
        <div class="filter-row">
          <select id="countrySelect"><option value="">全部国家</option></select>
          <select id="classSelect"><option value="">全部兵种</option></select>
        </div>
        <div class="filter-row-3">
          <select id="rankSelect">
            <option value="">全部等级</option>
            <option value="1">Rank I</option><option value="2">Rank II</option>
            <option value="3">Rank III</option><option value="4">Rank IV</option>
            <option value="5">Rank V</option><option value="6">Rank VI</option>
            <option value="7">Rank VII</option><option value="8">Rank VIII</option>
            <option value="9">Rank IX</option>
          </select>
          <label class="check-label"><input type="checkbox" id="onlyModCheck"> <span id="t_onlyMod">仅已修改</span></label>
          <button class="small" id="btnClearFilter">重置</button>
        </div>
      </div>
      <div class="list-meta">
        <span id="listCount">加载中...</span>
        <span id="pageInfo">1 / 1</span>
      </div>
      <div class="vehicle-list" id="vehicleList"></div>
      <div class="pager">
        <button class="small" id="btnPrev">上一页</button>
        <button class="small" id="btnNext">下一页</button>
      </div>
    </aside>

    <section class="editor-pane" id="editorPane">
      <div class="empty-state" id="emptyState">
        <h2 style="color:var(--text);margin-top:0" id="t_emptyTitle">请从左侧选择一辆载具</h2>
        <p id="t_emptyDesc">选中载具后将自动识别其所属大类（<strong>地面载具 / 固定翼 / 直升机 / 水面载具</strong>），按专属功能分区列出全部可修改参数，并将高频参数置顶标注。</p>
      </div>

      <div id="editorContent" style="display:none;flex-direction:column;height:100%;min-height:0">
        <div class="editor-header">
          <div>
            <h2 id="vehName">-</h2>
            <div class="tags" id="vehTags"></div>
          </div>
          <div class="tags" id="vehModSummary"></div>
        </div>

        <div class="quick-bar">
          <span style="color:var(--muted);font-size:12px" id="t_presetsLabel">快捷预设:</span>
          <button class="small" id="presetFreeRepair">0 维修费</button>
          <button class="small" id="presetDoubleReward">2× 收益倍率</button>
          <button class="small" id="presetCheapBuy">1 银狮购车 / 0 研发</button>
          <button class="small" id="presetSyncBr">三模式 BR 同步为历史</button>
        </div>

        <div class="tabs">
          <button class="tab-btn active" data-tab="wpcost" id="t_tabWpcost">常用经济与分房权重</button>
          <button class="tab-btn" data-tab="tuning" id="t_tabTuning">快速调校（按目标值）</button>
          <button class="tab-btn" data-tab="commonPhys" id="t_tabCommonPhys">常用载具参数修改</button>
          <button class="tab-btn" data-tab="aces" id="t_tabAces">完整载具参数</button>
          <button class="tab-btn" data-tab="wpcostRaw" id="t_tabWpcostRaw">完整经济分房参数</button>
        </div>

        <!-- TAB 1: Friendly wpcost -->
        <div class="editor-body" id="tabWpcost"></div>

        <!-- TAB: Quick Tuning (target values -> derived BLK parameters, see panel-tuning.ts) -->
        <div class="editor-body" id="tabTuning" style="display:none">
          <div id="tuningContainer"></div>
        </div>

        <!-- TAB 2: Curated Common Vehicle Parameters (auto-merged across model + FM + weapons) -->
        <div class="editor-body" id="tabCommonPhys" style="display:none">
          <div class="blk-toolbar">
            <div class="blk-row">
              <span style="font-size:12px;color:var(--muted)" id="commonPhysSummary">自动提取当前载具的高频核心参数（涵盖本体、气动与主/副武器 BLK）</span>
              <button class="small" id="btnCommonToggleAll">折叠/展开全部</button>
            </div>
          </div>
          <div id="commonPhysContainer"></div>
        </div>

        <!-- TAB 3: Full aces.vromfs.bin BLK Inspector & Editor (4-Domain Grouped Sections) -->
        <div class="editor-body" id="tabAces" style="display:none">
          <div class="blk-toolbar">
            <div class="blk-row">
              <span style="color:var(--muted);font-size:12px">目标 BLK:</span>
              <select id="acesFileSelect" style="min-width:250px;max-width:400px" class="mono"></select>
              <input id="acesManualPath" type="text" class="mono" placeholder="自定义路径，如 gamedata/units/tankmodels/jp_type_10.blk">
              <button class="small" id="btnLoadAcesPath">读取 BLK</button>
              <span class="badge info" id="acesSourceBadge">-</span>
            </div>
            <div class="blk-row">
              <input id="acesSearchInput" type="text" placeholder="搜索中文含义 / 英文参数名 / 块路径（如 马力、齿比、装填、推力、马赫、horsePowers）...">
              <select id="acesBlockSelect" style="max-width:240px"><option value="">全部数据块</option></select>
              <label class="check-label"><input type="checkbox" id="acesOnlyModCheck"> <span id="t_acesOnlyMod">仅看已修改</span></label>
              <label class="check-label"><input type="checkbox" id="acesPinModCheck"> <span id="t_acesPinMod">已修改置顶</span></label>
              <button class="small" id="btnAcesToggleAll">折叠/展开全部</button>
            </div>
            <div class="blk-chips" id="acesSectionChips"></div>
          </div>

          <div id="acesSectionsContainer"></div>

          <div class="blk-pager">
            <span id="acesParamStats">请选择载具...</span>
            <div style="display:flex;gap:6px;align-items:center">
              <button class="small" id="acesPrevBtn">上一页</button>
              <span id="acesPageLabel">1 / 1</span>
              <button class="small" id="acesNextBtn">下一页</button>
            </div>
          </div>

          <details style="margin-top:10px" class="section">
            <summary style="cursor:pointer;color:var(--accent);font-weight:600">+ 手动添加自定义参数（原版 BLK 中不存在的新字段）</summary>
            <div class="blk-row" style="margin-top:8px">
              <input id="customAcesPath" type="text" class="mono" placeholder="块路径（可留空，如 VehiclePhys/engine）">
              <input id="customAcesName" type="text" class="mono" placeholder="参数名（如 horsePowers）">
              <select id="customAcesType" style="width:100px">
                <option value="real">real</option><option value="int">int</option>
                <option value="bool">bool</option><option value="string">string</option>
                <option value="point2">point2</option><option value="point3">point3</option>
              </select>
              <input id="customAcesVal" type="text" class="mono" placeholder="数值">
              <button class="small primary" id="btnAddCustomAces">添加</button>
            </div>
          </details>
        </div>

        <!-- TAB 3: Full char.vromfs.bin -> config/wpcost.blk (Grouped Sections) -->
        <div class="editor-body" id="tabWpcostRaw" style="display:none">
          <div class="blk-toolbar">
            <div class="blk-row">
              <input id="wpSearchInput" type="text" placeholder="搜索中文含义 / 参数名（如 训练费、维修、改装件、trainCost、repairCost）...">
              <select id="wpBlockSelect" style="max-width:240px"><option value="">全部数据块</option></select>
              <label class="check-label"><input type="checkbox" id="wpOnlyModCheck"> <span id="t_wpOnlyMod">仅看已修改</span></label>
              <label class="check-label"><input type="checkbox" id="wpPinModCheck"> <span id="t_wpPinMod">已修改置顶</span></label>
              <button class="small" id="btnWpToggleAll">折叠/展开全部</button>
              <span class="badge info" id="wpSourceBadge">-</span>
            </div>
            <div class="blk-chips" id="wpSectionChips"></div>
          </div>

          <div id="wpSectionsContainer"></div>

          <div class="blk-pager">
            <span id="wpParamStats">加载中...</span>
            <div style="display:flex;gap:6px;align-items:center">
              <button class="small" id="wpPrevBtn">上一页</button>
              <span id="wpPageLabel">1 / 1</span>
              <button class="small" id="wpNextBtn">下一页</button>
            </div>
          </div>
        </div>

        <div class="footer-bar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="dirty-pill" id="dirtyPill">● 有未保存修改</span>
            <span style="font-size:12px;color:var(--muted)" id="footerHint">保存后：服务端收益立即生效；客户端增量补丁已写入，通过启动器重启游戏后全部物理与经济参数自动生效。</span>
          </div>
          <div style="display:flex;gap:8px">
            <button class="danger" id="btnResetVehicle">还原当前载具</button>
            <button class="primary" id="btnSaveVehicle">保存并应用</button>
          </div>
        </div>
      </div>
    </section>
  </div>
</div>

<!-- Safe in-page confirmation modal -->
<div class="modal-backdrop" id="confirmModal">
  <div class="modal-card">
    <h3 id="confirmTitle">确认操作</h3>
    <p id="confirmMessage"></p>
    <div class="modal-actions">
      <button id="confirmCancel">取消</button>
      <button class="danger" id="confirmOk">确认执行</button>
    </div>
  </div>
</div>

<!-- Batch operations modal -->
<div class="modal-backdrop" id="batchModal">
  <div class="modal-card" style="width:520px">
    <h3 id="batchTitle">批量操作（作用于当前左侧筛选结果）</h3>
    <p id="batchDesc">当前筛选条件共匹配 0 辆载具。请选择要批量应用的操作：</p>
    <div style="font-size:11px;color:var(--accent);font-weight:600;margin-bottom:6px" id="batchEcoTitle">经济与分房 (wpcost)</div>
    <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px">
      <button class="small" id="btnBatchFreeRepair">全部设为 0 维修费（AB / RB / SB）</button>
      <button class="small" id="btnBatchCheapBuy">全部设为 1 银狮购车 / 0 研发点</button>
      <div style="display:flex;gap:6px;align-items:center">
        <span id="batchRewardLabel" style="font-size:12px;color:var(--muted);white-space:nowrap">收益倍率倍数:</span>
        <input id="batchRewardFactor" type="number" step="0.5" min="0.1" max="100" value="2" style="width:80px">
        <button class="small primary" id="btnBatchRewardMul" style="flex:1">批量应用银狮与研发倍率</button>
      </div>
    </div>
    <div style="font-size:11px;color:var(--accent);font-weight:600;margin-bottom:6px;padding-top:10px;border-top:1px dashed var(--border)" id="batchCombatTitle">实战性能批量倍率 (aces BLK)</div>
    <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px">
      <div style="display:flex;gap:6px;align-items:center">
        <span id="batchCombatLabel" style="font-size:12px;color:var(--muted);white-space:nowrap">性能倍率倍数:</span>
        <input id="batchCombatFactor" type="number" step="0.5" min="0.1" max="20" value="2" style="width:80px">
        <span id="batchCombatHint" style="font-size:11px;color:var(--muted)">均基于原版值计算，不会重复叠乘</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
        <button class="small" id="btnBatchTurretMul">炮塔/转塔转速 ×N</button>
        <button class="small" id="btnBatchFireRateMul">装填与射速 ×N</button>
        <button class="small" id="btnBatchBulletsMul">主副武器备弹量 ×N</button>
        <button class="small" id="btnBatchPowerMul">发动机马力/推力 ×N</button>
      </div>
      <button class="small danger" id="btnBatchResetFiltered" style="margin-top:4px">还原当前筛选范围内的全部已修改载具</button>
    </div>
    <div class="modal-actions">
      <button id="btnBatchClose">关闭</button>
    </div>
  </div>
</div>

<!-- Unsaved changes 3-action guard modal -->
<div class="modal-backdrop" id="unsavedModal">
  <div class="modal-card" style="width:450px">
    <h3 id="unsavedTitle">存在未保存的改动</h3>
    <p id="unsavedDesc">当前载具存在尚未保存的参数改动（含快速调校未应用的输入）。请选择下一步操作：</p>
    <div class="modal-actions">
      <button id="btnUnsavedCancel">取消</button>
      <button class="danger" id="btnUnsavedDiscard">放弃并切换</button>
      <button class="primary" id="btnUnsavedSave">保存并切换</button>
    </div>
  </div>
</div>

<!-- Export backup modal (CEF-safe: save to disk, copy JSON, or browser download) -->
<div class="modal-backdrop" id="exportModal">
  <div class="modal-card" style="width:540px">
    <h3 id="exportTitle">导出 / 备份配置</h3>
    <p id="exportDesc">游戏内置浏览器会拦截传统网页下载；可直接保存到模组目录 backups/ 或复制 JSON 文本：</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
      <button class="small primary" id="btnExportSaveDisk">保存到本地文件 (backups/)</button>
      <button class="small" id="btnExportCopyJson">复制 JSON 文本</button>
      <button class="small" id="btnExportDownload">浏览器下载 (.json)</button>
    </div>
    <div id="exportSavedPath" class="mono" style="font-size:11px;color:var(--ok);margin-bottom:8px;word-break:break-all;display:none"></div>
    <textarea id="exportJsonArea" class="mono" readonly style="width:100%;height:200px;background:#0e141c;color:var(--text);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;resize:vertical"></textarea>
    <div class="modal-actions" style="margin-top:10px">
      <button id="btnExportClose">关闭</button>
    </div>
  </div>
</div>

<!-- Import backup modal (supports both file upload and direct JSON paste in CEF) -->
<div class="modal-backdrop" id="importModal">
  <div class="modal-card" style="width:540px">
    <h3 id="importTitle">导入配置</h3>
    <p id="importDesc">可选择本地备份 .json 文件，或直接把备份的 JSON 内容粘贴到下方输入框：</p>
    <div style="display:flex;gap:8px;margin-bottom:10px">
      <button class="small" id="btnImportPickFile">选择 .json 文件</button>
      <button class="small primary" id="btnImportApplyText">从下方 JSON 文本导入</button>
    </div>
    <textarea id="importJsonArea" class="mono" placeholder='在此粘贴导出的 JSON 备份内容，例如 { "vehicles": { ... } }' style="width:100%;height:180px;background:#0e141c;color:var(--text);border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;resize:vertical"></textarea>
    <div class="modal-actions" style="margin-top:10px">
      <button id="btnImportClose">关闭</button>
    </div>
  </div>
</div>

<!-- Universal Weapon / Missile / Bomb / Cannon Replacement Picker Modal -->
<div class="modal-backdrop" id="weaponPickerModal">
  <div class="modal-card" style="width:640px;max-height:85vh;display:flex;flex-direction:column">
    <h3 id="wpkTitle">跨车武器 / 导弹替换选择器</h3>
    <p id="wpkCurrent" class="mono" style="margin-bottom:8px;font-size:11px;word-break:break-all"></p>
    <div style="display:flex;gap:8px;margin-bottom:8px;align-items:center;flex-wrap:wrap">
      <input id="wpkSearch" type="text" placeholder="搜索全游任意武器中英文名或路径（如 霹雳-12、阿姆拉姆、aim_120、rvv_sd、FAB-5000、125mm）..." style="flex:1;min-width:220px">
      <label class="check-label" style="white-space:nowrap" title="勾选后将本文件内所有使用相同原武器的挂架/槽位一并替换"><input type="checkbox" id="wpkReplaceAllSame" checked> 同步替换同款 (<span id="wpkSameCount">1</span>)</label>
      <label class="check-label" style="white-space:nowrap" title="勾选后替换完成立即跳转到该武器的 BLK 参数页进行微调"><input type="checkbox" id="wpkJumpEdit"> 替换后立即编辑</label>
    </div>
    <div class="blk-chips" id="wpkCategoryChips" style="margin-bottom:8px"></div>
    <div id="wpkStats" style="font-size:11px;color:var(--muted);margin-bottom:6px">加载全游武器库中...</div>
    <div id="wpkList" style="flex:1;overflow:auto;max-height:46vh;border:1px solid var(--border);border-radius:6px;background:#0e141c"></div>
    <div class="modal-actions" style="margin-top:10px">
      <button id="btnWpkClose">取消</button>
    </div>
  </div>
</div>

<!-- Vehicle Modification Diff Summary Modal -->
<div class="modal-backdrop" id="diffModal">
  <div class="modal-card" style="width:720px;max-height:85vh;display:flex;flex-direction:column">
    <h3 id="diffTitle">本车全部改动清单</h3>
    <p id="diffSummaryText" style="margin-bottom:8px;font-size:12px"></p>
    <div id="diffList" style="flex:1;overflow:auto;max-height:58vh;border:1px solid var(--border);border-radius:6px;background:#0e141c;padding:8px"></div>
    <div class="modal-actions" style="margin-top:10px">
      <button id="btnDiffClose">关闭</button>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script src="/mods/jiabailisan.vehicle-editor/assets/i18n.js?v=${v}"></script>
<script src="/mods/jiabailisan.vehicle-editor/assets/tuning.js?v=${v}"></script>
<script src="/mods/jiabailisan.vehicle-editor/assets/app.js?v=${v}"></script>
</body>
</html>`;
}

export function renderPanelI18nJs(): string {
  const paramMetaJson = JSON.stringify(PARAM_META_EXACT);
  const sensorMetaJson = JSON.stringify(SENSOR_PARAM_META);
  const weaponMetaJson = JSON.stringify(WEAPON_PARAM_META);
  const contextMetaJson = JSON.stringify(CONTEXT_PARAM_META);
  const priorityJson = JSON.stringify(PRIORITY_PARAM_NAMES);
  const domainSectionsJson = JSON.stringify(DOMAIN_SECTION_RULES);
  const commonGroupsJson = JSON.stringify(COMMON_PARAM_GROUPS);
  const wpcostSectionsJson = JSON.stringify(WPCOST_SECTION_RULES);

  return `const PARAM_META_EXACT = ${paramMetaJson};
const SENSOR_PARAM_META = ${sensorMetaJson};
const WEAPON_PARAM_META = ${weaponMetaJson};
const CONTEXT_PARAM_META = ${contextMetaJson};
const PRIORITY_SET = new Set(${priorityJson}.map((s) => s.toLowerCase()));
const DOMAIN_SECTION_RULES = ${domainSectionsJson};
const COMMON_PARAM_GROUPS = ${commonGroupsJson};
const WPCOST_SECTION_RULES = ${wpcostSectionsJson};
`;
}

export function renderPanelTuningJs(): string {
  return TUNING_SCRIPT;
}

export function renderPanelAppJs(): string {
  return `const API_BASE = '/mods/jiabailisan.vehicle-editor/api';

const DOMAIN_LABELS = {
  ground: ['地面载具', 'Ground Vehicle'],
  aircraft: ['固定翼飞机', 'Fixed-Wing Aircraft'],
  helicopter: ['直升机', 'Helicopter'],
  naval: ['水面载具', 'Naval Vessel'],
  weapon: ['武器 / 弹药', 'Weapon / Ordnance'],
  sensor: ['雷达 / 传感器', 'Radar / Sensor'],
};

const PARAM_META_LOWER = Object.create(null);
for (const [k, v] of Object.entries(PARAM_META_EXACT)) {
  PARAM_META_LOWER[k.toLowerCase()] = v;
}
const SENSOR_META_LOWER = Object.create(null);
for (const [k, v] of Object.entries(SENSOR_PARAM_META)) {
  SENSOR_META_LOWER[k.toLowerCase()] = v;
}
const WEAPON_META_LOWER = Object.create(null);
for (const [k, v] of Object.entries(WEAPON_PARAM_META)) {
  WEAPON_META_LOWER[k.toLowerCase()] = v;
}

const DOMAIN_TOKEN_ZH = {
  sensor: { track: '跟踪', lock: '锁定', search: '搜索', launch: '发射', wing: '波束', turret: '天线', range: '探测距离' },
  weapon: { wing: '弹翼', track: '追踪', turret: '发射架' },
  aircraft: { turret: '转塔/云台', track: '追踪' },
  helicopter: { turret: '转塔/云台', track: '追踪' },
  naval: { track: '追踪' },
};

const TOKEN_ZH = {
  max: '最大', min: '最小', hor: '水平', ver: '垂直', fwd: '前进', rev: '倒车',
  left: '左', right: '右', up: '上', down: '下', front: '前', rear: '后', back: '后', side: '侧向',
  near: '近距', mid: '中距', far: '远距',
  arcade: '街机', historical: '历史', simulation: '全真',
  gunner: '炮手', commander: '车长', loader: '装填手', driver: '驾驶员', crew: '乘员',
  turret: '炮塔', gun: '火炮', cannon: '主炮', weapon: '武器', barrel: '炮管', breech: '炮闩',
  drive: '驱动机构', stabilizer: '稳定器', stab: '稳定器', recoil: '后坐',
  dm: '毁伤节点(DM)', dp: '毁伤部位(DP)', node: '模型节点', part: '部件',
  engine: '发动机', power: '功率', horsepower: '马力', horsepowers: '马力', rpm: '转速', torque: '扭矩',
  thrust: '推力', afterburner: '加力', fuel: '燃油', oil: '机油', water: '冷却水',
  gear: '齿轮/档位', ratio: '齿比', clutch: '离合器', brake: '制动', steer: '转向', steering: '转向',
  mass: '质量', empty: '空重', weight: '重量', inertia: '转动惯量', gravity: '重心',
  track: '履带', tracks: '履带', wheel: '车轮', suspension: '悬挂', spring: '弹簧', damp: '阻尼', damping: '阻尼', stiffness: '刚度', fric: '摩擦', friction: '摩擦',
  ammo: '弹药', shell: '炮弹', shells: '炮弹', bullet: '子弹', bullets: '备弹', reload: '装填', replenish: '补弹', replenishment: '补弹',
  autoload: '自动装弹', autoloader: '自动装弹机', salvo: '齐射', shot: '射击', freq: '频率',
  armor: '装甲', thickness: '厚度', hp: '生命值', shatter: '破片', ricochet: '跳弹', expl: '殉爆', explosion: '殉爆', explosive: '高爆',
  damage: '损伤', dmg: '损伤', fire: '起火', smoke: '烟雾', pressure: '超压', fatal: '致命',
  sight: '瞄具', optic: '光学观瞄', zoom: '倍率', fov: '视野角', night: '夜视', thermal: '热成像', vision: '视觉',
  radar: '雷达', laser: '激光', rangefinder: '测距仪', rwr: '雷达告警', ircm: '红外干扰', lws: '激光告警',
  wing: '机翼', flap: '襟翼', flaps: '襟翼', rudder: '舵面', aileron: '副翼', elevator: '升降舵', elevators: '升降舵',
  rotor: '旋翼', prop: '螺旋桨', propeller: '螺旋桨', airbrake: '减速板', mach: '马赫', gload: '过载',
  buoyancy: '浮力', torpedo: '鱼雷', pump: '抽水泵', breach: '破口',
  repair: '维修', reward: '奖励', train: '成员组训练', cost: '费用', price: '价格', exp: '研发点', rank: '等级',
  speed: '速度', vel: '速度', velocity: '速度', accel: '加速度', decel: '减速度',
  time: '时间', delay: '延迟', timeout: '超时', interval: '间隔',
  angle: '角度', yaw: '水平角', pitch: '俯仰角', roll: '滚转角', limit: '限位', limits: '限位',
  offset: '偏移', pos: '位置', position: '位置', dir: '方向', rot: '旋转', radius: '半径', dist: '距离', distance: '距离', range: '范围',
  width: '宽度', height: '高度', length: '长度', scale: '缩放', size: '尺寸',
  mul: '倍率', mult: '倍率', coef: '系数', factor: '系数', chance: '概率', prob: '概率', count: '数量', num: '数量',
  temp: '温度', temperature: '温度', force: '作用力',
  color: '颜色', sound: '音效', fx: '特效', effect: '特效', anim: '动画', cam: '视角', camera: '视角',
  preset: '预设', blk: '配置文件', trigger: '触发组', emitter: '发射点', flash: '炮口焰',
  row: '数据行', col: '数据列', table: '映射表',
  enable: '启用', allow: '允许', has: '具备', use: '使用', is: '是否', backup: '备用', manual: '手动', auto: '自动',
};

function tokenizeParamName(name) {
  return String(name || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .split(/[^A-Za-z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

const WPCOST_ONLY_KEYS = new Set([
  'value', 'rank', 'reqexp', 'costgold', 'opencostgold', 'minopencostgold',
  'expmul', 'rewardmularcade', 'rewardmulhistorical', 'rewardmulsimulation',
  'battletimeawardarcade', 'battletimeawardhistorical', 'battletimeawardsimulation',
  'repaircostarcade', 'repaircosthistorical', 'repaircostsimulation', 'freerepairs',
  'traincost', 'train2cost', 'train3cost_gold', 'train3cost_exp',
  'economicrank', 'economicrankarcade', 'economicrankhistorical', 'economicranksimulation',
  'economicranktankhistorical', 'economicranktanksimulation',
]);

const FSM_ACTION_ZH = {
  setenabled: ['启用开关', '控制是否开启该雷达或状态机模块（true 开启 / false 关闭）。'],
  setcueenabled: ['引导光标开关', '控制是否启用雷达/观瞄引导光标（true 开启 / false 关闭）。'],
  setcenterazimuth: ['扫描中心方位角 (°)', '设定该模式下雷达扫描扇区的水平中心偏转角度。'],
  setcenterelevation: ['扫描中心俯仰角 (°)', '设定该模式下雷达扫描扇区的垂直中心俯仰角度。'],
  setmodename: ['雷达模式显示名', '设定 HUD/座舱雷达界面中显示的工作模式名称键。'],
  setscanpatternset: ['扫描模式组', '切换该状态激活时使用的雷达扫描波束模式组。'],
  setscoperangeset: ['量程档位组', '切换该状态激活时雷达屏幕允许切换的量程集合。'],
  settransiver: ['发射机通道', '切换该模式下激活的雷达发射机配置。'],
  setsignal: ['信号波形模式', '切换该模式下使用的雷达信号/脉冲多普勒波形。'],
  setdistgatepos: ['距离波门位置', '设定雷达锁定/跟踪时的距离波门基准位置。'],
  setvelgatepos: ['速度波门位置', '设定多普勒速度波门的基准位置。'],
  settargetdesignationrange: ['目标指示距离范围', '设定该模式允许指示目标的距离区间。'],
  setuseweapon: ['绑定武器开关', '控制该雷达状态是否联动武器火控发射。'],
};

function humanizeParamKey(key) {
  return String(key || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function describeParamEn(p, domain) {
  const name = p.name || '';
  const pathStr = p.pathStr || '';
  const lower = name.toLowerCase();
  const segs = pathStr ? pathStr.split('/') : [];
  const parentRaw = (segs[segs.length - 1] || '').replace(/\[\d+\]$/, '');
  const dLabel = (DOMAIN_LABELS[domain] && DOMAIN_LABELS[domain][1]) || (domain === 'wpcost' ? 'Economy (wpcost)' : 'BLK Parameter');
  if (domain !== 'wpcost' && lower === 'value' && parentRaw) {
    const label = humanizeParamKey(parentRaw.replace(/^set/i, '') || parentRaw) + ' Value';
    const eff = p.type === 'bool'
      ? 'Boolean toggle for "' + parentRaw + '" (true = enable, false = disable).'
      : p.type === 'string'
        ? 'Target identifier or mode string for "' + parentRaw + '".'
        : 'Numeric target value applied by "' + parentRaw + '".';
    return { zh: label, effect: eff };
  }
  const label = humanizeParamKey(name);
  const ctx = parentRaw ? (' under ' + parentRaw) : '';
  const eff = p.type === 'bool'
    ? dLabel + ' boolean toggle' + ctx + ' (true = enabled, false = disabled).'
    : p.type === 'string'
      ? dLabel + ' string reference or identifier' + ctx + '.'
      : (p.type === 'point2' || p.type === 'point3' || p.type === 'point4')
        ? dLabel + ' vector/range parameter' + ctx + '.'
        : dLabel + ' numeric parameter' + ctx + '.';
  return { zh: label, effect: eff };
}

function describeParam(p, domain) {
  if (lang === 'en') return describeParamEn(p, domain);
  const name = p.name || '';
  const pathStr = p.pathStr || '';
  const pathLower = pathStr.toLowerCase();
  const lower = name.toLowerCase();
  const isWpcostDomain = domain === 'wpcost';

  // 0. Context-sensitive 'value' outside wpcost.blk (e.g. radar FSM setEnabled/value, setCenterAzimuth/value)
  if (!isWpcostDomain && lower === 'value') {
    const segs = pathStr ? pathStr.split('/') : [];
    const parentRaw = (segs[segs.length - 1] || '').replace(/\\[\\d+\\]$/, '');
    const parentLow = parentRaw.toLowerCase();
    if (FSM_ACTION_ZH[parentLow]) {
      return {
        zh: FSM_ACTION_ZH[parentLow][0] + ' (' + parentRaw + ')',
        effect: FSM_ACTION_ZH[parentLow][1],
      };
    }
    const stripped = parentRaw.replace(/^set/i, '');
    const pTokens = tokenizeParamName(stripped || parentRaw);
    const pZh = [];
    for (const tk of pTokens) {
      const z = TOKEN_ZH[tk];
      if (z && !pZh.includes(z)) pZh.push(z);
    }
    const targetName = pZh.length > 0 ? pZh.slice(0, 4).join('·') : (parentRaw || '当前项');
    if (p.type === 'bool') {
      return { zh: targetName + ' 开关设定值', effect: '针对「' + (parentRaw || '当前动作') + '」的布尔设定值：true 为启用/开启，false 为关闭。' };
    }
    if (p.type === 'string') {
      return { zh: targetName + ' 标识设定值', effect: '针对「' + (parentRaw || '当前动作') + '」指定的目标模式名、节点名或配置标识。' };
    }
    return { zh: targetName + ' 设定数值', effect: '针对「' + (parentRaw || '当前动作') + '」写入的目标数值。' };
  }

  // 0.5 Domain-specific overrides (prevent tank/aircraft/sensor/weapon cross-domain terminology leakage)
  if (domain === 'sensor') {
    if (SENSOR_PARAM_META[name]) return SENSOR_PARAM_META[name];
    if (SENSOR_META_LOWER[lower]) return SENSOR_META_LOWER[lower];
    if (lower === 'power') return { zh: '雷达发射机功率 (W)', effect: '调大可提升雷达最大探测距离与锁定距离，调小则缩短作用距离。' };
    if (lower === 'rangemax') return { zh: '雷达最大探测距离 (m)', effect: '调大可增加该雷达通道的最远探测与跟踪距离，调小则缩短。' };
    if (lower === 'rangemin') return { zh: '雷达最小盲区距离 (m)', effect: '调小可缩短雷达近距探测盲区，调大则扩大盲区。' };
    if (lower === 'rcs') return { zh: '参考目标雷达反射截面 (RCS, m²)', effect: '调小等效于提高对低可探测目标的探测距离，调大则降低。' };
    if (lower === 'period') return { zh: '雷达扫描周期 (s)', effect: '调小可加快雷达完成单帧扫描的速度，调大则减慢扫描速率。' };
    if (lower === 'width') return { zh: '波束/扇区水平宽度', effect: '调大可展宽波束或扫描扇区覆盖范围，调小则收窄。' };
    if (lower === 'barheight') return { zh: '单行扫描俯仰高度', effect: '调大可增加多行扫描时相邻扫描行的俯仰间隔。' };
    if (lower === 'barscount') return { zh: '垂直扫描行数 (Bars)', effect: '调大可增加单帧扫描覆盖的垂直行数，同时会增加单帧耗时。' };
    if (lower === 'detectlaunch') return { zh: '导弹发射告警判定开关', effect: '设为 true 启用对敌方导弹发射信号的告警识别，设为 false 关闭。' };
    if (lower === 'threatflag') return { zh: 'RWR 威胁告警类别标志', effect: '定义该雷达威胁组触发的告警级别与图标分类。' };
    const spM = /^scanPattern(\\d+)$/i.exec(name);
    if (spM) return { zh: '扫描模式槽位 ' + spM[1], effect: '指定该扫描模式集合中第 ' + spM[1] + ' 档引用的扫描波束模式名。' };
    const rgM = /^range(\\d+)$/i.exec(name);
    if (rgM) return { zh: '雷达屏幕量程档位 ' + rgM[1] + ' (m)', effect: '定义雷达显示器第 ' + rgM[1] + ' 档可切换的量程距离。' };
  }
  if (domain === 'aircraft' || domain === 'helicopter') {
    if (lower === 'speedyaw') return { zh: '转塔 / 光电云台水平角速度 (°/s)', effect: '调大可提高机载武器转塔或光电观瞄云台的水平旋转速度。' };
    if (lower === 'speedpitch') return { zh: '转塔 / 光电云台俯仰角速度 (°/s)', effect: '调大可提高机载武器转塔或光电观瞄云台的俯仰旋转速度。' };
    if (lower === 'yaw') return { zh: '转塔 / 云台水平活动范围 [左限, 右限] (°)', effect: '扩大区间可增加机载武器转塔或光电观瞄云台的水平覆盖角度。' };
    if (lower === 'pitch') return { zh: '转塔 / 云台俯仰活动范围 [下限, 上限] (°)', effect: '调小下限或调大上限可扩大机载武器转塔或光电观瞄云台的俯仰覆盖角度。' };
    if (lower === 'defaultyaw') return { zh: '默认水平指向角 (°)', effect: '调整机载武器转塔或光电云台的初始水平归位角度。' };
    if (lower === 'defaultpitch') return { zh: '默认俯仰指向角 (°)', effect: '调整机载武器转塔或光电云台的初始俯仰归位角度。' };
    if (lower === 'head') return { zh: '转塔 / 云台水平旋转模型节点', effect: '绑定 3D 模型中随水平旋转的转塔或云台节点名，修改不当会导致旋转动画异常。' };
    if (lower === 'parkindeadzone') return { zh: '进入活动死区自动归位', effect: '设为 true 时目标越过活动死区后自动停靠在边界处，设为 false 保持当前位置。' };
    if (lower === 'mainturret') return { zh: '核心武器转塔标志', effect: '标识该转塔是否为机载主武器或核心观瞄转塔。' };
    if (lower === 'turretno' || lower === 'turretidx' || lower === 'turretindex') {
      return { zh: '关联转塔 / 光电云台索引号', effect: '指定该瞄具、显示屏或干扰设备绑定的机载转塔编号。' };
    }
    if (lower === 'turret' || lower === 'turretnodename') {
      return { zh: '关联转塔 / 云台节点名', effect: '指定绑定的机载转塔或光电云台 3D 节点名称。' };
    }
    if (lower === 'firedamagepowerrel') {
      return { zh: '起火相对持续灼烧伤害', effect: '调小可降低着火期间对机体结构的持续掉血速率，调大则加快。' };
    }
  }
  if (domain === 'weapon') {
    if (WEAPON_PARAM_META[name]) return WEAPON_PARAM_META[name];
    if (WEAPON_META_LOWER[lower]) return WEAPON_META_LOWER[lower];
    if (lower === 'wingareamult') return { zh: '弹翼气动面积倍率', effect: '调大可增强导弹或尾翼稳定弹丸的气动升力与机动过载能力。' };
    if (lower === 'price' || lower === 'preset_cost') return { zh: '弹药 / 挂载预设费用', effect: '调整该弹药或挂载预设的补给基准费用，设为 0 则免费。' };
    const ttgM = /^timeToHitToGain(\\d+)$/i.exec(name);
    if (ttgM) return { zh: '剩余命中时间-增益节点 ' + ttgM[1], effect: '定义导弹自动驾驶仪随剩余飞行时间调节控制增益的第 ' + ttgM[1] + ' 组插值点。' };
  }

  // 1. Context-specific exact match
  for (const rule of CONTEXT_PARAM_META) {
    if (rule.name.toLowerCase() === lower && pathLower.includes(rule.pathIncludes)) {
      return { zh: rule.zh, effect: rule.effect };
    }
  }
  // 2. Global exact match (guard wpcost-only economy keys from leaking into aces.vromfs.bin!)
  if (isWpcostDomain || !WPCOST_ONLY_KEYS.has(lower)) {
    if (PARAM_META_EXACT[name]) return PARAM_META_EXACT[name];
    if (PARAM_META_LOWER[lower]) return PARAM_META_LOWER[lower];
  }

  // 2.5 Domain pattern-based human-grade descriptions
  const machM = /^(MachCrit|MachMax|MultMachMax|MultLineCoeff|MultLimit)([1-9])$/i.exec(name);
  if (machM) {
    const kind = machM[1].toLowerCase();
    const idx = machM[2];
    const axisMap = {
      '1': '阻力波阻曲线',
      '2': '升力斜率压缩曲线',
      '3': '最大升力衰减曲线',
      '4': '压力中心偏移曲线',
      '5': '失速迎角马赫修正',
      '6': '跨音速阻力峰值修正',
      '7': '高马赫气动阻尼修正',
    };
    const axisName = axisMap[idx] || ('马赫曲线 ' + idx);
    if (kind === 'machcrit') {
      return { zh: axisName + '·临界马赫数 (Mach)', effect: '跨音速压缩效应开始介入的马赫数节点；调大可延缓高速波阻激增或升力衰减。' };
    }
    if (kind === 'machmax') {
      return { zh: axisName + '·峰值马赫数 (Mach)', effect: '该项跨音速修正达到极值对应的马赫数节点。' };
    }
    if (kind === 'multmachmax') {
      return { zh: axisName + '·峰值倍率', effect: '达到峰值马赫数时的气动倍率；阻力项调小可提升超音速极速，升力项调大可改善高速盘旋。' };
    }
    if (kind === 'multlinecoeff') {
      return { zh: axisName + '·线性过渡斜率', effect: '临界马赫数到峰值马赫数之间的变化斜率系数。' };
    }
    return { zh: axisName + '·超音速极限倍率', effect: '超过峰值马赫数后的最终倍率下限/上限。' };
  }

  const fireTimeM = /^FireDamageAndRadiusByTime(\\d+)$/i.exec(name);
  if (fireTimeM) {
    return {
      zh: '油箱起火随时间演变节点 ' + fireTimeM[1] + ' [时间s, 伤害, 半径m]',
      effect: '定义油箱起火第 ' + fireTimeM[1] + ' 阶段的持续时间、灼烧伤害与波及半径；调小伤害和半径可大幅降低烧机致死率。',
    };
  }

  const fireHpM = /^FireProbMultByHp(\\d+)$/i.exec(name);
  if (fireHpM) {
    return {
      zh: '油箱血量-起火概率倍率节点 ' + fireHpM[1] + ' [剩余血量比, 倍率]',
      effect: '定义油箱剩余血量处于第 ' + fireHpM[1] + ' 档时的起火概率倍率；调小倍率可降低油箱起火几率。',
    };
  }

  const thrustDefM = /^(Ailerons|Elevator|Rudder|Vtol|Reverse|Flaps|Airbrake)ToThrust(Deflection)?$/i.exec(name);
  if (thrustDefM) {
    const srcMap = { ailerons: '副翼', elevator: '升降舵', rudder: '方向舵', vtol: '垂起矢量', reverse: '反推', flaps: '襟翼', airbrake: '减速板' };
    const srcZh = srcMap[thrustDefM[1].toLowerCase()] || thrustDefM[1];
    const isDef = Boolean(thrustDefM[2]);
    return {
      zh: srcZh + (isDef ? '→矢量喷口偏转角映射' : '→喷口推力分配映射'),
      effect: isDef
        ? '控制操纵 ' + srcZh + ' 时矢量喷口随之偏转的角度，调大可增强过失速机动响应。'
        : '控制操纵 ' + srcZh + ' 时对各喷口推力大小的分配比例。',
    };
  }

  const angAxisM = /^(Angles|AnglesMultiplier)(Roll|Pitch|Yaw)$/i.exec(name);
  if (angAxisM && pathLower.includes('aerodynamics')) {
    const axisZh = angAxisM[2].toLowerCase() === 'roll' ? '滚转' : (angAxisM[2].toLowerCase() === 'pitch' ? '俯仰' : '偏航');
    const isMult = angAxisM[1].toLowerCase().includes('multiplier');
    return {
      zh: isMult ? ('舵面' + axisZh + '力矩倍率') : ('舵面' + axisZh + '最大偏转角 (°)'),
      effect: isMult
        ? '调整该舵面在' + axisZh + '轴向上的气动力矩系数。'
        : '定义该舵面在' + axisZh + '轴向上的最大偏转角度，调大可增强对应轴向机动响应。',
    };
  }

  const compM = /^(RPM|ATA|Altitude|Power|AfterburnerBoostMul|AfterburnerPressureBoost|AltitudeConstRPM|PowerConstRPM|PowerConstRPMCurvature|Ceiling|PowerAtCeiling)(\\d+)$/i.exec(name);
  if (compM && pathLower.includes('compressor')) {
    const k = compM[1].toLowerCase();
    const st = compM[2];
    const descMap = {
      rpm: ['增压器第 ' + st + ' 级标定转速 (RPM)', '定义增压器该级工作时的基准发动机转速。'],
      ata: ['增压器第 ' + st + ' 级进气压力 (ATA)', '调大可提高增压进气压力与发动机出力。'],
      altitude: ['增压器第 ' + st + ' 级临界高度 (m)', '调大可提高该级增压器维持额定功率的最大海拔高度。'],
      power: ['增压器第 ' + st + ' 级额定功率 (hp)', '调大直接提升该高度段的发动机输出功率。'],
      afterburnerboostmul: ['增压器第 ' + st + ' 级加力/WEP 增压倍率', '调大可增强开启 WEP 时的额外功率增幅。'],
      afterburnerpressureboost: ['增压器第 ' + st + ' 级加力进气增压比', '调大可提高开启 WEP 时的进气压力与输出功率。'],
      altitudeconstrpm: ['增压器第 ' + st + ' 级恒转海拔 (m)', '定义保持恒定最大转速的参考海拔。'],
      powerconstrpm: ['增压器第 ' + st + ' 级恒转功率 (hp)', '定义在恒定转速海拔下的额定输出功率。'],
      powerconstrpmcurvature: ['增压器第 ' + st + ' 级功率曲线曲率', '控制低空至临界高度之间功率过渡曲线的弯曲程度。'],
      ceiling: ['增压器第 ' + st + ' 级高空衰减上限 (m)', '定义该级增压器高空功率曲线的最高参考海拔。'],
      poweratceiling: ['增压器第 ' + st + ' 级高空上限功率 (hp)', '调大可提高高空稀薄大气下的剩余输出功率。'],
    };
    const d = descMap[k];
    if (d) return { zh: d[0], effect: d[1] };
  }

  const propIdxM = /^(Propeller|Engine|EngineReductor|PropellerReductor|PropellerPitchSource|MidAxisPitch)(\\d+)$/i.exec(name);
  if (propIdxM && pathLower.includes('transmission')) {
    const k = propIdxM[1].toLowerCase();
    const idx = propIdxM[2];
    if (k === 'propeller') return { zh: '传动箱关联螺旋桨/旋翼编号 ' + idx, effect: '将该传动装置与第 ' + idx + ' 号螺旋桨/旋翼绑定，保持默认。' };
    if (k === 'engine') return { zh: '传动箱关联发动机编号 ' + idx, effect: '将该传动装置与第 ' + idx + ' 号发动机绑定，保持默认。' };
    if (k === 'enginereductor') return { zh: '发动机 ' + idx + ' 输入减速比', effect: '调整发动机输出轴接入传动箱的减速比例。' };
    if (k === 'propellerreductor') return { zh: '螺旋桨/旋翼 ' + idx + ' 输出减速比', effect: '调整传动箱驱动螺旋桨/旋翼的最终减速比。' };
    if (k === 'midaxispitch') return { zh: '旋翼/螺旋桨 ' + idx + ' 中立桨距基准', effect: '定义传动轴对应的基准中立桨距位置。' };
    return { zh: '螺旋桨/旋翼 ' + idx + ' 变距控制源', effect: '指定控制该桨盘变距/总距的输入信号来源。' };
  }

  const sensMultM = /^SensitivityMultiplier(\\d+)$/i.exec(name);
  if (sensMultM && pathLower.includes('aerodynamics')) {
    return {
      zh: '舵面灵敏度速度插值节点 ' + sensMultM[1],
      effect: '定义舵面操纵灵敏度随空速变化的第 ' + sensMultM[1] + ' 组插值点。',
    };
  }

  const devNumM = /^(pedals|compass|oil_pressure|fuel_pressure|water_temperature|oil_temperature|fuel|weapon|rpm|bank)(\\d+)$/i.exec(name);
  if (devNumM && pathLower.includes('cockpit/devices')) {
    const map = {
      pedals: '座舱方向舵脚蹬', compass: '座舱磁罗盘', oil_pressure: '座舱机油压力表',
      fuel_pressure: '座舱燃油压力表', water_temperature: '座舱水温表', oil_temperature: '座舱油温表',
      fuel: '座舱燃油表', weapon: '座舱武器状态指示', rpm: '座舱转速表', bank: '座舱侧滑仪',
    };
    return {
      zh: (map[devNumM[1].toLowerCase()] || devNumM[1]) + ' ' + devNumM[2] + ' 量程',
      effect: '定义座舱仪表盘该指示表或操纵机构的显示/运动范围，纯座舱视觉参数。',
    };
  }

  const clCmM = /^ClToCmByMach(\\d+)$/i.exec(name);
  if (clCmM && pathLower.includes('aerodynamics')) {
    return {
      zh: '升力→俯仰力矩马赫修正节点 ' + clCmM[1],
      effect: '定义高速跨音速下气动焦点移动产生低头/抬头力矩的第 ' + clCmM[1] + ' 个马赫节点。',
    };
  }

  const hitPowM = /^HitPower(\\d+)m$/i.exec(name);
  if (hitPowM) {
    return {
      zh: '距离 ' + hitPowM[1] + ' 米处动能毁伤威力 [倍率, 距离m]',
      effect: '定义弹丸飞行至 ' + hitPowM[1] + ' 米处的剩余毁伤威力倍率；调大第 1 项可提高远距伤害。',
    };
  }

  const armPowM = /^ArmorPower(\\d+)m$/i.exec(name);
  if (armPowM) {
    return {
      zh: '距离 ' + armPowM[1] + ' 米处垂直穿深 [穿深mm, 距离m]',
      effect: '定义弹丸在 ' + armPowM[1] + ' 米处的垂直穿甲厚度（mm）；调大第 1 项可直接增加穿深。',
    };
  }

  if (pathLower.includes('wingvapors')) {
    return {
      zh: '翼面/翼尖拉烟水汽参数 (' + name + ')',
      effect: '控制高机动大迎角时机翼表面与翼尖冷凝水汽拉烟的触发迎角、速度、浓度与形态，纯视觉特效参数。',
    };
  }

  if (pathLower.includes('volumetricafterburner')) {
    return {
      zh: '体积加力火焰渲染参数 (' + name + ')',
      effect: '控制喷气发动机加力燃烧室体积火焰的闪烁频率、过渡曲线与贴图偏移，纯视觉特效参数。',
    };
  }

  const bladeM = /^(BladePitch|BladeWidth)(\\d+)$/i.exec(name);
  if (bladeM && pathLower.includes('propeller')) {
    const isPitch = bladeM[1].toLowerCase() === 'bladepitch';
    return {
      zh: (isPitch ? '桨叶截面扭转角节点 ' : '桨叶截面弦长节点 ') + bladeM[2],
      effect: isPitch ? '定义桨叶沿径向第 ' + bladeM[2] + ' 段的气动安装扭转角。' : '定义桨叶沿径向第 ' + bladeM[2] + ' 段的宽度，调大可增加拉力/升力。',
    };
  }

  if (/^Bip01/i.test(name) && pathLower.includes('attach')) {
    return {
      zh: '乘员骨骼挂点 (' + name + ')',
      effect: '将乘员模型骨骼绑定到座舱/炮位对应挂点，纯外观参数。',
    };
  }

  if (/^damagePartsTo.+Blk$/i.test(name)) {
    return {
      zh: '毁伤部件映射配置文件 (' + name + ')',
      effect: '将内构毁伤节点映射到气动、HUD、碰撞体、武器或特效系统的配置文件路径，保持默认。',
    };
  }

  const availCtrlM = /^(has|dv)(Aileron|Elevator|Rudder|Flaps|Gear)(Trim)?(Ground)?(Control)?$/i.exec(name);
  if (availCtrlM && pathLower.includes('availablecontrols')) {
    const surfMap = { aileron: '副翼', elevator: '升降舵', rudder: '方向舵', flaps: '襟翼', gear: '起落架' };
    const surfZh = surfMap[availCtrlM[2].toLowerCase()] || availCtrlM[2];
    const isDv = availCtrlM[1].toLowerCase() === 'dv';
    const isTrim = Boolean(availCtrlM[3]);
    const isGnd = Boolean(availCtrlM[4]);
    if (isDv) {
      return { zh: surfZh + '配平调节速率', effect: '控制手动配平 ' + surfZh + ' 时的调节步进速度。' };
    }
    if (isTrim) {
      return {
        zh: '具备' + surfZh + (isGnd ? '地面预设配平' : '空中手动配平'),
        effect: isGnd ? '允许在试飞/地面预先设定 ' + surfZh + ' 固定配平角。' : '设为 true 可在全真/手动模式中实时配平 ' + surfZh + '。',
      };
    }
    return { zh: '具备' + surfZh + '操控能力', effect: '标记该飞机是否允许玩家操控 ' + surfZh + '。' };
  }

  const rpmAutoM = /^(RPMAmplitude|ThrottleRPMAuto)(\\d+)$/i.exec(name);
  if (rpmAutoM) {
    const isAmp = rpmAutoM[1].toLowerCase() === 'rpmamplitude';
    return {
      zh: (isAmp ? '引擎转速抖动区间 ' : '油门-转速自动映射节点 ') + rpmAutoM[2],
      effect: isAmp ? '定义发动机工作时的转速允许波动范围。' : '定义油门开度与发动机目标转速的对应曲线节点。',
    };
  }

  if (/^cls_/i.test(name) && pathLower.includes('collisionprops')) {
    return {
      zh: '碰撞体几何形态 (' + name + ')',
      effect: '定义该部件物理碰撞检测盒的几何类型（如 convex_hull 凸包），修改会影响碰撞判定轮廓。',
    };
  }

  if (pathLower.includes('damageeffects') && /_dm$/i.test(name)) {
    let partZh = name;
    if (/^spar\\d*_l_dm$/i.test(name)) partZh = '左翼主梁';
    else if (/^spar\\d*_r_dm$/i.test(name)) partZh = '右翼主梁';
    else if (/^wing\\d*_l_dm$/i.test(name)) partZh = '左翼段';
    else if (/^wing\\d*_r_dm$/i.test(name)) partZh = '右翼段';
    else if (/^tail_dm$/i.test(name)) partZh = '机尾结构';
    else if (/^fuse\\d*_dm$/i.test(name)) partZh = '机身段';
    else if (/^engine\\d*_dm$/i.test(name)) partZh = '发动机';
    else if (/^tank\\d*_dm$/i.test(name)) partZh = '油箱';
    return {
      zh: '伤害传导系数 -> ' + partZh + ' (' + name + ')',
      effect: '当前部位受击时向 ' + partZh + ' 传导伤害的比例（0–1）；调小或设为 0 可防止连锁断翼/断尾/损机。',
    };
  }

  if (pathLower.includes('selfsealingtanks') && /^tank\\d+_dm$/i.test(name)) {
    return {
      zh: '自封油箱防护开关 (' + name + ')',
      effect: '设为 true 为该油箱启用自封内衬，降低中弹后的漏油与起火概率；设为 false 则关闭。',
    };
  }

  if ((pathLower.includes('mass/parts') || pathLower.includes('partswithsurface')) && /_dm$/i.test(name)) {
    return {
      zh: '局部结构质量分布 (' + name + ') (kg)',
      effect: '精细质量模型中该部件所占局部质量，影响飞机重心位置与三轴转动惯量。',
    };
  }

  const tankPropM = /^tank(\\d+)_(capacity|system|priority|external)$/i.exec(name);
  if (tankPropM) {
    const idx = tankPropM[1];
    const k = tankPropM[2].toLowerCase();
    if (k === 'capacity') return { zh: idx + ' 号油箱燃油容量 (kg)', effect: '调整该独立油箱最多可装载的燃油质量。' };
    if (k === 'system') return { zh: idx + ' 号油箱所属供油系统编号', effect: '指定该油箱归属哪一套供油管路（对应发动机 FuelSystemNum）。' };
    if (k === 'external') return { zh: idx + ' 号油箱为外挂副油箱标志', effect: '标记该油箱是否属于可抛弃的外挂副油箱。' };
    return { zh: idx + ' 号油箱消耗优先级', effect: '决定飞行耗油时优先抽干哪个油箱（影响飞行中重心移动）。' };
  }

  const fuelAccM = /^(FuelAccumulatorCapacity|FuelAccumulatorFlowRate|MinimalLoadFactor|FuelEngineFlowRate)(\\d+)$/i.exec(name);
  if (fuelAccM) {
    const k = fuelAccM[1].toLowerCase();
    const idx = fuelAccM[2];
    if (k === 'fuelaccumulatorcapacity') return { zh: '燃油稳压蓄油器 ' + idx + ' 容量 (kg)', effect: '调大可增加负过载机动时维持发动机持续供油的缓冲油量。' };
    if (k === 'fuelaccumulatorflowrate') return { zh: '燃油稳压蓄油器 ' + idx + ' 供油速率', effect: '控制稳压蓄油器的最大供油流量。' };
    if (k === 'minimalloadfactor') return { zh: '供油系统 ' + idx + ' 负 G 断油阈值 (G)', effect: '低于此负过载时主油箱停止供油；调小可放宽负过载断油限制。' };
    return { zh: '引擎供油管路 ' + idx + ' 最大流量', effect: '限制该燃油系统向发动机供油的最大速率。' };
  }

  if (/^_?emtr_break_.+_(from|to)$/i.test(name) && pathLower.includes('cutting')) {
    return {
      zh: '结构断离切割线端点 (' + name + ')',
      effect: '定义机翼/平尾/垂尾被打断时 3D 模型分离切割线的空间坐标，纯视觉毁伤参数。',
    };
  }

  const wheelNodeM = /^wheel_([lrc])_(\\d+)$/i.exec(name);
  if (wheelNodeM && pathLower.includes('suspension')) {
    const side = wheelNodeM[1].toLowerCase() === 'l' ? '左侧' : (wheelNodeM[1].toLowerCase() === 'r' ? '右侧' : '中置');
    const isSteer = pathLower.includes('steering');
    return {
      zh: side + '第 ' + wheelNodeM[2] + ' 号车轮' + (isSteer ? '转向角倍率' : '半径 (m)'),
      effect: isSteer
        ? '控制该车轮随方向盘转向的角度比例（正负区分前轮/后轮随动转向）。'
        : '定义该负重轮/轮胎的物理碰撞半径，需与 3D 模型匹配。',
    };
  }

  const lightIdxM = /^(lightPos|lightColor|lightRadius)(\\d+)$/i.exec(name);
  if (lightIdxM && pathLower.includes('cockpit')) {
    const k = lightIdxM[1].toLowerCase();
    const idx = lightIdxM[2];
    if (k === 'lightpos') return { zh: '座舱仪表背光灯 ' + idx + ' 坐标', effect: '定义该座舱照明光源的三维位置，纯视觉参数。' };
    if (k === 'lightcolor') return { zh: '座舱仪表背光灯 ' + idx + ' 颜色 (R, G, B)', effect: '调整该座舱夜航背光灯颜色。' };
    return { zh: '座舱仪表背光灯 ' + idx + ' 照射半径 (m)', effect: '调整该座舱灯光的照明覆盖范围。' };
  }

  const thrGridM = /^(ThrustMaxCoeff|ThrAftMaxCoeff|TorqueMaxCoeff)_(\\d+)_(\\d+)$/i.exec(name);
  if (thrGridM) {
    const kind = thrGridM[1].toLowerCase();
    const label = kind === 'thraftmaxcoeff' ? '加力推力网格倍率' : (kind === 'torquemaxcoeff' ? '输出扭矩网格倍率' : '军推力网格倍率');
    return {
      zh: label + ' [高度档 ' + thrGridM[2] + ', 速度档 ' + thrGridM[3] + ']',
      effect: '对应海拔与空速节点下的发动机出力修正倍率；调大可增强该高度与速度区间的推力/加速表现。',
    };
  }

  const altVelM = /^(Altitude|Velocity)_(\\d+)$/i.exec(name);
  if (altVelM && (pathLower.includes('thrustmax') || pathLower.includes('engine'))) {
    const isAlt = altVelM[1].toLowerCase() === 'altitude';
    return {
      zh: (isAlt ? '推力曲线海拔节点 ' : '推力曲线速度节点 ') + altVelM[2] + (isAlt ? ' (m)' : ' (km/h)'),
      effect: isAlt
        ? '定义发动机推力网格第 ' + altVelM[2] + ' 档对应的海拔高度；调高最高档海拔可增强高空推力保持。'
        : '定义发动机推力网格第 ' + altVelM[2] + ' 档对应的飞行空速。',
    };
  }

  const limM = /^lim(\\d+)$/i.exec(name);
  if (limM && pathLower.includes('limitstable')) {
    return {
      zh: '分段俯仰限位区间 ' + limM[1],
      effect: '限制武器在特定水平方位区间内的俯仰角边界，扩大区间可放宽结构遮挡限位。',
    };
  }

  const aoaAddM = /^AoaShiftAdd(\\d+)$/i.exec(name);
  if (aoaAddM) return { zh: '机翼迎角偏移修正节点 ' + aoaAddM[1], effect: '定义气动翼面第 ' + aoaAddM[1] + ' 档迎角偏移插值点。' };

  const airFlowM = /^AirFlow(\\d+)$/i.exec(name);
  if (airFlowM) return { zh: '桨盘下洗气流修正节点 ' + airFlowM[1], effect: '定义螺旋桨或旋翼第 ' + airFlowM[1] + ' 档诱导气流插值点。' };

  const angMultIdxM = /^AnglesMultiplier(Roll|Pitch|Yaw)(\\d+)$/i.exec(name);
  if (angMultIdxM) {
    const axZh = angMultIdxM[1].toLowerCase() === 'roll' ? '滚转' : (angMultIdxM[1].toLowerCase() === 'pitch' ? '俯仰' : '偏航');
    return { zh: '舵面' + axZh + '力矩倍率节点 ' + angMultIdxM[2], effect: '定义该舵面在' + axZh + '轴向的第 ' + angMultIdxM[2] + ' 组气动力矩倍率插值点。' };
  }

  const flapRipM = /^FlapsDestructionIndSpeedP(\\d+)$/i.exec(name);
  if (flapRipM) return { zh: '襟翼解体表速节点 P' + flapRipM[1], effect: '定义襟翼展开度与对应解体表速 [展开度, km/h]，调大第 2 项可提高襟翼耐速。' };

  const propEngM = /^(prop|engine|Propeller|Table)(\\d+)$/i.exec(name);
  if (propEngM) {
    const pk = propEngM[1].toLowerCase();
    if (pk === 'table') return { zh: '配平曲线数据表节点 ' + propEngM[2], effect: '定义飞控配平插值表第 ' + propEngM[2] + ' 组坐标点。' };
    if (pk === 'engine') return { zh: '关联发动机编号 ' + propEngM[2], effect: '指定该推进组绑定的发动机索引编号。' };
    return { zh: '关联螺旋桨/旋翼编号 ' + propEngM[2], effect: '指定该推进组绑定的螺旋桨或旋翼索引编号。' };
  }

  if (/^hatch_\\d+$/i.test(name) && pathLower.includes('dmgangles')) {
    return { zh: '舱盖受损开启角度区间 (' + name + ')', effect: '控制载具损毁或起火时舱盖弹开的视觉旋转角度区间，纯视觉参数。' };
  }

  if (lower === 'speed' && (pathLower.includes('wreckages') || pathLower.includes('unitfx'))) {
    return { zh: '爆炸残骸初速区间 (m/s)', effect: '控制受损或殉爆时飞散残骸的最小与最大弹出初速度，纯视觉参数。' };
  }

  if (lower === 'time' && pathLower.includes('display')) {
    return { zh: 'MFD 显示当前时间开关', effect: '设为 true 时在座舱多功能显示屏上绘制时间读数，纯视觉参数。' };
  }

  // 3. Smart token-based Chinese meaning (domain-aware!)
  const tokens = tokenizeParamName(name);
  const domTok = DOMAIN_TOKEN_ZH[domain] || {};
  const translated = [];
  for (const tk of tokens) {
    const zh = domTok[tk] || TOKEN_ZH[tk];
    if (zh && !translated.includes(zh)) translated.push(zh);
  }
  let zhLabel = translated.slice(0, 4).join('·');
  if (!zhLabel) {
    // Derive from parent block context instead of generic "引擎参数"
    if (pathLower.includes('turret')) zhLabel = (domain === 'aircraft' || domain === 'helicopter') ? '转塔/云台附属参数' : '炮塔附属参数';
    else if (pathLower.includes('weapon')) zhLabel = '武器附属参数';
    else if (pathLower.includes('ammo')) zhLabel = '弹药架附属参数';
    else if (pathLower.includes('damage')) zhLabel = '毁伤模型参数';
    else if (pathLower.includes('engine')) zhLabel = '发动机附属参数';
    else if (pathLower.includes('mechanics')) zhLabel = '传动系统参数';
    else if (pathLower.includes('sight') || pathLower.includes('night') || pathLower.includes('cockpit')) zhLabel = '观瞄与座舱参数';
    else if (pathLower.includes('aero') || pathLower.includes('wing')) zhLabel = '气动附属参数';
    else if (pathLower.includes('modifications')) zhLabel = '改装件属性';
    else zhLabel = '载具配置项';
  }

  // 4. Smart effect description by naming semantics + BLK type
  let effect = '';
  const endsWithNode = lower.endsWith('dm') || lower.endsWith('dp') || lower.endsWith('node') || lower.includes('emitter') || lower.includes('flash');
  if (p.type === 'string' && endsWithNode) {
    effect = '绑定 3D 模型或内构毁伤节点名，通常保持默认，改错可能导致模块判定或动画失效。';
  } else if (p.type === 'string' && (lower.includes('preset') || lower.includes('blk') || lower.includes('class') || lower.includes('trigger'))) {
    effect = '引用游戏内置预设、路径或类型标识，修改需填写有效内置名称。';
  } else if (p.type === 'bool') {
    effect = '布尔开关：设为 true 开启该行为/特性，设为 false 关闭。';
  } else if (lower.includes('delay') || lower.includes('time') || lower.includes('reload') || lower.includes('replenish')) {
    effect = '时间类参数：数值越小耗时越短、响应越快；数值越大等待越长。';
  } else if (lower.includes('cost') || lower.includes('price') || lower.includes('repair')) {
    effect = '费用类参数：调小可降低对应银狮/金鹰消耗，设为 0 则免费。';
  } else if (lower.includes('mul') || lower.includes('mult') || lower.includes('coef') || lower.includes('factor') || lower.includes('scale')) {
    effect = '倍率/系数类参数：调大按比例放大对应效果，调小减弱效果。';
  } else if (lower.includes('speed') || lower.includes('vel') || lower.includes('accel') || lower.includes('power') || lower.includes('thrust') || lower.includes('rpm')) {
    effect = '性能类参数：调大通常提升速度、出力或响应速率；调小则降低。';
  } else if (lower.includes('armor') || lower.includes('hp') || lower.includes('thickness')) {
    effect = '防护/耐久类参数：调大增强该部位抗打击能力，调小则更脆弱。';
  } else if (lower.includes('chance') || lower.includes('prob')) {
    effect = '概率类参数：调大提高触发几率，设为 0 可禁止触发。';
  } else if (lower.includes('angle') || lower.includes('yaw') || lower.includes('pitch') || lower.includes('fov') || lower.includes('limit')) {
    effect = '角度/限位类参数：调整运动范围、射界限位或视野角度。';
  } else if (p.repeated) {
    effect = '多值列表参数：按逗号分隔修改全部条目，保存时将按顺序重写该列表。';
  } else if (p.type && (p.type.startsWith('point') || p.type.startsWith('ipoint'))) {
    effect = '多维向量/区间参数：逗号分隔各轴坐标或区间端点数值。';
  } else if (p.type === 'string') {
    effect = '文本配置项：指定资源路径、标识名或规则名。';
  } else {
    effect = '数值参数：调整该项在对应模块中的物理或逻辑权重，改后重启生效。';
  }

  return { zh: zhLabel, effect };
}

function detectVehicleDomain(unitClass, blkPath) {
  const cls = String(unitClass || '').toLowerCase();
  const bp = String(blkPath || '').toLowerCase();
  if (bp.includes('/weapons/') || bp.startsWith('gamedata/weapons/')) return 'weapon';
  if (bp.includes('/sensors/') || bp.startsWith('gamedata/sensors/')) return 'sensor';
  if (cls.includes('helicopter') || cls.includes('heli')) return 'helicopter';
  // Check ground BEFORE naval so exp_tank_destroyer never matches naval destroyer!
  if (cls.includes('tank') || cls.includes('spaa') || cls.includes('wheeled') || cls.includes('ground') || cls.includes('human') || bp.includes('/tankmodels/')) {
    return 'ground';
  }
  if (cls.includes('ship') || cls.includes('boat') || cls.includes('destroyer') || cls.includes('cruiser')
      || cls.includes('battleship') || cls.includes('frigate') || cls.includes('submarine')
      || cls.includes('naval') || cls.includes('barge') || bp.includes('/ships/')) {
    return 'naval';
  }
  return 'aircraft';
}

function buildBlockSummaryMap(allParams) {
  const byPath = new Map();
  for (const p of allParams || []) {
    const ps = p.pathStr || '';
    if (!byPath.has(ps)) byPath.set(ps, new Map());
    byPath.get(ps).set((p.name || '').toLowerCase(), p.value);
  }
  const fmtList = (v) => {
    if (Array.isArray(v)) {
      if (v.length <= 2) return v.join(', ');
      return v.slice(0, 2).join(', ') + ' 等' + v.length + '项';
    }
    return String(v);
  };
  const fmtRange = (v, unit) => {
    if (Array.isArray(v) && v.length >= 2) {
      const a = Math.round(Number(v[0]) * 100) / 100;
      const b = Math.round(Number(v[1]) * 100) / 100;
      return a + (unit || '') + '~' + b + (unit || '');
    }
    return '';
  };
  const shortBlk = (s) => {
    const str = String(s || '').replace(/\\\\/g, '/');
    const base = str.split('/').pop() || str;
    return base.replace(/\\.blk$/i, '');
  };
  const summaryMap = new Map();
  for (const [ps, fields] of byPath.entries()) {
    if (!ps) continue;
    const parts = ps.split('/');
    const lastSeg = parts[parts.length - 1] || '';
    const idxM = /^(.+)\\[(\\d+)\\]$/.exec(lastSeg);
    const segName = (idxM ? idxM[1] : lastSeg).toLowerCase();
    const segNum = idxM ? (Number(idxM[2]) + 1) : null;
    const psLow = ps.toLowerCase();
    const hints = [];

    // 1. Shatter segment angles (e.g. segment[0] -> 破片扇区 #1（角度 0°~10°）)
    if (segName === 'segment' && psLow.includes('shatter')) {
      const ang = fmtRange(fields.get('angles'), '°');
      const cp = fields.get('countportion');
      const details = [];
      if (ang) details.push('角度 ' + ang);
      if (cp !== undefined) details.push('占比 ' + (Math.round(Number(cp) * 100) / 100));
      hints.push('破片扇区' + (segNum ? ' #' + segNum : '') + (details.length ? '（' + details.join(' · ') + '）' : ''));
    }
    // 2. DamageEffects part / onHit / onKill
    else if (psLow.startsWith('damageeffects/')) {
      const parentPath = parts.slice(0, 2).join('/');
      const parentFields = byPath.get(parentPath);
      const dmNames = parentFields ? parentFields.get('name') : fields.get('name');
      if (segName === 'part') {
        hints.push('毁伤部位' + (segNum ? ' #' + segNum : '') + (dmNames ? '（' + fmtList(dmNames) + '）' : ''));
      } else if (segName === 'onhit' || segName === 'onkill' || segName === 'action') {
        const dType = fields.get('damagetype');
        const dmg = fields.get('damage');
        const sub = [];
        if (dmNames) sub.push(fmtList(dmNames));
        if (dType) sub.push(String(dType));
        if (dmg !== undefined) sub.push('伤害≥' + (Math.round(Number(dmg) * 10) / 10));
        const kindZh = segName === 'onkill' ? '击毁分支' : (segName === 'action' ? '毁伤动作' : '命中分支');
        hints.push(kindZh + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
      }
    }
    // 3. commonWeapons / WeaponSlots
    else if (segName === 'weapon' && (psLow.includes('commonweapons') || psLow.includes('weaponslots'))) {
      const trig = fields.get('triggergroup') || fields.get('trigger');
      const blk = fields.get('blk');
      const sub = [];
      if (trig) sub.push(String(trig));
      if (blk) sub.push(shortBlk(blk));
      hints.push('武器' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    } else if (segName === 'weaponpreset') {
      const nm = fields.get('name') || fields.get('icontype');
      hints.push('挂载预设' + (segNum ? ' #' + segNum : '') + (nm ? '（' + String(nm) + '）' : ''));
    } else if (segName === 'weaponslot') {
      const ord = fields.get('order') ?? fields.get('index');
      hints.push('挂架槽位' + (segNum ? ' #' + segNum : '') + (ord !== undefined ? '（序 ' + ord + '）' : ''));
    }
    // 4. Bullet / Shell top block
    else if (segName === 'bullet') {
      const bt = fields.get('bullettype');
      const cal = fields.get('caliber');
      const spd = fields.get('speed');
      const sub = [];
      if (bt) sub.push(String(bt));
      if (cal !== undefined) sub.push(Math.round(Number(cal) * 1000) + 'mm');
      if (spd !== undefined) sub.push(Math.round(Number(spd)) + 'm/s');
      hints.push('弹丸主体' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    }
    // 5. targetPriority
    else if (segName === 'targetpriority') {
      const prio = fields.get('priority');
      const dist = fmtRange(fields.get('distrange'), 'm');
      const sub = [];
      if (prio !== undefined) sub.push('权重 ' + prio);
      if (dist) sub.push(dist);
      hints.push('AI 目标优先级' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    }
    // 6. shipCover / avionics / ammoStowages / Temperature Mode / generic [N]
    else if (psLow.includes('shipcover') && (segName === 'cover' || segName === 'part')) {
      const pno = fields.get('partno') || fields.get('part');
      hints.push((segName === 'cover' ? '水密隔舱' : '舱内设备') + (segNum ? ' #' + segNum : '') + (pno ? '（' + fmtList(pno) + '）' : ''));
    } else if (segName === 'avionics') {
      const av = fields.get('avionics');
      hints.push('航电映射' + (segNum ? ' #' + segNum : '') + (av ? '（' + String(av) + '）' : ''));
    } else if (segName === 'shells' && psLow.includes('ammostowages')) {
      const em = fields.get('entitymunition');
      const cnt = fields.get('count');
      const sub = [];
      if (em) sub.push(String(em));
      if (cnt !== undefined) sub.push(cnt + '发');
      hints.push('弹药组' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    } else if (/^mode\\d+$/i.test(segName) && psLow.includes('temperature')) {
      const wt = fields.get('watertemperature');
      const alt = fields.get('altitude');
      const sub = [];
      if (wt !== undefined) sub.push('水温 ' + wt + '°C');
      if (alt !== undefined) sub.push(alt + 'm');
      hints.push('温控档位 ' + lastSeg + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    } else if (segNum !== null) {
      const idVal = fields.get('name') || fields.get('partno') || fields.get('part') || fields.get('dm') || fields.get('node') || fields.get('type') || fields.get('blk');
      if (idVal !== undefined) {
        hints.push('#' + segNum + '（' + (typeof idVal === 'string' && idVal.includes('/') ? shortBlk(idVal) : fmtList(idVal)) + '）');
      }
    }

    if (hints.length > 0) summaryMap.set(ps, hints.join(' '));
  }
  return summaryMap;
}

function classifyParamSection(p, rules) {
  const pathLower = (p.pathStr || '').toLowerCase();
  const nameLower = (p.name || '').toLowerCase();
  const topBlock = pathLower ? pathLower.split('/')[0].replace(/\\[\\d+\\]$/, '') : '';
  const byId = (id) => rules.find((r) => r.id === id);

  // Stage 1: Exact top-level structural isolation (DM, visual FX, modifications, ammoStowages)
  // prevents cross-pollution (e.g. ammo_turret_dm -> turret, DamageParts/armor_engine -> engine).
  if (topBlock) {
    // Ground: inside commonWeapons, route turret traverse / limits / stabilizer to g_turret!
    if (topBlock === 'commonweapons' && byId('g_turret')) {
      const isTurretPath = pathLower.includes('/turret') || pathLower.includes('/limits') || pathLower.includes('/gunstabilizer') || pathLower.includes('/stabilizer');
      const isTurretParam = nameLower === 'speedyaw' || nameLower === 'speedpitch' || nameLower === 'defaultyaw' || nameLower === 'defaultpitch' || nameLower === 'turretspeed' || nameLower.includes('speedlimit');
      if (isTurretPath || isTurretParam) return byId('g_turret');
      return byId('g_weapons') || rules[rules.length - 1];
    }

    // Aircraft & Heli: EngineType*/Temperature* -> *_temp BEFORE EngineType* -> *_engine
    if (pathLower.includes('/temperature')) {
      const tempRule = byId('a_temp') || byId('h_temp');
      if (tempRule) return tempRule;
    }

    // Aircraft & Heli: WingPlane/Strength & Mass destruction limits -> envelope/controls
    if (pathLower.includes('wingplane/strength') || (topBlock === 'mass' && (nameLower.includes('destructionindspeed') || nameLower.includes('flapslim')))) {
      const envRule = byId('a_envelope') || byId('h_controls');
      if (envRule) return envRule;
    }

    // Exact topBlock match (handles DamageParts, DamageEffects, unitFx, modifications, ammoStowages, Autopilot, etc.)
    for (const rule of rules) {
      if (rule.topBlocks && rule.topBlocks.includes(topBlock)) return rule;
    }
  }

  // Stage 2: Specific pathKeywords match (e.g. vehiclephys/engine, shipphys/mass, enginetype, etc.)
  for (const rule of rules) {
    if (!rule.pathKeywords || rule.pathKeywords.length === 0) continue;
    for (const pk of rule.pathKeywords) {
      if (pathLower.includes(pk)) return rule;
    }
  }

  // Stage 3: Parameter nameKeywords match (mainly for root-level params)
  for (const rule of rules) {
    if (!rule.nameKeywords || rule.nameKeywords.length === 0) continue;
    for (const nk of rule.nameKeywords) {
      if (nameLower.includes(nk)) return rule;
    }
  }

  return rules[rules.length - 1];
}

// Safe in-page confirm dialog (never uses native window.confirm!)
let confirmResolve = null;
function openConfirmModal(title, message) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  document.getElementById('confirmModal').classList.add('open');
  return new Promise((resolve) => { confirmResolve = resolve; });
}
function closeConfirmModal(result) {
  document.getElementById('confirmModal').classList.remove('open');
  if (confirmResolve) {
    const fn = confirmResolve;
    confirmResolve = null;
    fn(result);
  }
}
document.getElementById('confirmCancel').addEventListener('click', () => closeConfirmModal(false));
document.getElementById('confirmOk').addEventListener('click', () => closeConfirmModal(true));
document.getElementById('confirmModal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeConfirmModal(false);
});

const ROMAN_RANKS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const COUNTRY_NAMES = {
  country_usa: ['美国', 'USA'], country_germany: ['德国', 'Germany'], country_ussr: ['苏联', 'USSR'],
  country_britain: ['英国', 'Britain'], country_japan: ['日本', 'Japan'], country_china: ['中国', 'China'],
  country_italy: ['意大利', 'Italy'], country_france: ['法国', 'France'], country_sweden: ['瑞典', 'Sweden'],
  country_israel: ['以色列', 'Israel'],
};

const FIELD_GROUPS = [
  {
    id: 'br', titleZh: '分房权重与等级 (Rank & Battle Rating)', titleEn: 'Rank & Battle Rating (mrank)',
    fields: [
      { key: 'rank', zh: '科技树等级 (I–X)', en: 'Tech Tree Rank', step: 1, min: 1, max: 10 },
      { key: 'economicRankArcade', zh: '街机权重 (AB mrank)', en: 'Arcade BR (mrank)', step: 1, min: 0, max: 45, isBr: true },
      { key: 'economicRankHistorical', zh: '历史权重 (RB mrank)', en: 'Realistic BR (mrank)', step: 1, min: 0, max: 45, isBr: true },
      { key: 'economicRankSimulation', zh: '全真权重 (SB mrank)', en: 'Simulator BR (mrank)', step: 1, min: 0, max: 45, isBr: true },
      { key: 'economicRankTankHistorical', zh: '陆战历史对地权重', en: 'Ground RB BR (Air/Heli)', step: 1, min: 0, max: 45, isBr: true, optional: true },
      { key: 'economicRankTankSimulation', zh: '陆战全真对地权重', en: 'Ground SB BR (Air/Heli)', step: 1, min: 0, max: 45, isBr: true, optional: true },
    ],
  },
  {
    id: 'cost', titleZh: '研发与购买价格 (RP / SL / GE)', titleEn: 'Research & Purchase Costs',
    fields: [
      { key: 'reqExp', zh: '研发点需求 (RP)', en: 'Research Points (RP)', step: 1000, min: 0 },
      { key: 'value', zh: '银狮购买价格 (SL)', en: 'Silver Lions Cost (SL)', step: 1000, min: 0 },
      { key: 'costGold', zh: '金鹰价格 (GE)', en: 'Golden Eagles Cost (GE)', step: 100, min: 0 },
      { key: 'openCostGold', zh: '联队车金鹰直购价', en: 'Squadron Buyout (GE)', step: 100, min: 0 },
    ],
  },
  {
    id: 'reward', titleZh: '收益倍率（保存后服务端立即生效）', titleEn: 'Reward Multipliers (Live Server Sync)',
    fields: [
      { key: 'expMul', zh: '研发点倍率 (expMul)', en: 'RP Multiplier (expMul)', step: 0.05, min: 0.01 },
      { key: 'rewardMulArcade', zh: '街机银狮倍率', en: 'AB SL Multiplier', step: 0.05, min: 0.01 },
      { key: 'rewardMulHistorical', zh: '历史银狮倍率', en: 'RB SL Multiplier', step: 0.05, min: 0.01 },
      { key: 'rewardMulSimulation', zh: '全真银狮倍率', en: 'SB SL Multiplier', step: 0.05, min: 0.01 },
      { key: 'battleTimeAwardArcade', zh: '街机活跃时间奖励', en: 'AB Battle Time Award', step: 10, min: 0 },
      { key: 'battleTimeAwardHistorical', zh: '历史活跃时间奖励', en: 'RB Battle Time Award', step: 10, min: 0 },
      { key: 'battleTimeAwardSimulation', zh: '全真活跃时间奖励', en: 'SB Battle Time Award', step: 10, min: 0 },
    ],
  },
  {
    id: 'repair', titleZh: '维修费用与免费维修', titleEn: 'Repair & Maintenance',
    fields: [
      { key: 'repairCostArcade', zh: '街机满修费用 (SL)', en: 'AB Full Repair (SL)', step: 100, min: 0 },
      { key: 'repairCostHistorical', zh: '历史满修费用 (SL)', en: 'RB Full Repair (SL)', step: 100, min: 0 },
      { key: 'repairCostSimulation', zh: '全真满修费用 (SL)', en: 'SB Full Repair (SL)', step: 100, min: 0 },
      { key: 'freeRepairs', zh: '免费维修次数', en: 'Free Repairs', step: 1, min: 0 },
    ],
  },
];

let lang = 'zh';
let isDirty = false;
let page = 0;

const UI_TEXT = {
  zh: {
    title: 'WT-Offline 载具参数修改器',
    exportBtn: '导出配置', importBtn: '导入配置', resetAllBtn: '全部还原',
    searchPh: '搜索载具 ID / 中文名 / 英文名...',
    allCountries: '全部国家', allClasses: '全部兵种', allRanks: '全部等级',
    onlyMod: '仅已修改', clearFilter: '重置', prev: '上一页', next: '下一页',
    emptyTitle: '请从左侧选择一辆载具',
    emptyDesc: '选中载具后将自动识别其所属大类（地面载具 / 固定翼 / 直升机 / 水面载具），按专属功能分区列出全部可修改参数，并将高频参数置顶标注。',
    presets: '快捷预设:', pFreeRepair: '0 维修费', pDouble: '2× 收益倍率', pCheap: '1 银狮购车 / 0 研发', pSyncBr: '三模式 BR 同步为历史',
    tabWpcost: '常用经济与分房权重', tabTuning: '快速调校（按目标值）', tabCommon: '常用载具参数修改', tabAces: '完整载具参数', tabWpRaw: '完整经济分房参数',
    copySyncTag: '副本同步', copySyncTip: '改装件（如烟雾弹）携带的武器副本里也有这个参数，修改时会一起写入，装上改装件后改动依然有效。',
    colParam: '参数名称与字段名', colEffect: '修改效果', colValue: '参数值', colAction: '操作',
    revert: '↺ 还原', stock: '原版', stockValPrefix: '原值: ',
    sharedTag: '共享武器', sharedTip: '此参数位于共享武器 BLK 中，修改会影响所有装备同款武器的载具。',
    dirty: '● 有未保存修改',
    footerHint: '保存后：服务端收益立即生效；客户端增量补丁已写入，通过启动器重启游戏后全部物理与经济参数自动生效。',
    resetVeh: '还原当前载具', saveVeh: '保存并应用',
    toggleAll: '折叠/展开全部', loadBlk: '读取 BLK',
    modalCancel: '取消', modalOk: '确认执行',
    unsavedTitle: '存在未保存修改',
    unsavedMsg: '当前载具存在未保存的参数修改，切换载具将丢弃这些未保存内容。确定继续切换吗？',
    copyUrlBtn: '外置浏览器地址', batchBtn: '批量操作',
    onlyModBlk: '仅看已修改', pinModBlk: '已修改置顶', allSections: '全部分区', swapWep: '🔄 换武器',
  },
  en: {
    title: 'WT-Offline Vehicle Parameter Editor',
    exportBtn: 'Export', importBtn: 'Import', resetAllBtn: 'Reset All',
    searchPh: 'Search vehicle ID / name...',
    allCountries: 'All Countries', allClasses: 'All Classes', allRanks: 'All Ranks',
    onlyMod: 'Modified', clearFilter: 'Reset', prev: 'Prev', next: 'Next',
    emptyTitle: 'Select a vehicle on the left',
    emptyDesc: 'Automatically detects vehicle domain (Ground / Aircraft / Helicopter / Naval) and presents curated common parameters plus full BLK trees.',
    presets: 'Presets:', pFreeRepair: '0 Repair', pDouble: '2× Rewards', pCheap: '1 SL / 0 RP', pSyncBr: 'Sync BR to RB',
    tabWpcost: 'Common Economy & BR', tabTuning: 'Quick Tuning', tabCommon: 'Common Vehicle Params', tabAces: 'Full Vehicle BLK', tabWpRaw: 'Full wpcost.blk',
    copySyncTag: 'Synced copies', copySyncTip: 'Modification weapon copies (e.g. smoke grenades) carry this parameter too; edits are written to them as well so they still apply with the modification installed.',
    colParam: 'Parameter & Field', colEffect: 'Effect', colValue: 'Value', colAction: 'Action',
    revert: '↺ Revert', stock: 'Stock', stockValPrefix: 'Stock: ',
    sharedTag: 'Shared Weapon', sharedTip: 'Located in a shared weapon BLK; modifying it affects all vehicles using this weapon.',
    dirty: '● Unsaved changes',
    footerHint: 'On save: server rewards update live; client BLK patches are written automatically and take effect on next game launch.',
    resetVeh: 'Reset Vehicle', saveVeh: 'Save & Apply',
    toggleAll: 'Collapse/Expand All', loadBlk: 'Load BLK',
    modalCancel: 'Cancel', modalOk: 'Confirm',
    unsavedTitle: 'Unsaved Changes',
    unsavedMsg: 'The current vehicle has unsaved edits. Switching vehicles will discard them. Continue?',
    copyUrlBtn: 'Browser URL', batchBtn: 'Batch Ops',
    onlyModBlk: 'Modified Only', pinModBlk: 'Pin Modified', allSections: 'All Sections', swapWep: '🔄 Swap',
  },
};

function t(key) { return (UI_TEXT[lang] && UI_TEXT[lang][key]) || UI_TEXT.zh[key] || key; }

function setDirty(flag) {
  isDirty = Boolean(flag);
  const pill = document.getElementById('dirtyPill');
  if (pill) {
    pill.textContent = t('dirty');
    pill.classList.toggle('show', isDirty);
  }
}

function applyUiLanguage() {
  document.getElementById('t_title').textContent = t('title');
  document.getElementById('btnExport').textContent = t('exportBtn');
  document.getElementById('btnImport').textContent = t('importBtn');
  document.getElementById('btnResetAll').textContent = t('resetAllBtn');
  document.getElementById('qInput').placeholder = t('searchPh');
  document.getElementById('t_onlyMod').textContent = t('onlyMod');
  document.getElementById('btnClearFilter').textContent = t('clearFilter');
  document.getElementById('btnPrev').textContent = t('prev');
  document.getElementById('btnNext').textContent = t('next');
  document.getElementById('t_emptyTitle').textContent = t('emptyTitle');
  document.getElementById('t_emptyDesc').textContent = t('emptyDesc');
  document.getElementById('t_presetsLabel').textContent = t('presets');
  document.getElementById('presetFreeRepair').textContent = t('pFreeRepair');
  document.getElementById('presetDoubleReward').textContent = t('pDouble');
  document.getElementById('presetCheapBuy').textContent = t('pCheap');
  document.getElementById('presetSyncBr').textContent = t('pSyncBr');
  document.getElementById('t_tabWpcost').textContent = t('tabWpcost');
  document.getElementById('t_tabTuning').textContent = t('tabTuning');
  document.getElementById('t_tabCommonPhys').textContent = t('tabCommon');
  document.getElementById('t_tabAces').textContent = t('tabAces');
  document.getElementById('t_tabWpcostRaw').textContent = t('tabWpRaw');
  document.getElementById('footerHint').textContent = t('footerHint');
  document.getElementById('btnResetVehicle').textContent = t('resetVeh');
  document.getElementById('btnSaveVehicle').textContent = t('saveVeh');
  document.getElementById('btnCommonToggleAll').textContent = t('toggleAll');
  document.getElementById('btnAcesToggleAll').textContent = t('toggleAll');
  document.getElementById('btnWpToggleAll').textContent = t('toggleAll');
  document.getElementById('btnLoadAcesPath').textContent = t('loadBlk');
  document.getElementById('confirmCancel').textContent = t('modalCancel');
  document.getElementById('confirmOk').textContent = t('modalOk');
  document.getElementById('countrySelect').options[0].textContent = t('allCountries');
  document.getElementById('classSelect').options[0].textContent = t('allClasses');
  document.getElementById('rankSelect').options[0].textContent = t('allRanks');
  document.getElementById('btnCopyUrl').textContent = t('copyUrlBtn');
  document.getElementById('btnBatchModal').textContent = t('batchBtn');
  document.getElementById('t_acesOnlyMod').textContent = t('onlyModBlk');
  document.getElementById('t_acesPinMod').textContent = t('pinModBlk');
  document.getElementById('t_wpOnlyMod').textContent = t('onlyModBlk');
  document.getElementById('t_wpPinMod').textContent = t('pinModBlk');
  const setTxt = (id, zh, en) => { const el = document.getElementById(id); if (el) el.textContent = lang === 'zh' ? zh : en; };
  const setPh = (id, zh, en) => { const el = document.getElementById(id); if (el) el.placeholder = lang === 'zh' ? zh : en; };
  setPh('commonSearch', '搜索常用参数中英文名（如 装填、马力、推力、过载、炮塔）...', 'Search common params (e.g. reload, horsePowers, thrust, overload)...');
  setPh('acesSearch', '搜索中文含义 / 英文参数名 / 路径前缀（如 马力、炮塔、弹药、推力、马赫、horsePowers）...', 'Search parameter name or path (e.g. horsePowers, speedYaw, rangeMax)...');
  setPh('wpSearch', '搜索 wpcost.blk 参数名（如 repair、reward、rank、weapons）...', 'Search wpcost.blk params (e.g. repair, reward, rank, weapons)...');
  setTxt('batchTitle', '批量操作（作用于当前左侧筛选结果）', 'Batch Operations (Current Filter)');
  setTxt('batchEcoTitle', '经济与分房 (wpcost)', 'Economy & BR (wpcost)');
  setTxt('btnBatchFreeRepair', '全部设为 0 维修费（AB / RB / SB）', 'Set 0 Repair Cost (AB / RB / SB)');
  setTxt('btnBatchCheapBuy', '全部设为 1 银狮购车 / 0 研发点', 'Set 1 SL Purchase / 0 RP');
  setTxt('batchRewardLabel', '收益倍率倍数:', 'Reward factor:');
  setTxt('btnBatchRewardMul', '批量应用银狮与研发倍率', 'Apply SL & RP Multipliers');
  setTxt('batchCombatTitle', '实战性能批量倍率 (aces BLK)', 'Batch Combat Multipliers (aces BLK)');
  setTxt('batchCombatLabel', '性能倍率倍数:', 'Combat factor:');
  setTxt('batchCombatHint', '均基于原版值计算，不会重复叠乘', 'Computed from stock values (non-compounding)');
  setTxt('btnBatchTurretMul', '炮塔/转塔转速 ×N', 'Turret Traverse ×N');
  setTxt('btnBatchFireRateMul', '装填与射速 ×N', 'Reload / Fire Rate ×N');
  setTxt('btnBatchBulletsMul', '主副武器备弹量 ×N', 'Ammo Capacity ×N');
  setTxt('btnBatchPowerMul', '发动机马力/推力 ×N', 'Engine Power / Thrust ×N');
  setTxt('btnBatchResetFiltered', '还原当前筛选范围内的全部已修改载具', 'Reset All Filtered Modified Vehicles');
  setTxt('btnBatchClose', '关闭', 'Close');
  setTxt('exportTitle', '导出 / 备份配置', 'Export / Backup Config');
  setTxt('exportDesc', '游戏内置浏览器会拦截传统网页下载；可直接保存到模组目录 backups/ 或复制 JSON 文本：', 'In-game browser blocks file downloads; save directly to backups/ or copy JSON:');
  setTxt('btnExportSaveDisk', '保存到本地文件 (backups/)', 'Save to Disk (backups/)');
  setTxt('btnExportCopyJson', '复制 JSON 文本', 'Copy JSON');
  setTxt('btnExportDownload', '浏览器下载 (.json)', 'Download (.json)');
  setTxt('btnExportClose', '关闭', 'Close');
  setTxt('importTitle', '导入配置', 'Import Config');
  setTxt('importDesc', '可选择本地备份 .json 文件，或直接把备份的 JSON 内容粘贴到下方输入框：', 'Pick a local .json backup file or paste the JSON text below:');
  setTxt('btnImportPickFile', '选择 .json 文件', 'Pick .json File');
  setTxt('btnImportApplyText', '从下方 JSON 文本导入', 'Import from Text');
  setTxt('btnImportClose', '关闭', 'Close');
  setTxt('wpkTitle', '跨车武器 / 导弹替换选择器', 'Universal Weapon / Missile Swapper');
  setPh('wpkSearch', '搜索全游任意武器中英文名或路径（如 霹雳-12、阿姆拉姆、aim_120、rvv_sd、FAB-5000、125mm）...', 'Search any weapon by name or path (e.g. aim_120, rvv_sd, fab_5000, 125mm)...');
  setTxt('btnWpkClose', '取消', 'Cancel');
  setTxt('btnDiffClose', '关闭', 'Close');
  if (typeof updatePrivateWeaponsBtn === 'function') updatePrivateWeaponsBtn();
  setDirty(isDirty);
}
const pageSize = 60;
let totalItems = 0;
let selectedId = null;
let currentDetail = null;
let activeTab = 'wpcost';

let draftWpcost = {};
let draftAcesByFile = new Map();
let draftWpcostRaw = new Map();

let acesCurrentBlkPath = '';
let acesInspected = null;
let acesPage = 0;
let acesSectionFilter = '';
let acesAllOpen = true;

let commonBundle = null;
let commonAllOpen = true;

let wpInspected = null;
let wpPage = 0;
let wpSectionFilter = '';
let wpAllOpen = true;
const blkPageSize = 150;

function mrankToBr(mrank) {
  const n = Number(mrank);
  if (!Number.isFinite(n) || n < 0) return '-';
  return (1 + Math.floor(n / 3)) + '.' + [0, 3, 7][Math.trunc(n) % 3];
}

function showToast(msg, kind) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast ' + (kind || '');
  el.style.display = 'block';
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.style.display = 'none'; }, 4500);
}

function countryLabel(code) {
  const pair = COUNTRY_NAMES[code];
  return pair ? (lang === 'zh' ? pair[0] : pair[1]) : code.replace(/^country_/, '');
}

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function paramKey(pathStr, name) { return (pathStr || '') + '::' + name; }

function formatBlkVal(val, type, repeated) {
  if (repeated && Array.isArray(val)) {
    return val.map((v) => Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v)).join(', ');
  }
  if (Array.isArray(val)) return val.join(', ');
  return String(val ?? '');
}

function parseInputToBlkValue(rawStr, type, repeated) {
  if (repeated) {
    const items = String(rawStr).split(/[,\\n]+/).map((s) => s.trim()).filter(Boolean);
    return items.map((s) => parseSingleVal(s, type));
  }
  return parseSingleVal(rawStr, type);
}

function parseSingleVal(rawStr, type) {
  if (type === 'int') return Math.trunc(Number(rawStr));
  if (type === 'real') return Number(rawStr);
  if (type === 'bool') {
    if (typeof rawStr === 'boolean') return rawStr;
    const s = String(rawStr).trim().toLowerCase();
    return s === 'true' || s === '1' || s === 'yes';
  }
  if (type === 'string' || type === 'int64') return String(rawStr);
  if (type === 'color') {
    const parts = String(rawStr).split(/[,\\s]+/).filter(Boolean).map((x) => Number(x));
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      return parts.map((n) => Math.max(0, Math.min(255, Math.trunc(n))));
    }
    const n = Number(rawStr);
    return Number.isFinite(n) ? (Math.trunc(n) >>> 0) : NaN;
  }
  const nums = String(rawStr).split(/[,\\s]+/).filter(Boolean).map((x) => Number(x));
  return type.startsWith('ipoint') ? nums.map((n) => Math.trunc(n)) : nums;
}

function isValidParsedBlkValue(val) {
  if (val === undefined) return false;
  if (typeof val === 'number') return Number.isFinite(val);
  if (Array.isArray(val)) return val.length > 0 && val.every((x) => (typeof x === 'number' ? Number.isFinite(x) : true));
  return true;
}

const TRIGGER_ZH = {
  gunner0: '主炮', gunner1: '副炮', gunner2: '辅助武器',
  cannon: '机炮', machinegun: '机枪', additionalguns: '额外机枪/炮',
  aam: '空空导弹', atgm: '反坦克导弹', agm: '空地导弹', rockets: '火箭弹', bombs: '炸弹',
  countermeasures: '干扰物(热诱/箔条)', torpedoes: '鱼雷', depth_charge: '深水炸弹',
};

function formatReadableHint(name, val) {
  const nl = String(name || '').toLowerCase();
  if (nl === 'shotfreq') {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 2) return '（约 ' + Math.round(n * 60) + ' 发/分）';
    const sec = 1 / n;
    return '（约 ' + (sec >= 10 ? sec.toFixed(1) : sec.toFixed(2)) + ' 秒/发）';
  }
  if (nl === 'empty' || nl === 'emptymass' || nl === 'fuel' || nl === 'maxfuelmass0' || nl === 'takeoff' || nl === 'mass') {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 1000) return '（' + (n / 1000).toFixed(n >= 100000 ? 0 : 2) + ' 吨）';
  }
  if (nl === 'zoominfov' || nl === 'zoomoutfov' || nl === 'sightfov') {
    const n = Number(val);
    if (Number.isFinite(n) && n > 0.1) return '（约 ' + (73.74 / n).toFixed(1) + '× 倍率）';
  }
  if (nl === 'thrustmax0' || nl === 'thrust') {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 100) return '（约 ' + (n * 0.00980665).toFixed(1) + ' kN）';
  }
  if (nl === 'altitude_6' || nl === 'maxaltitude' || nl === 'ceiling' || nl === 'serviceceiling') {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 1000) return '（' + (n / 1000).toFixed(1) + ' km）';
  }
  if (nl === 'watertemperature' || nl === 'oiltemperature' || nl === 'waterboilingtemperature' || nl === 'oilboilingtemperature') {
    const n = Number(val);
    if (Number.isFinite(n)) return '（' + n + ' °C）';
  }
  if (nl === 'worktime' || nl === 'recovertime') {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 60) return '（约 ' + (n / 60).toFixed(1) + ' 分钟）';
  }
  if (nl === 'pitch' && Array.isArray(val) && val.length === 2) {
    return '（俯角 ' + val[0] + '° / 仰角 ' + (val[1] >= 0 ? '+' : '') + val[1] + '°）';
  }
  if ((nl === 'flapsdestructionindspeedp0' || nl === 'flapsdestructionindspeedp1') && Array.isArray(val) && val.length === 2) {
    return '（襟翼 ' + Math.round(val[0] * 100) + '% 限速 ' + val[1] + ' km/h）';
  }
  return '';
}

function buildWeaponBlockLabels(params) {
  const meta = new Map();
  for (const p of params) {
    const nl = p.name.toLowerCase();
    if (nl !== 'trigger' && nl !== 'blk') continue;
    let rec = meta.get(p.pathStr);
    if (!rec) { rec = {}; meta.set(p.pathStr, rec); }
    if (nl === 'trigger') rec.trigger = String(p.value || '');
    if (nl === 'blk') rec.blk = String(p.value || '').split('/').pop().replace(/\\.blk$/i, '');
  }
  const labels = new Map();
  for (const [pathStr, rec] of meta.entries()) {
    const tKey = (rec.trigger || '').toLowerCase().replace(/\\s+/g, '');
    const tZh = TRIGGER_ZH[tKey] || rec.trigger || '';
    const parts = [tZh, rec.blk].filter(Boolean);
    if (parts.length > 0) labels.set(pathStr, parts.join(' · '));
  }
  return labels;
}

function valuesEqual(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

async function apiGet(path) { return (await fetch(API_BASE + path)).json(); }
async function apiPost(path, body) {
  return (await fetch(API_BASE + path, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })).json();
}

async function loadList(resetPage) {
  if (resetPage) page = 0;
  const params = new URLSearchParams();
  const q = document.getElementById('qInput').value.trim();
  const country = document.getElementById('countrySelect').value;
  const unitClass = document.getElementById('classSelect').value;
  const rank = document.getElementById('rankSelect').value;
  const onlyMod = document.getElementById('onlyModCheck').checked;
  if (q) params.set('q', q);
  if (country) params.set('country', country);
  if (unitClass) params.set('unitClass', unitClass);
  if (rank) params.set('rank', rank);
  if (onlyMod) params.set('onlyModified', '1');
  params.set('limit', String(pageSize));
  params.set('offset', String(page * pageSize));

  const data = await apiGet('/vehicles?' + params.toString());
  if (!data.ok) return;
  totalItems = data.total;

  const rSel = document.getElementById('rankSelect');
  const targetMaxRank = Math.max(9, Number(data.maxRank) || 9);
  if (rSel.options.length - 1 < targetMaxRank) {
    for (let r = rSel.options.length; r <= targetMaxRank; r++) {
      const opt = document.createElement('option');
      opt.value = String(r);
      opt.textContent = 'Rank ' + (ROMAN_RANKS[r] || r);
      rSel.appendChild(opt);
    }
  }

  const cSel = document.getElementById('countrySelect');
  if (cSel.options.length <= 1 && Array.isArray(data.countries)) {
    for (const c of data.countries) {
      const opt = document.createElement('option');
      opt.value = c; opt.textContent = countryLabel(c);
      cSel.appendChild(opt);
    }
  }
  const uSel = document.getElementById('classSelect');
  if (uSel.options.length <= 1 && Array.isArray(data.unitClasses)) {
    for (const u of data.unitClasses) {
      const opt = document.createElement('option');
      opt.value = u; opt.textContent = u.replace(/^exp_/, '');
      uSel.appendChild(opt);
    }
  }

  document.getElementById('statModified').textContent = data.modifiedVehicles + (lang === 'zh' ? ' 辆已修改' : ' modified');
  const pwCount = (data.patchStats && data.patchStats.privateWeapons) ? data.patchStats.privateWeapons : 0;
  document.getElementById('statPatches').textContent = data.patchStats.wpcostOps + ' wpcost / ' + data.patchStats.acesFiles + ' aces' + (pwCount > 0 ? (' / ' + pwCount + (lang === 'zh' ? ' 私有武器' : ' priv-wep')) : '');
  if (data.settings && typeof data.settings.privateWeapons === 'boolean') {
    privateWeaponsEnabled = data.settings.privateWeapons;
    updatePrivateWeaponsBtn();
  }
  document.getElementById('listCount').textContent = (lang === 'zh' ? '匹配 ' : 'Matched ') + data.total + ' / ' + data.totalVehicles;
  const totalPages = Math.max(1, Math.ceil(data.total / pageSize));
  document.getElementById('pageInfo').textContent = (page + 1) + ' / ' + totalPages;
  document.getElementById('btnPrev').disabled = page <= 0;
  document.getElementById('btnNext').disabled = (page + 1) >= totalPages;

  const listEl = document.getElementById('vehicleList');
  listEl.innerHTML = data.items.map((item) => {
    const active = item.id === selectedId ? ' active' : '';
    const title = lang === 'zh' ? item.nameZh : item.nameEn;
    const modBadge = item.modified ? '<span class="mod-dot">MOD ×' + item.overrideCount + '</span>' : '';
    return '<div class="veh-item' + active + '" data-id="' + esc(item.id) + '">'
      + '<div class="veh-title"><span>' + esc(title) + '</span>' + modBadge + '</div>'
      + '<div class="veh-sub"><span class="mono">' + esc(item.id) + '</span>'
      + '<span>' + esc(countryLabel(item.country)) + ' · R' + (ROMAN_RANKS[item.rank] || item.rank) + ' · RB ' + mrankToBr(item.economicRankHistorical) + '</span></div>'
      + '</div>';
  }).join('');

  for (const el of listEl.querySelectorAll('.veh-item')) {
    el.addEventListener('click', () => selectVehicle(el.getAttribute('data-id')));
  }
}

function openUnsavedGuardModal() {
  return new Promise((resolve) => {
    const m = document.getElementById('unsavedModal');
    const titleEl = document.getElementById('unsavedTitle');
    const descEl = document.getElementById('unsavedDesc');
    const btnCancel = document.getElementById('btnUnsavedCancel');
    const btnDiscard = document.getElementById('btnUnsavedDiscard');
    const btnSave = document.getElementById('btnUnsavedSave');
    titleEl.textContent = lang === 'zh' ? '存在未保存的改动' : 'Unsaved Changes';
    descEl.textContent = lang === 'zh'
      ? '当前载具存在尚未保存的参数改动（含快速调校未应用的输入）。请选择下一步操作：'
      : 'This vehicle has unsaved edits (including unapplied Quick Tuning inputs). What would you like to do?';
    btnCancel.textContent = lang === 'zh' ? '取消' : 'Cancel';
    btnDiscard.textContent = lang === 'zh' ? '放弃并切换' : 'Discard & Switch';
    btnSave.textContent = lang === 'zh' ? '保存并切换' : 'Save & Switch';
    m.classList.add('open');
    const done = (choice) => {
      m.classList.remove('open');
      btnCancel.onclick = null;
      btnDiscard.onclick = null;
      btnSave.onclick = null;
      resolve(choice);
    };
    btnCancel.onclick = () => done('cancel');
    btnDiscard.onclick = () => done('discard');
    btnSave.onclick = () => done('save');
  });
}

function hasPendingWork() {
  if (isDirty) return true;
  if (typeof hasPendingTuneChanges === 'function' && hasPendingTuneChanges()) return true;
  return false;
}

window.addEventListener('beforeunload', (ev) => {
  if (hasPendingWork()) {
    ev.preventDefault();
    ev.returnValue = '';
  }
});

async function selectVehicle(id, skipDirtyCheck) {
  if (!skipDirtyCheck && hasPendingWork() && selectedId && selectedId !== id) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      if (typeof applyAllPendingTuneCards === 'function') applyAllPendingTuneCards(true);
      await saveCurrentVehicle();
    }
  }
  selectedId = id;
  setDirty(false);
  for (const el of document.querySelectorAll('.veh-item')) {
    el.classList.toggle('active', el.getAttribute('data-id') === id);
  }
  const data = await apiGet('/vehicle?id=' + encodeURIComponent(id));
  if (!data.ok) { showToast('加载载具失败', 'err'); return; }
  currentDetail = data.vehicle;
  draftWpcost = { ...currentDetail.effective };

  draftAcesByFile = new Map();
  for (const p of currentDetail.acesPatches || []) {
    const m = new Map();
    for (const op of p.ops || []) m.set(paramKey((op.path || []).join('/'), op.name), op);
    draftAcesByFile.set(p.targetBlk.toLowerCase(), m);
  }

  draftWpcostRaw = new Map();
  for (const op of currentDetail.wpcostRawOps || []) {
    draftWpcostRaw.set(paramKey((op.path || []).join('/'), op.name), op);
  }

  acesInspected = null;
  commonBundle = null;
  tuneState.clear();
  wpInspected = null;
  acesSectionFilter = '';
  wpSectionFilter = '';
  acesCurrentBlkPath = (currentDetail.availableAcesBlks && currentDetail.availableAcesBlks[0]) || currentDetail.defaultAcesTarget || '';
  acesPage = 0;
  wpPage = 0;

  renderEditor();
  if (activeTab === 'commonPhys' || activeTab === 'tuning') await loadCommonPhysBundle();
  if (activeTab === 'aces') await loadAcesBlk(acesCurrentBlkPath);
  if (activeTab === 'wpcostRaw') await loadWpcostRawBlk();
}

function updateModSummaryBadges() {
  if (!currentDetail) return;
  let acesCount = 0;
  for (const m of draftAcesByFile.values()) acesCount += m.size;
  let wpCount = 0;
  for (const [k, v] of Object.entries(draftWpcost)) {
    const bv = currentDetail.base[k];
    if (v !== undefined && (bv === undefined || Math.abs(Number(v) - Number(bv)) > 1e-6)) wpCount++;
  }
  const el = document.getElementById('vehModSummary');
  const badges = [];
  if (wpCount > 0) badges.push('<span class="badge accent">经济改动 ' + wpCount + '</span>');
  if (acesCount > 0) badges.push('<span class="badge accent">物理BLK改动 ' + acesCount + '</span>');
  if (draftWpcostRaw.size > 0) badges.push('<span class="badge accent">wpcost原始改动 ' + draftWpcostRaw.size + '</span>');
  if (wpCount + acesCount + draftWpcostRaw.size > 0) {
    badges.push('<button class="small" id="btnOpenDiff" title="查看本车全部已修改项并支持单项还原">📋 ' + (lang === 'zh' ? '改动清单' : 'Changes') + '</button>');
  }
  el.innerHTML = badges.join('');
  const diffBtn = document.getElementById('btnOpenDiff');
  if (diffBtn) diffBtn.addEventListener('click', openDiffModal);
}

function renderEditor() {
  if (!currentDetail) return;
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('editorContent').style.display = 'flex';

  const v = currentDetail;
  const domain = detectVehicleDomain(v.unitClass, v.defaultAcesTarget || '');
  const dLabel = DOMAIN_LABELS[domain] || DOMAIN_LABELS.ground;

  document.getElementById('vehName').textContent = (lang === 'zh' ? v.nameZh : v.nameEn) + ' (' + v.nameEn + ')';

  const tags = [
    '<span class="badge domain">' + esc(lang === 'zh' ? dLabel[0] : dLabel[1]) + '</span>',
    '<span class="badge mono">' + esc(v.id) + '</span>',
    '<span class="badge">' + esc(countryLabel(v.country)) + '</span>',
    '<span class="badge">' + esc(v.unitClass) + '</span>',
  ];
  if (v.premiumPack) tags.push('<span class="badge accent">Premium</span>');
  if (v.gift) tags.push('<span class="badge accent">Gift</span>');
  if (v.event) tags.push('<span class="badge accent">Event</span>');
  if (v.requires) tags.push('<span class="badge">Req: ' + esc(v.requires) + '</span>');
  document.getElementById('vehTags').innerHTML = tags.join('');

  const sel = document.getElementById('acesFileSelect');
  const seenFiles = new Set();
  const files = [];
  for (const f of [...(v.availableAcesBlks || []), ...draftAcesByFile.keys()]) {
    const low = String(f).toLowerCase();
    if (!low || seenFiles.has(low)) continue;
    seenFiles.add(low);
    files.push(f);
  }
  if (files.length === 0 && v.defaultAcesTarget) files.push(v.defaultAcesTarget);
  sel.innerHTML = files.map((f) => '<option value="' + esc(f) + '"' + (f.toLowerCase() === acesCurrentBlkPath.toLowerCase() ? ' selected' : '') + '>' + esc(f) + '</option>').join('');
  document.getElementById('acesManualPath').value = acesCurrentBlkPath;

  renderWpcostFields();
  updateModSummaryBadges();
}

function renderWpcostFields() {
  const container = document.getElementById('tabWpcost');
  const base = currentDetail.base;
  let html = '';
  for (const group of FIELD_GROUPS) {
    html += '<div class="section"><h3>' + esc(lang === 'zh' ? group.titleZh : group.titleEn) + '</h3><div class="field-grid">';
    for (const f of group.fields) {
      const val = draftWpcost[f.key];
      const baseVal = base[f.key];
      const changed = val !== undefined && (baseVal === undefined || Math.abs(Number(val) - Number(baseVal)) > 1e-6);
      const valStr = val === undefined ? '' : String(val);
      const baseStr = baseVal === undefined ? (lang === 'zh' ? '无' : 'None') : String(baseVal) + (f.isBr ? ' (BR ' + mrankToBr(baseVal) + ')' : '');
      html += '<div class="field' + (changed ? ' changed' : '') + '" data-fwrap="' + f.key + '">'
        + '<label><span>' + esc(lang === 'zh' ? f.zh : f.en) + '</span><span class="key mono">' + f.key + '</span></label>'
        + '<div class="field-input-row">'
        + '<input type="number" step="' + f.step + '" ' + (f.min !== undefined ? 'min="' + f.min + '"' : '') + ' ' + (f.max !== undefined ? 'max="' + f.max + '"' : '')
        + ' data-field="' + f.key + '" value="' + esc(valStr) + '" placeholder="' + (f.optional ? '默认' : '') + '">'
        + (f.isBr ? '<span class="br-pill mono" data-br="' + f.key + '">BR ' + mrankToBr(val) + '</span>' : '')
        + '</div>'
        + '<div class="base-hint"><span>' + (lang === 'zh' ? '原值: ' : 'Stock: ') + esc(baseStr) + '</span>'
        + (changed ? '<span style="color:var(--accent)">' + (lang === 'zh' ? '已改动' : 'Modified') + '</span>' : '')
        + '</div></div>';
    }
    html += '</div></div>';
  }
  container.innerHTML = html;

  for (const input of container.querySelectorAll('input[data-field]')) {
    input.addEventListener('input', () => {
      const k = input.getAttribute('data-field');
      if (input.value === '') delete draftWpcost[k];
      else draftWpcost[k] = Number(input.value);
      const brEl = container.querySelector('[data-br="' + k + '"]');
      if (brEl) brEl.textContent = 'BR ' + mrankToBr(draftWpcost[k]);
      const wrap = container.querySelector('[data-fwrap="' + k + '"]');
      const bv = currentDetail.base[k];
      const ch = draftWpcost[k] !== undefined && (bv === undefined || Math.abs(Number(draftWpcost[k]) - Number(bv)) > 1e-6);
      if (wrap) wrap.classList.toggle('changed', ch);
      setDirty(true);
      updateModSummaryBadges();
    });
  }
}

// ---------------------------------------------------------------------------
// 4-Domain Grouped Section BLK Explorer with Priority Pinning & Sub-block Headers
// ---------------------------------------------------------------------------

function getOrCreateAcesFileMap(blkPath) {
  const k = blkPath.toLowerCase();
  if (!draftAcesByFile.has(k)) draftAcesByFile.set(k, new Map());
  return draftAcesByFile.get(k);
}

async function loadCommonPhysBundle() {
  if (!currentDetail) return;
  const reqVehId = currentDetail.id;
  const container = document.getElementById('commonPhysContainer');
  container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">正在读取载具本体、气动与主/副武器常用参数...</div>';
  renderTuningView();
  // Quick Tuning also reads the vehicle's wpcost block (per-belt limits that must follow total ammo)
  const [res, wp] = await Promise.all([
    apiGet('/blk/common?id=' + encodeURIComponent(reqVehId)),
    apiGet('/blk/wpcost?id=' + encodeURIComponent(reqVehId)).catch(() => null),
  ]);
  if (selectedId !== reqVehId) return;
  commonBundle = res;
  tuneWpcost = wp && wp.ok ? { id: reqVehId, file: wp } : null;
  renderCommonPhysView();
  renderTuningView();
}

function renderCommonPhysView() {
  const tabEl = document.getElementById('tabCommonPhys');
  const prevScroll = tabEl ? tabEl.scrollTop : 0;
  const container = document.getElementById('commonPhysContainer');
  if (!currentDetail || !commonBundle || !commonBundle.ok) {
    container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">未能读取该载具的 BLK 数据包，请切换到「完整载具参数」手动指定路径。</div>';
    return;
  }

  const domain = detectVehicleDomain(currentDetail.unitClass, currentDetail.defaultAcesTarget || '');
  const groups = COMMON_PARAM_GROUPS[domain] || COMMON_PARAM_GROUPS.ground;
  const files = commonBundle.files || [];

  const allEntries = [];
  for (const file of files) {
    const blkPath = file.blkPath;
    const blkShort = blkPath.split('/').pop();
    const isWeaponFile = blkPath.toLowerCase().includes('/weapons/');
    const blockLabels = isWeaponFile ? new Map() : buildWeaponBlockLabels(file.params);
    // Modifications such as the smoke-grenade launcher carry a full copy of commonWeapons; those copies
    // are hidden here and edited together with their main weapon (see buildWeaponIndex in panel-tuning.ts).
    const weaponIndex = isWeaponFile ? null : buildWeaponIndex(file.params, getOrCreateAcesFileMap(file.blkPath));
    const stockByKey = new Map(file.params.map((q) => [paramKey(q.pathStr, q.name), q]));
    for (const p of file.params) {
      const pl = (p.pathStr || '').toLowerCase();
      if (pl.startsWith('damageparts') || pl.startsWith('damageeffects') || pl.includes('damageparts/')) continue;
      if (pl.startsWith('cockpit/devices') || pl.startsWith('bullet') || pl.includes('/bullet')) continue;
      if (isWeaponFile && pl !== '' && !pl.includes('overheat')) continue;
      if (weaponIndex && weaponIndex.isMirroredCopy(p.pathStr || '')) continue;
      const mirrors = weaponIndex
        ? weaponIndex.mirrorPaths(p.pathStr || '').map((cp) => stockByKey.get(paramKey(cp, p.name))).filter(Boolean)
        : [];
      // Resolve nearest parent Weapon block label (e.g. for limits/pitch under Weapon[0])
      let wepTag = blockLabels.get(p.pathStr) || '';
      if (!wepTag && p.pathStr.includes('/')) {
        const parentPath = p.pathStr.slice(0, p.pathStr.lastIndexOf('/'));
        wepTag = blockLabels.get(parentPath) || '';
      }
      allEntries.push({ blkPath, blkShort, isWeaponFile, wepTag, p, mirrors });
    }
  }

  let totalShown = 0;
  const renderedRows = [];
  let html = '';

  for (const grp of groups) {
    const exactSet = new Set(grp.names.map((n) => n.toLowerCase()));
    const containsList = (grp.nameContains || []).map((s) => s.toLowerCase());

    const matched = allEntries.filter(({ isWeaponFile, p }) => {
      if (grp.fileScope === 'weapon' && !isWeaponFile) return false;
      if (grp.fileScope === 'unit' && isWeaponFile) return false;
      const pl = (p.pathStr || '').toLowerCase();
      if (grp.pathIncludes && grp.pathIncludes.length > 0) {
        if (!grp.pathIncludes.some((sub) => pl.includes(sub))) return false;
        // For engine temperature group, keep Boiling temps at Temperature root and Load* thresholds (skip Mode*/RadiatorMode*)
        if ((pl.includes('/mode') || pl.includes('/radiatormode'))) return false;
      }
      const nl = p.name.toLowerCase();
      if (exactSet.has(nl)) return true;
      for (const sub of containsList) {
        if (nl.includes(sub) && p.type !== 'string') return true;
      }
      return false;
    });
    if (matched.length === 0) continue;

    matched.sort((a, b) => (a.isWeaponFile === b.isWeaponFile ? 0 : a.isWeaponFile ? -1 : 1));
    const capped = matched.slice(0, 60);
    totalShown += capped.length;

    let modInGrp = 0;
    for (const item of capped) {
      const ovMap = getOrCreateAcesFileMap(item.blkPath);
      if (ovMap.has(paramKey(item.p.pathStr, item.p.name))) modInGrp++;
    }

    html += '<details class="blk-section"' + (commonAllOpen ? ' open' : '') + '>'
      + '<summary>'
      + '<span class="sec-title"><span class="sec-arrow">▶</span>' + esc(lang === 'zh' ? grp.titleZh : grp.titleEn) + '<span class="sec-en">' + esc(grp.titleEn) + '</span></span>'
      + '<span style="display:flex;gap:6px;align-items:center">'
      + (modInGrp > 0 ? '<span class="badge accent">已改 ' + modInGrp + '</span>' : '')
      + '<span class="badge">' + capped.length + ' 项</span>'
      + '</span></summary>'
      + '<table class="blk-table"><thead><tr>'
      + '<th style="width:27%">' + esc(t('colParam')) + '</th>'
      + '<th style="width:31%">' + esc(t('colEffect')) + '</th>'
      + '<th style="width:32%">' + esc(t('colValue')) + '</th>'
      + '<th style="width:10%">' + esc(t('colAction')) + '</th>'
      + '</tr></thead><tbody>';

    for (const item of capped) {
      const rowIdx = renderedRows.length;
      renderedRows.push(item);
      const { blkPath, blkShort, isWeaponFile, wepTag, p } = item;
      const ovMap = getOrCreateAcesFileMap(blkPath);
      const k = paramKey(p.pathStr, p.name);
      const ov = ovMap.get(k);
      const changed = Boolean(ov);
      const curVal = changed ? ov.value : p.value;
      const stockStr = formatBlkVal(p.value, p.type, p.repeated) + formatReadableHint(p.name, p.value);
      const curHint = changed ? formatReadableHint(p.name, curVal) : '';
      const desc = describeParam(p, isWeaponFile ? 'weapon' : domain);

      let inputHtml = '';
      if (p.type === 'bool' && !p.repeated) {
        inputHtml = '<select data-ci="' + rowIdx + '">'
          + '<option value="true"' + (curVal === true ? ' selected' : '') + '>true</option>'
          + '<option value="false"' + (curVal === false ? ' selected' : '') + '>false</option>'
          + '</select>';
      } else {
        const displayVal = formatBlkVal(curVal, p.type, p.repeated);
        const inputType = (!p.repeated && (p.type === 'int' || p.type === 'real')) ? 'number' : 'text';
        const stepAttr = p.type === 'real' ? ' step="any"' : p.type === 'int' ? ' step="1"' : '';
        inputHtml = '<input class="mono" type="' + inputType + '"' + stepAttr + ' data-ci="' + rowIdx + '" value="' + esc(displayVal) + '">';
      }

      const sharedBadge = (isWeaponFile
        ? (privateWeaponsEnabled
          ? '<span class="badge ok" style="font-size:10px;padding:1px 5px" title="已开启私有武器克隆：保存时将自动为本车克隆独立武器 BLK，不影响其他载具与 AI">' + (lang === 'zh' ? '私有克隆' : 'Private Clone') + '</span>'
          : '<span class="shared-tag" title="' + esc(t('sharedTip')) + '">' + esc(t('sharedTag')) + '</span>')
        : '')
        + (item.mirrors.length ? '<span class="sync-tag" title="' + esc(t('copySyncTip')) + '">' + esc(t('copySyncTag')) + ' ×' + item.mirrors.length + '</span>' : '');
      const locHint = (wepTag ? '[' + wepTag + '] ' : '') + blkShort + (p.pathStr ? ' · ' + p.pathStr : '');
      html += '<tr class="' + (changed ? 'changed' : '') + '">'
        + '<td><div class="param-zh"><span>' + esc(desc.zh) + '</span>' + sharedBadge + '</div>'
        + '<div class="param-key mono">' + esc(p.name)
        + '<span class="type-tag">' + esc(p.type) + '</span>'
        + (p.repeated ? '<span class="multi-tag">×' + p.count + '</span>' : '')
        + '</div><div class="stock-val mono" style="font-size:10px">' + esc(locHint) + '</div></td>'
        + '<td><div class="param-effect">' + esc(desc.effect) + '</div></td>'
        + '<td>' + inputHtml + '<div class="stock-val mono">' + esc(t('stockValPrefix')) + esc(stockStr) + (curHint ? ' → ' + esc(curHint) : '') + '</div></td>'
        + '<td>' + (changed ? '<button class="small danger" data-crevert="' + rowIdx + '">' + esc(t('revert')) + '</button>' : '<span style="color:var(--muted);font-size:11px">' + esc(t('stock')) + '</span>') + '</td>'
        + '</tr>';
    }
    html += '</tbody></table></details>';
  }

  document.getElementById('commonPhysSummary').textContent =
    '已从 ' + files.length + ' 个关联 BLK 文件中精选 ' + totalShown + ' 项高频常用参数（完整列表可前往「完整载具参数」查看）';
  container.innerHTML = html || '<div class="section" style="text-align:center;color:var(--muted);padding:20px">当前载具未匹配到常用参数，请前往「完整载具参数」查看全部字段。</div>';

  for (const el of container.querySelectorAll('[data-ci]')) {
    const idx = Number(el.getAttribute('data-ci'));
    const { blkPath, p, mirrors } = renderedRows[idx];
    el.addEventListener('change', () => {
      const ovMap = getOrCreateAcesFileMap(blkPath);
      const parsed = parseInputToBlkValue(el.value, p.type, p.repeated);
      if (!isValidParsedBlkValue(parsed)) return;
      for (const target of [p, ...mirrors]) {
        const k = paramKey(target.pathStr, target.name);
        if (valuesEqual(parsed, target.value)) ovMap.delete(k);
        else ovMap.set(k, { path: [...target.path], name: target.name, type: target.type, value: parsed, ...(target.repeated ? { repeated: true } : {}) });
      }
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
    });
  }
  for (const btn of container.querySelectorAll('[data-crevert]')) {
    btn.addEventListener('click', () => {
      const { blkPath, p, mirrors } = renderedRows[Number(btn.getAttribute('data-crevert'))];
      const ovMap = getOrCreateAcesFileMap(blkPath);
      for (const target of [p, ...mirrors]) ovMap.delete(paramKey(target.pathStr, target.name));
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
    });
  }
  if (tabEl) tabEl.scrollTop = prevScroll;
}

async function loadAcesBlk(blkPath) {
  if (!currentDetail) return;
  const reqVehId = currentDetail.id;
  acesCurrentBlkPath = (blkPath || '').trim();
  document.getElementById('acesManualPath').value = acesCurrentBlkPath;
  document.getElementById('acesSectionsContainer').innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">正在从 aces.vromfs.bin 解码载具完整 BLK 参数...</div>';

  const q = new URLSearchParams({ id: reqVehId });
  if (acesCurrentBlkPath) q.set('path', acesCurrentBlkPath);
  const res = await apiGet('/blk/aces?' + q.toString());
  if (selectedId !== reqVehId) return;
  acesInspected = res;
  acesPage = 0;

  if (res.ok) {
    acesCurrentBlkPath = res.blkPath;
    document.getElementById('acesManualPath').value = res.blkPath;
    document.getElementById('acesSourceBadge').textContent = (res.source === 'stock' ? '原版备份 stock' : '当前包') + ' · ' + res.params.length + ' 项';
    const bSel = document.getElementById('acesBlockSelect');
    bSel.innerHTML = '<option value="">全部数据块 (' + res.blockPaths.length + ')</option>'
      + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || '(root 根级)') + '</option>').join('');
  } else {
    document.getElementById('acesSourceBadge').textContent = '未找到: ' + (res.error || 'unknown');
  }
  renderAcesBlkView();
}

async function loadWpcostRawBlk() {
  if (!currentDetail) return;
  const reqVehId = currentDetail.id;
  document.getElementById('wpSectionsContainer').innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">正在从 char.vromfs.bin 解码完整 wpcost.blk...</div>';
  const res = await apiGet('/blk/wpcost?id=' + encodeURIComponent(reqVehId));
  if (selectedId !== reqVehId) return;
  wpInspected = res;
  wpPage = 0;
  if (res.ok) {
    document.getElementById('wpSourceBadge').textContent = (res.source === 'stock' ? '原版备份 stock' : '当前包') + ' · ' + res.params.length + ' 项';
    const bSel = document.getElementById('wpBlockSelect');
    bSel.innerHTML = '<option value="">全部数据块 (' + res.blockPaths.length + ')</option>'
      + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || '(root 根级)') + '</option>').join('');
  } else {
    document.getElementById('wpSourceBadge').textContent = '读取失败: ' + (res.error || 'unknown');
  }
  renderWpcostRawView();
}

function renderGroupedBlkExplorer(opts) {
  const {
    inspected, overridesMap, rules, domain, sectionFilter, setSectionFilter,
    searchText, blockFilter, onlyMod, pinMod, pageNum, allOpen,
    chipsId, containerId, statsId, pageLabelId, prevBtnId, nextBtnId, onMutate,
  } = opts;
  const container = document.getElementById(containerId);
  const chipsEl = document.getElementById(chipsId);

  const scrollEl = container ? container.closest('.editor-body') : null;
  const prevScroll = scrollEl ? scrollEl.scrollTop : 0;

  if (!inspected || !inspected.ok) {
    chipsEl.innerHTML = '';
    container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">未能读取目标 BLK 文件（' + esc(inspected?.error || '未加载') + '）。</div>';
    document.getElementById(statsId).textContent = '0 项';
    return;
  }

  // Cache pre-described/classified params & block summary map per (inspected, rules, domain) for snappy search/filter/paging
  if (!inspected._cache || inspected._cache.rules !== rules || inspected._cache.domain !== domain) {
    inspected._cache = {
      rules,
      domain,
      baseCombined: inspected.params.map((p) => {
        const desc = describeParam(p, domain);
        const sec = classifyParamSection(p, rules);
        const nl = p.name.toLowerCase();
        const isPriority = PRIORITY_SET.has(nl) && (domain === 'wpcost' || !WPCOST_ONLY_KEYS.has(nl));
        return { ...p, zh: desc.zh, effect: desc.effect, sec, isPriority };
      }),
      existingKeys: new Set(inspected.params.map((p) => paramKey(p.pathStr, p.name))),
      blockSummaryMap: buildBlockSummaryMap(inspected.params),
    };
  }
  const combined = [...inspected._cache.baseCombined];
  const existingKeys = inspected._cache.existingKeys;
  for (const [k, op] of overridesMap.entries()) {
    if (!existingKeys.has(k)) {
      const p = {
        path: op.path, pathStr: op.path.join('/'), name: op.name, type: op.type,
        value: undefined, repeated: Boolean(op.repeated),
        count: op.repeated && Array.isArray(op.value) ? op.value.length : 1, isCustom: true,
      };
      const desc = describeParam(p, domain);
      combined.push({ ...p, zh: desc.zh, effect: desc.effect, sec: classifyParamSection(p, rules), isPriority: true });
    }
  }

  const q = searchText.trim().toLowerCase();
  const baseFiltered = combined.filter((p) => {
    const k = paramKey(p.pathStr, p.name);
    if (onlyMod && !overridesMap.has(k)) return false;
    if (blockFilter !== '' && p.pathStr !== blockFilter) return false;
    if (q) {
      const ov = overridesMap.get(k);
      const valStr = formatBlkVal(ov ? ov.value : p.value, p.type, p.repeated).toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.zh.toLowerCase().includes(q) && !p.effect.toLowerCase().includes(q) && !p.pathStr.toLowerCase().includes(q) && !valStr.includes(q)) return false;
    }
    return true;
  });

  const secCounts = new Map();
  for (const p of baseFiltered) {
    secCounts.set(p.sec.id, (secCounts.get(p.sec.id) || 0) + 1);
  }
  let chipsHtml = '<span class="chip' + (sectionFilter === '' ? ' active' : '') + '" data-sec="">' + esc(t('allSections')) + ' (' + baseFiltered.length + ')</span>';
  for (const rule of rules) {
    const cnt = secCounts.get(rule.id) || 0;
    if (cnt === 0 && sectionFilter !== rule.id) continue;
    chipsHtml += '<span class="chip' + (sectionFilter === rule.id ? ' active' : '') + '" data-sec="' + rule.id + '">' + esc(lang === 'zh' ? rule.titleZh : rule.titleEn) + ' (' + cnt + ')</span>';
  }
  chipsEl.innerHTML = chipsHtml;
  for (const ch of chipsEl.querySelectorAll('.chip')) {
    ch.addEventListener('click', () => setSectionFilter(ch.getAttribute('data-sec') || ''));
  }

  const filtered = sectionFilter ? baseFiltered.filter((p) => p.sec.id === sectionFilter) : baseFiltered;

  // Fine-grained sorting: (Optional Modified first) -> Section order -> Priority ★ first -> Sub-block path -> Name
  filtered.sort((a, b) => {
    if (pinMod) {
      const aMod = overridesMap.has(paramKey(a.pathStr, a.name)) ? 0 : 1;
      const bMod = overridesMap.has(paramKey(b.pathStr, b.name)) ? 0 : 1;
      if (aMod !== bMod) return aMod - bMod;
    }
    if (a.sec.order !== b.sec.order) return a.sec.order - b.sec.order;
    const aPri = a.isPriority ? 0 : 1;
    const bPri = b.isPriority ? 0 : 1;
    if (aPri !== bPri) return aPri - bPri;
    const pathCmp = a.pathStr.localeCompare(b.pathStr);
    if (pathCmp !== 0) return pathCmp;
    return a.name.localeCompare(b.name);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / blkPageSize));
  const safePage = Math.min(pageNum, totalPages - 1);
  const slice = filtered.slice(safePage * blkPageSize, (safePage + 1) * blkPageSize);

  document.getElementById(statsId).textContent = '本页 ' + slice.length + ' / 匹配 ' + filtered.length + ' / 总计 ' + combined.length + ' 项（已修改 ' + overridesMap.size + ' 项）';
  document.getElementById(pageLabelId).textContent = (safePage + 1) + ' / ' + totalPages;
  document.getElementById(prevBtnId).disabled = safePage <= 0;
  document.getElementById(nextBtnId).disabled = (safePage + 1) >= totalPages;

  if (slice.length === 0) {
    container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">没有匹配的参数，请尝试调整搜索词或分区筛选。</div>';
    return;
  }

  const grouped = new Map();
  slice.forEach((p, idx) => {
    if (!grouped.has(p.sec.id)) grouped.set(p.sec.id, { rule: p.sec, rows: [] });
    grouped.get(p.sec.id).rows.push({ p, idx });
  });

  const isSharedWeaponBlk = Boolean(inspected.blkPath && inspected.blkPath.toLowerCase().includes('/weapons/'));
  const blockSummaryMap = inspected._cache.blockSummaryMap;
  let html = '';
  if (isSharedWeaponBlk) {
    if (privateWeaponsEnabled) {
      html += '<div class="section" style="border-color:rgba(63,185,80,0.45);background:rgba(63,185,80,0.08);color:#8be99c;font-size:12px">'
        + '✓ ' + (lang === 'zh'
          ? '已开启私有武器克隆：保存时将自动为当前载具克隆专属私有武器 BLK，不影响其他载具与 AI。'
          : 'Private Weapon Cloning is ON: edits will be saved to a vehicle-private clone without affecting other vehicles or AI.')
        + ' (' + esc(inspected.blkPath) + ')</div>';
    } else {
      html += '<div class="section" style="border-color:rgba(248,81,73,0.45);background:rgba(248,81,73,0.08);color:#ffb4ae;font-size:12px">'
        + '⚠ ' + esc(t('sharedTip')) + ' (' + esc(inspected.blkPath) + ')</div>';
    }
  }
  const groupedList = [...grouped.values()];
  if (pinMod) {
    groupedList.sort((a, b) => {
      const aHas = a.rows.some(({ p }) => overridesMap.has(paramKey(p.pathStr, p.name))) ? 0 : 1;
      const bHas = b.rows.some(({ p }) => overridesMap.has(paramKey(p.pathStr, p.name))) ? 0 : 1;
      if (aHas !== bHas) return aHas - bHas;
      return a.rule.order - b.rule.order;
    });
  }
  for (const { rule, rows } of groupedList) {
    let modInSec = 0;
    for (const { p } of rows) if (overridesMap.has(paramKey(p.pathStr, p.name))) modInSec++;
    html += '<details class="blk-section"' + (allOpen ? ' open' : '') + '>'
      + '<summary>'
      + '<span class="sec-title"><span class="sec-arrow">▶</span>' + esc(lang === 'zh' ? rule.titleZh : rule.titleEn) + '<span class="sec-en">' + esc(rule.titleEn) + '</span></span>'
      + '<span style="display:flex;gap:6px;align-items:center">'
      + (modInSec > 0 ? '<span class="badge accent">' + (lang === 'zh' ? '已改 ' : 'Mod ') + modInSec + '</span>' : '')
      + '<span class="badge">' + rows.length + (lang === 'zh' ? ' 项' : '') + '</span>'
      + '</span></summary>'
      + '<table class="blk-table"><thead><tr>'
      + '<th style="width:26%">' + esc(t('colParam')) + '</th>'
      + '<th style="width:31%">' + esc(t('colEffect')) + '</th>'
      + '<th style="width:33%">' + esc(t('colValue')) + '</th>'
      + '<th style="width:10%">' + esc(t('colAction')) + '</th>'
      + '</tr></thead><tbody>';

    let lastSubPath = null;
    for (const { p, idx } of rows) {
      const subLabel = p.pathStr || '(root 根级)';
      if (subLabel !== lastSubPath) {
        lastSubPath = subLabel;
        const summary = blockSummaryMap.get(p.pathStr || '');
        const summaryHtml = summary ? (' <span class="badge info" style="font-size:11px;margin-left:6px">' + esc(summary) + '</span>') : '';
        html += '<tr class="subblock-row"><td colspan="4"><span class="mono">▸ ' + esc(subLabel) + '</span>' + summaryHtml + '</td></tr>';
      }
      const k = paramKey(p.pathStr, p.name);
      const ov = overridesMap.get(k);
      const changed = Boolean(ov);
      const curVal = changed ? ov.value : p.value;
      const stockStr = p.isCustom ? '(新增字段)' : (formatBlkVal(p.value, p.type, p.repeated) + formatReadableHint(p.name, p.value));
      let inputHtml = '';
      if (p.type === 'bool' && !p.repeated) {
        inputHtml = '<select data-bi="' + idx + '">'
          + '<option value="true"' + (curVal === true ? ' selected' : '') + '>true (是)</option>'
          + '<option value="false"' + (curVal === false ? ' selected' : '') + '>false (否)</option>'
          + '</select>';
      } else {
        const displayVal = formatBlkVal(curVal, p.type, p.repeated);
        const inputType = (!p.repeated && (p.type === 'int' || p.type === 'real')) ? 'number' : 'text';
        const stepAttr = p.type === 'real' ? ' step="any"' : p.type === 'int' ? ' step="1"' : '';
        const valLower = String(curVal || p.value || '').trim().replace(/\\\\/g, '/').toLowerCase();
        const pathLowerForWep = (p.pathStr || '').toLowerCase();
        const isPresetRef = valLower.includes('/weaponpresets/') || pathLowerForWep.includes('weapon_presets');
        const isWeaponBlkField = !p.repeated && p.type === 'string' && p.name.toLowerCase() === 'blk' && !isPresetRef
          && (valLower.includes('gamedata/weapons/') || pathLowerForWep.includes('commonweapons') || pathLowerForWep.includes('weaponslots') || /^weapon(\\[\\d+\\])?$/.test(pathLowerForWep));
        if (isWeaponBlkField) {
          inputHtml = '<div style="display:flex;gap:4px;align-items:center">'
            + '<input class="mono" style="flex:1;min-width:0" type="text" data-bi="' + idx + '" value="' + esc(displayVal) + '">'
            + '<button class="small" style="white-space:nowrap" data-pickwep="' + idx + '" title="从全游武器库选择任意导弹/航弹/火炮替换">' + esc(t('swapWep')) + '</button>'
            + (valLower.endsWith('.blk') ? '<button class="small" style="white-space:nowrap;padding:3px 6px" data-editwep="' + esc(displayVal) + '" title="直接打开此武器 BLK 进行参数微调">✎</button>' : '')
            + '</div>';
        } else {
          inputHtml = '<input class="mono" type="' + inputType + '"' + stepAttr + ' data-bi="' + idx + '" value="' + esc(displayVal) + '">';
        }
      }
      html += '<tr class="' + (changed ? 'changed' : '') + '">'
        + '<td><div class="param-zh">' + (p.isPriority ? '<span class="star-tag">★ 常用</span>' : '') + '<span>' + esc(p.zh) + '</span></div>'
        + '<div class="param-key mono">' + esc(p.name)
        + '<span class="type-tag">' + esc(p.type) + '</span>'
        + (p.repeated ? '<span class="multi-tag">列表 ×' + p.count + '</span>' : '')
        + '</div></td>'
        + '<td><div class="param-effect">' + esc(p.effect) + '</div></td>'
        + '<td>' + inputHtml + '<div class="stock-val mono">' + esc(t('stockValPrefix')) + esc(stockStr) + '</div></td>'
        + '<td>' + (changed ? '<button class="small danger" data-brevert="' + idx + '">' + esc(t('revert')) + '</button>' : '<span style="color:var(--muted);font-size:11px">' + esc(t('stock')) + '</span>') + '</td>'
        + '</tr>';
    }
    html += '</tbody></table></details>';
  }

  container.innerHTML = html;

  for (const el of container.querySelectorAll('[data-bi]')) {
    const idx = Number(el.getAttribute('data-bi'));
    const p = slice[idx];
    el.addEventListener('change', () => {
      const k = paramKey(p.pathStr, p.name);
      const parsed = parseInputToBlkValue(el.value, p.type, p.repeated);
      if (!isValidParsedBlkValue(parsed)) return;
      if (!p.isCustom && valuesEqual(parsed, p.value)) {
        overridesMap.delete(k);
      } else {
        overridesMap.set(k, {
          path: [...p.path], name: p.name, type: p.type, value: parsed,
          ...(p.repeated ? { repeated: true } : {}),
        });
      }
      onMutate();
    });
  }
  for (const btn of container.querySelectorAll('[data-pickwep]')) {
    const idx = Number(btn.getAttribute('data-pickwep'));
    const p = slice[idx];
    btn.addEventListener('click', () => {
      openWeaponPickerModal(p, inspected, overridesMap, onMutate);
    });
  }
  for (const btn of container.querySelectorAll('[data-editwep]')) {
    btn.addEventListener('click', () => {
      const targetBlk = btn.getAttribute('data-editwep');
      if (!targetBlk) return;
      const sel = document.getElementById('acesFileSelect');
      if (sel && ![...sel.options].some((o) => o.value.toLowerCase() === targetBlk.toLowerCase())) {
        const opt = document.createElement('option');
        opt.value = targetBlk;
        opt.textContent = targetBlk;
        sel.appendChild(opt);
      }
      if (sel) {
        const matchOpt = [...sel.options].find((o) => o.value.toLowerCase() === targetBlk.toLowerCase());
        if (matchOpt) sel.value = matchOpt.value;
      }
      loadAcesBlk(targetBlk);
    });
  }
  for (const btn of container.querySelectorAll('[data-brevert]')) {
    btn.addEventListener('click', () => {
      const p = slice[Number(btn.getAttribute('data-brevert'))];
      overridesMap.delete(paramKey(p.pathStr, p.name));
      onMutate();
    });
  }
  if (scrollEl) scrollEl.scrollTop = prevScroll;
}

function renderAcesBlkView() {
  const ovMap = acesCurrentBlkPath ? getOrCreateAcesFileMap(acesCurrentBlkPath) : new Map();
  const domain = currentDetail ? detectVehicleDomain(currentDetail.unitClass, acesCurrentBlkPath) : 'ground';
  const rules = DOMAIN_SECTION_RULES[domain] || DOMAIN_SECTION_RULES.ground;
  renderGroupedBlkExplorer({
    inspected: acesInspected,
    overridesMap: ovMap,
    rules,
    domain,
    sectionFilter: acesSectionFilter,
    setSectionFilter: (secId) => { acesSectionFilter = secId; acesPage = 0; renderAcesBlkView(); },
    searchText: document.getElementById('acesSearchInput').value,
    blockFilter: document.getElementById('acesBlockSelect').value,
    onlyMod: document.getElementById('acesOnlyModCheck').checked,
    pinMod: document.getElementById('acesPinModCheck').checked,
    pageNum: acesPage,
    allOpen: acesAllOpen,
    chipsId: 'acesSectionChips',
    containerId: 'acesSectionsContainer',
    statsId: 'acesParamStats',
    pageLabelId: 'acesPageLabel',
    prevBtnId: 'acesPrevBtn',
    nextBtnId: 'acesNextBtn',
    onMutate: () => { setDirty(true); updateModSummaryBadges(); renderAcesBlkView(); },
  });
}

function renderWpcostRawView() {
  renderGroupedBlkExplorer({
    inspected: wpInspected,
    overridesMap: draftWpcostRaw,
    rules: WPCOST_SECTION_RULES,
    domain: 'wpcost',
    sectionFilter: wpSectionFilter,
    setSectionFilter: (secId) => { wpSectionFilter = secId; wpPage = 0; renderWpcostRawView(); },
    searchText: document.getElementById('wpSearchInput').value,
    blockFilter: document.getElementById('wpBlockSelect').value,
    onlyMod: document.getElementById('wpOnlyModCheck').checked,
    pinMod: document.getElementById('wpPinModCheck').checked,
    pageNum: wpPage,
    allOpen: wpAllOpen,
    chipsId: 'wpSectionChips',
    containerId: 'wpSectionsContainer',
    statsId: 'wpParamStats',
    pageLabelId: 'wpPageLabel',
    prevBtnId: 'wpPrevBtn',
    nextBtnId: 'wpNextBtn',
    onMutate: () => { setDirty(true); updateModSummaryBadges(); renderWpcostRawView(); },
  });
}

async function saveCurrentVehicle() {
  if (!currentDetail) return;
  const acesPatches = [];
  for (const [blkPath, opMap] of draftAcesByFile.entries()) {
    if (opMap.size > 0) acesPatches.push({ targetBlk: blkPath, ops: [...opMap.values()] });
  }
  const res = await apiPost('/vehicle', {
    id: currentDetail.id,
    overrides: draftWpcost,
    wpcostRawOps: [...draftWpcostRaw.values()],
    acesPatches,
  });
  if (!res.ok) { showToast('保存失败：' + (res.error || 'unknown'), 'err'); return; }
  currentDetail.base = res.base;
  currentDetail.effective = res.effective;
  currentDetail.overrides = res.overrides;
  currentDetail.wpcostRawOps = res.wpcostRawOps || [];
  currentDetail.acesPatches = res.acesPatches || [];
  draftWpcost = { ...res.effective };
  setDirty(false);
  renderWpcostFields();
  updateModSummaryBadges();
  tuneState.clear();
  if (activeTab === 'tuning') renderTuningView();
  if (activeTab === 'commonPhys') renderCommonPhysView();
  if (activeTab === 'aces') renderAcesBlkView();
  if (activeTab === 'wpcostRaw') renderWpcostRawView();
  await loadList(false);
  showToast('已保存「' + currentDetail.nameZh + '」！共写入 ' + res.patchStats.wpcostOps + ' 条 wpcost 补丁、' + res.patchStats.acesFiles + ' 个 aces 物理补丁文件。请通过启动器重启游戏使客户端数据包全面生效。', 'ok');
}

// Quick tuning functions are loaded from /assets/tuning.js

// Event bindings
let searchTimer = null;
document.getElementById('qInput').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadList(true), 180);
});
for (const id of ['countrySelect', 'classSelect', 'rankSelect', 'onlyModCheck']) {
  document.getElementById(id).addEventListener('change', () => loadList(true));
}
document.getElementById('btnClearFilter').addEventListener('click', () => {
  document.getElementById('qInput').value = '';
  document.getElementById('countrySelect').value = '';
  document.getElementById('classSelect').value = '';
  document.getElementById('rankSelect').value = '';
  document.getElementById('onlyModCheck').checked = false;
  loadList(true);
});
document.getElementById('btnPrev').addEventListener('click', () => { if (page > 0) { page--; loadList(false); } });
document.getElementById('btnNext').addEventListener('click', () => { if ((page + 1) * pageSize < totalItems) { page++; loadList(false); } });

for (const btn of document.querySelectorAll('.tab-btn')) {
  btn.addEventListener('click', async () => {
    activeTab = btn.getAttribute('data-tab');
    for (const b of document.querySelectorAll('.tab-btn')) b.classList.toggle('active', b === btn);
    document.getElementById('tabWpcost').style.display = activeTab === 'wpcost' ? 'block' : 'none';
    document.getElementById('tabTuning').style.display = activeTab === 'tuning' ? 'block' : 'none';
    document.getElementById('tabCommonPhys').style.display = activeTab === 'commonPhys' ? 'block' : 'none';
    document.getElementById('tabAces').style.display = activeTab === 'aces' ? 'block' : 'none';
    document.getElementById('tabWpcostRaw').style.display = activeTab === 'wpcostRaw' ? 'block' : 'none';
    // Economy presets only make sense next to the economy fields
    document.querySelector('.quick-bar').style.display = activeTab === 'wpcost' ? 'flex' : 'none';
    if (!currentDetail) return;
    // Tabs share the same draft maps, so re-render already loaded views to show edits made in other tabs
    if (activeTab === 'commonPhys' || activeTab === 'tuning') {
      if (!commonBundle) await loadCommonPhysBundle();
      else if (activeTab === 'commonPhys') renderCommonPhysView();
      else renderTuningView();
    }
    if (activeTab === 'aces') {
      if (!acesInspected) await loadAcesBlk(acesCurrentBlkPath);
      else renderAcesBlkView();
    }
    if (activeTab === 'wpcostRaw') {
      if (!wpInspected) await loadWpcostRawBlk();
      else renderWpcostRawView();
    }
  });
}
document.getElementById('btnCommonToggleAll').addEventListener('click', () => { commonAllOpen = !commonAllOpen; renderCommonPhysView(); });

document.getElementById('acesFileSelect').addEventListener('change', (e) => loadAcesBlk(e.target.value));
document.getElementById('btnLoadAcesPath').addEventListener('click', () => loadAcesBlk(document.getElementById('acesManualPath').value));
document.getElementById('acesSearchInput').addEventListener('input', () => { acesPage = 0; renderAcesBlkView(); });
document.getElementById('acesBlockSelect').addEventListener('change', () => { acesPage = 0; renderAcesBlkView(); });
document.getElementById('acesOnlyModCheck').addEventListener('change', () => { acesPage = 0; renderAcesBlkView(); });
document.getElementById('acesPinModCheck').addEventListener('change', () => { acesPage = 0; renderAcesBlkView(); });
document.getElementById('acesPrevBtn').addEventListener('click', () => { if (acesPage > 0) { acesPage--; renderAcesBlkView(); } });
document.getElementById('acesNextBtn').addEventListener('click', () => { acesPage++; renderAcesBlkView(); });
document.getElementById('btnAcesToggleAll').addEventListener('click', () => { acesAllOpen = !acesAllOpen; renderAcesBlkView(); });

document.getElementById('btnAddCustomAces').addEventListener('click', () => {
  if (!acesCurrentBlkPath) return;
  const p = document.getElementById('customAcesPath').value.trim();
  const n = document.getElementById('customAcesName').value.trim();
  const t = document.getElementById('customAcesType').value;
  const v = document.getElementById('customAcesVal').value.trim();
  if (!n || !v) { showToast('请填写参数名与数值', 'err'); return; }
  const pathArr = p ? p.split('/').map((s) => s.trim()).filter(Boolean) : [];
  const parsed = parseSingleVal(v, t);
  if (!isValidParsedBlkValue(parsed)) { showToast('数值格式无效，请检查后重试', 'err'); return; }
  const ovMap = getOrCreateAcesFileMap(acesCurrentBlkPath);
  ovMap.set(paramKey(pathArr.join('/'), n), { path: pathArr, name: n, type: t, value: parsed });
  document.getElementById('customAcesName').value = '';
  document.getElementById('customAcesVal').value = '';
  setDirty(true);
  updateModSummaryBadges();
  renderAcesBlkView();
});

document.getElementById('wpSearchInput').addEventListener('input', () => { wpPage = 0; renderWpcostRawView(); });
document.getElementById('wpBlockSelect').addEventListener('change', () => { wpPage = 0; renderWpcostRawView(); });
document.getElementById('wpOnlyModCheck').addEventListener('change', () => { wpPage = 0; renderWpcostRawView(); });
document.getElementById('wpPinModCheck').addEventListener('change', () => { wpPage = 0; renderWpcostRawView(); });
document.getElementById('wpPrevBtn').addEventListener('click', () => { if (wpPage > 0) { wpPage--; renderWpcostRawView(); } });
document.getElementById('wpNextBtn').addEventListener('click', () => { wpPage++; renderWpcostRawView(); });
document.getElementById('btnWpToggleAll').addEventListener('click', () => { wpAllOpen = !wpAllOpen; renderWpcostRawView(); });

document.getElementById('btnSaveVehicle').addEventListener('click', saveCurrentVehicle);
document.getElementById('btnResetVehicle').addEventListener('click', async () => {
  if (!currentDetail) return;
  const ok = await openConfirmModal(
    '还原当前载具',
    '确定要将「' + currentDetail.nameZh + '」的所有经济与物理自定义参数还原为原版吗？',
  );
  if (!ok) return;
  const res = await apiPost('/vehicle/reset', { id: currentDetail.id });
  if (res.ok) { await selectVehicle(currentDetail.id, true); await loadList(false); showToast(lang === 'zh' ? '已还原该载具为原版参数。' : 'Vehicle reset to stock.', 'ok'); }
});

document.getElementById('btnResetAll').addEventListener('click', async () => {
  const ok = await openConfirmModal(
    lang === 'zh' ? '清空全部自定义参数' : 'Reset All Vehicles',
    lang === 'zh' ? '确定要清空所有载具的自定义修改并删除已生成的客户端增量补丁吗？此操作无法撤销。' : 'Clear all custom overrides and generated client patches? This cannot be undone.',
  );
  if (!ok) return;
  const res = await apiPost('/vehicle/reset', { all: true });
  if (res.ok) {
    setDirty(false);
    if (selectedId) await selectVehicle(selectedId, true);
    await loadList(false);
    showToast(lang === 'zh' ? '已还原全部载具参数，客户端补丁已清空。' : 'All vehicle overrides cleared.', 'ok');
  }
});

document.getElementById('presetFreeRepair').addEventListener('click', () => {
  draftWpcost.repairCostArcade = 0; draftWpcost.repairCostHistorical = 0; draftWpcost.repairCostSimulation = 0;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});
document.getElementById('presetDoubleReward').addEventListener('click', () => {
  const b = currentDetail.base;
  draftWpcost.expMul = Math.round((b.expMul || 1) * 200) / 100;
  draftWpcost.rewardMulArcade = Math.round((b.rewardMulArcade || 1) * 200) / 100;
  draftWpcost.rewardMulHistorical = Math.round((b.rewardMulHistorical || 1) * 200) / 100;
  draftWpcost.rewardMulSimulation = Math.round((b.rewardMulSimulation || 1) * 200) / 100;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});
document.getElementById('presetCheapBuy').addEventListener('click', () => {
  draftWpcost.reqExp = 0; draftWpcost.value = 1;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});
document.getElementById('presetSyncBr').addEventListener('click', () => {
  const rb = draftWpcost.economicRankHistorical ?? currentDetail.base.economicRankHistorical ?? 0;
  draftWpcost.economicRank = rb; draftWpcost.economicRankArcade = rb; draftWpcost.economicRankSimulation = rb;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});

let lastExportJsonText = '';
const exportModal = document.getElementById('exportModal');
const importModal = document.getElementById('importModal');

document.getElementById('btnExport').addEventListener('click', async () => {
  try {
    const data = await apiGet('/export');
    lastExportJsonText = JSON.stringify(data, null, 2);
    document.getElementById('exportJsonArea').value = lastExportJsonText;
    const savedEl = document.getElementById('exportSavedPath');
    savedEl.style.display = 'none';
    savedEl.textContent = '';
    exportModal.classList.add('open');
  } catch (err) {
    showToast('读取导出数据失败: ' + (err && err.message ? err.message : err), 'err');
  }
});
document.getElementById('btnExportClose').addEventListener('click', () => exportModal.classList.remove('open'));
document.getElementById('btnExportSaveDisk').addEventListener('click', async () => {
  const res = await apiPost('/export/save', {});
  if (res.ok) {
    const savedEl = document.getElementById('exportSavedPath');
    savedEl.style.display = 'block';
    savedEl.textContent = '✓ 已保存到本地文件：' + res.filePath;
    showToast('已导出备份到：' + res.filePath, 'ok');
  } else {
    showToast('保存备份文件失败: ' + (res.error || 'error'), 'err');
  }
});
document.getElementById('btnExportCopyJson').addEventListener('click', async () => {
  const area = document.getElementById('exportJsonArea');
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(lastExportJsonText);
      showToast('已复制全部 JSON 配置到剪贴板！', 'ok');
      return;
    }
  } catch {
    // Fallback to execCommand copy
  }
  area.focus();
  area.select();
  try {
    document.execCommand('copy');
    showToast('已复制全部 JSON 配置到剪贴板！', 'ok');
  } catch {
    showToast('请按 Ctrl+C 手动复制文本框中的 JSON 内容。', 'ok');
  }
});
document.getElementById('btnExportDownload').addEventListener('click', () => {
  const blob = new Blob([lastExportJsonText], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'wto-vehicle-editor-backup.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
});

async function applyImportedJsonText(rawText) {
  try {
    const res = await apiPost('/import', JSON.parse(rawText));
    if (res.ok) {
      importModal.classList.remove('open');
      await loadList(false);
      if (selectedId) await selectVehicle(selectedId, true);
      showToast('已导入 ' + res.importedCount + ' 辆载具配置！', 'ok');
    } else {
      showToast('导入失败: ' + (res.error || 'invalid'), 'err');
    }
  } catch {
    showToast('JSON 文件或文本解析失败，请检查格式。', 'err');
  }
}

document.getElementById('btnImport').addEventListener('click', () => {
  document.getElementById('importJsonArea').value = '';
  importModal.classList.add('open');
});
document.getElementById('btnImportClose').addEventListener('click', () => importModal.classList.remove('open'));
document.getElementById('btnImportPickFile').addEventListener('click', () => document.getElementById('importFile').click());
document.getElementById('btnImportApplyText').addEventListener('click', async () => {
  const txt = document.getElementById('importJsonArea').value.trim();
  if (!txt) { showToast('请先粘贴 JSON 配置内容。', 'err'); return; }
  await applyImportedJsonText(txt);
});
document.getElementById('importFile').addEventListener('change', async (ev) => {
  const file = ev.target.files[0]; if (!file) return;
  await applyImportedJsonText(await file.text());
  ev.target.value = '';
});

document.getElementById('btnLang').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  applyUiLanguage();
  loadList(false);
  if (currentDetail) {
    renderEditor();
    if (activeTab === 'tuning') renderTuningView();
    if (activeTab === 'commonPhys') renderCommonPhysView();
    if (activeTab === 'aces') renderAcesBlkView();
    if (activeTab === 'wpcostRaw') renderWpcostRawView();
  }
});

let privateWeaponsEnabled = true;
function updatePrivateWeaponsBtn() {
  const btn = document.getElementById('btnPrivateWeapons');
  if (!btn) return;
  if (lang === 'zh') {
    btn.textContent = '私有武器克隆: ' + (privateWeaponsEnabled ? '开' : '关');
  } else {
    btn.textContent = 'Private Weapons: ' + (privateWeaponsEnabled ? 'ON' : 'OFF');
  }
  btn.style.borderColor = privateWeaponsEnabled ? 'var(--ok)' : 'var(--border)';
  btn.style.color = privateWeaponsEnabled ? 'var(--ok)' : 'var(--muted)';
}
updatePrivateWeaponsBtn();

document.getElementById('btnPrivateWeapons').addEventListener('click', async () => {
  const nextVal = !privateWeaponsEnabled;
  const res = await apiPost('/settings', { privateWeapons: nextVal });
  if (res.ok) {
    privateWeaponsEnabled = Boolean(res.settings && res.settings.privateWeapons);
    updatePrivateWeaponsBtn();
    await loadList(false);
    if (currentDetail && activeTab === 'commonPhys') renderCommonPhysView();
    if (currentDetail && activeTab === 'aces') renderAcesBlkView();
    showToast(
      lang === 'zh'
        ? (privateWeaponsEnabled
          ? '已开启私有武器克隆：修改武器 BLK 时将自动克隆为本车专属文件，不影响其他载具与 AI（重启游戏生效）。'
          : '已关闭私有武器克隆：将直接修改原版武器 BLK，并自动清理冗余私有文件。')
        : (privateWeaponsEnabled ? 'Private weapon cloning enabled.' : 'Private weapon cloning disabled.'),
      'ok'
    );
  }
});

// Universal Weapon / Missile Replacement Picker Modal
const weaponPickerModal = document.getElementById('weaponPickerModal');
let wpkContext = null;
let wpkCategory = 'all';
let wpkTimer = null;

const WPK_CAT_LABELS = {
  all: '全部',
  missile: '导弹 / 火箭',
  bomb: '航弹 / 制导炸弹',
  air_gun: '机载航炮 / 机枪',
  ground: '陆战火炮',
  naval: '海战舰炮 / 鱼雷',
  pod: '吊舱 / 设备',
};

function openWeaponPickerModal(targetParam, inspected, overridesMap, onMutate) {
  const curKey = paramKey(targetParam.pathStr, targetParam.name);
  const curOv = overridesMap.get(curKey);
  const curVal = String(curOv ? curOv.value : targetParam.value || '');
  const curValNorm = curVal.trim().replace(/\\\\/g, '/').toLowerCase();

  const sameTargets = [];
  for (const p of (inspected && inspected.params ? inspected.params : [])) {
    if (p.type !== 'string' || p.repeated || p.name.toLowerCase() !== 'blk') continue;
    const ov = overridesMap.get(paramKey(p.pathStr, p.name));
    const vNorm = String(ov ? ov.value : p.value || '').trim().replace(/\\\\/g, '/').toLowerCase();
    if (vNorm && vNorm === curValNorm) sameTargets.push(p);
  }
  if (sameTargets.length === 0) sameTargets.push(targetParam);

  wpkContext = { targetParam, sameTargets, overridesMap, onMutate };
  if (curValNorm.includes('/rocketguns/')) wpkCategory = 'missile';
  else if (curValNorm.includes('/bombguns/')) wpkCategory = 'bomb';
  else if (curValNorm.includes('/groundmodels_weapons/')) wpkCategory = 'ground';
  else if (curValNorm.includes('/navalmodels_weapons/')) wpkCategory = 'naval';
  else wpkCategory = 'all';

  document.getElementById('wpkCurrent').textContent = '当前武器：' + curVal + ' （路径：' + (targetParam.pathStr || 'root') + '）';
  document.getElementById('wpkSameCount').textContent = String(sameTargets.length);
  document.getElementById('wpkReplaceAllSame').checked = sameTargets.length > 1;
  document.getElementById('wpkSearch').value = '';
  weaponPickerModal.classList.add('open');
  loadWeaponCatalogList();
  setTimeout(() => document.getElementById('wpkSearch').focus(), 40);
}

async function loadWeaponCatalogList() {
  const q = document.getElementById('wpkSearch').value.trim();
  const res = await apiGet('/weapons/catalog?q=' + encodeURIComponent(q) + '&category=' + encodeURIComponent(wpkCategory) + '&limit=150');
  if (!res.ok) return;

  const chipsEl = document.getElementById('wpkCategoryChips');
  let chipsHtml = '';
  for (const [catKey, label] of Object.entries(WPK_CAT_LABELS)) {
    const cnt = (res.counts && res.counts[catKey]) || 0;
    chipsHtml += '<span class="chip' + (wpkCategory === catKey ? ' active' : '') + '" data-wpkcat="' + catKey + '">' + esc(label) + ' (' + cnt + ')</span>';
  }
  chipsEl.innerHTML = chipsHtml;
  for (const ch of chipsEl.querySelectorAll('[data-wpkcat]')) {
    ch.addEventListener('click', () => {
      wpkCategory = ch.getAttribute('data-wpkcat') || 'all';
      loadWeaponCatalogList();
    });
  }

  document.getElementById('wpkStats').textContent = '匹配 ' + res.total + ' 项（显示前 ' + res.items.length + ' 项，点击任意武器即可替换；替换后可在上方「目标 BLK」下拉框中直接编辑该武器参数）';
  const listEl = document.getElementById('wpkList');
  if (!res.items.length) {
    listEl.innerHTML = '<div style="padding:16px;text-align:center;color:var(--muted)">未找到匹配武器，请更换关键词或切换到「全部」分类。</div>';
    return;
  }
  listEl.innerHTML = res.items.map((w) => {
    const catLabel = WPK_CAT_LABELS[w.category] || w.category;
    const locTitle = lang === 'zh' ? (w.nameZh || w.nameEn || '') : (w.nameEn || w.nameZh || '');
    const titleHtml = locTitle
      ? ('<span>' + esc(locTitle) + '</span> <span class="mono" style="color:var(--accent);font-size:11px;font-weight:400">' + esc(w.name) + '</span>')
      : ('<span class="mono" style="color:var(--accent)">' + esc(w.name) + '</span>');
    return '<div class="veh-item" data-wpkpath="' + esc(w.path) + '" style="padding:7px 10px">'
      + '<div class="veh-title"><span style="display:flex;gap:6px;align-items:baseline;flex-wrap:wrap">' + titleHtml + '</span><span class="badge" style="font-size:10px">' + esc(catLabel) + '</span></div>'
      + '<div class="veh-sub mono" style="font-size:11px">' + esc(w.path) + '</div>'
      + '</div>';
  }).join('');

  for (const row of listEl.querySelectorAll('[data-wpkpath]')) {
    row.addEventListener('click', () => {
      if (!wpkContext) return;
      const chosenPath = row.getAttribute('data-wpkpath');
      const replaceAll = document.getElementById('wpkReplaceAllSame').checked;
      const targets = replaceAll ? wpkContext.sameTargets : [wpkContext.targetParam];
      for (const p of targets) {
        const k = paramKey(p.pathStr, p.name);
        if (!p.isCustom && String(p.value || '').toLowerCase() === chosenPath.toLowerCase()) {
          wpkContext.overridesMap.delete(k);
        } else {
          wpkContext.overridesMap.set(k, { path: [...p.path], name: p.name, type: 'string', value: chosenPath });
        }
      }
      const sel = document.getElementById('acesFileSelect');
      if (sel && ![...sel.options].some((o) => o.value.toLowerCase() === chosenPath.toLowerCase())) {
        const opt = document.createElement('option');
        opt.value = chosenPath;
        opt.textContent = chosenPath + ' (新替换)';
        sel.appendChild(opt);
      }
      const jumpAfter = Boolean(document.getElementById('wpkJumpEdit') && document.getElementById('wpkJumpEdit').checked);
      weaponPickerModal.classList.remove('open');
      wpkContext.onMutate();
      if (jumpAfter) {
        if (sel) {
          const matchOpt = [...sel.options].find((o) => o.value.toLowerCase() === chosenPath.toLowerCase());
          if (matchOpt) sel.value = matchOpt.value;
        }
        loadAcesBlk(chosenPath);
        showToast('已替换为 ' + chosenPath.split('/').pop() + ' 并已跳转至该武器 BLK 编辑页！', 'ok');
      } else {
        showToast('已将 ' + targets.length + ' 处武器槽位替换为 ' + chosenPath.split('/').pop() + '（可点右侧 ✎ 或上方目标 BLK 继续微调）', 'ok');
      }
    });
  }
}

document.getElementById('btnWpkClose').addEventListener('click', () => weaponPickerModal.classList.remove('open'));
document.getElementById('wpkSearch').addEventListener('input', () => {
  clearTimeout(wpkTimer);
  wpkTimer = setTimeout(() => loadWeaponCatalogList(), 150);
});

// Vehicle Modification Diff Summary Modal
const diffModal = document.getElementById('diffModal');
document.getElementById('btnDiffClose').addEventListener('click', () => diffModal.classList.remove('open'));

function openDiffModal() {
  if (!currentDetail) return;
  document.getElementById('diffTitle').textContent = (lang === 'zh' ? '改动清单 · ' : 'Changes · ') + (lang === 'zh' ? currentDetail.nameZh : currentDetail.nameEn);
  const rows = [];
  // 1. Economy summary fields
  for (const grp of FIELD_GROUPS) {
    for (const f of grp.fields) {
      const val = draftWpcost[f.key];
      const bv = currentDetail.base[f.key];
      if (val !== undefined && (bv === undefined || Math.abs(Number(val) - Number(bv)) > 1e-6)) {
        rows.push({
          kind: 'wpcost',
          group: lang === 'zh' ? '常用经济与分房 (wpcost)' : 'Common Economy (wpcost)',
          key: f.key,
          label: (lang === 'zh' ? f.zh : f.en) + ' (' + f.key + ')',
          from: bv === undefined ? '-' : String(bv),
          to: String(val),
        });
      }
    }
  }
  // 2. wpcost raw ops
  for (const [k, op] of draftWpcostRaw.entries()) {
    rows.push({
      kind: 'wpcostRaw',
      group: 'char.vromfs.bin · config/wpcost.blk',
      key: k,
      label: ((op.path && op.path.length) ? op.path.join('/') + '/' : '') + op.name,
      from: 'stock',
      to: formatBlkVal(op.value, op.type, op.repeated),
    });
  }
  // 3. aces BLK ops
  for (const [blkPath, opMap] of draftAcesByFile.entries()) {
    for (const [k, op] of opMap.entries()) {
      rows.push({
        kind: 'aces',
        blkPath,
        group: blkPath,
        key: k,
        label: ((op.path && op.path.length) ? op.path.join('/') + '/' : '') + op.name,
        from: 'stock',
        to: formatBlkVal(op.value, op.type, op.repeated),
      });
    }
  }

  document.getElementById('diffSummaryText').textContent = lang === 'zh'
    ? ('共 ' + rows.length + ' 项自定义修改（可点击单项「↺ 还原」撤回）：')
    : (rows.length + ' custom overrides (click Revert on any item to undo):');

  const listEl = document.getElementById('diffList');
  if (rows.length === 0) {
    listEl.innerHTML = '<div style="padding:18px;text-align:center;color:var(--muted)">' + (lang === 'zh' ? '当前载具暂无改动。' : 'No overrides for this vehicle.') + '</div>';
  } else {
    let html = '';
    let lastGrp = null;
    rows.forEach((r, idx) => {
      if (r.group !== lastGrp) {
        lastGrp = r.group;
        html += '<div class="mono" style="font-size:11px;color:var(--accent);padding:6px 6px 3px;border-bottom:1px solid var(--border);margin-top:4px">' + esc(r.group) + '</div>';
      }
      html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 6px;border-bottom:1px solid rgba(42,54,71,0.45);font-size:12px">'
        + '<div style="min-width:0;flex:1"><div class="mono" style="word-break:break-all">' + esc(r.label) + '</div>'
        + '<div class="mono" style="font-size:11px;color:var(--muted)">' + esc(r.from) + ' → <span style="color:var(--ok)">' + esc(r.to) + '</span></div></div>'
        + '<button class="small danger" data-diffrev="' + idx + '">' + esc(t('revert')) + '</button>'
        + '</div>';
    });
    listEl.innerHTML = html;
    for (const btn of listEl.querySelectorAll('[data-diffrev]')) {
      btn.addEventListener('click', () => {
        const r = rows[Number(btn.getAttribute('data-diffrev'))];
        if (r.kind === 'wpcost') {
          if (currentDetail.base[r.key] === undefined) delete draftWpcost[r.key];
          else draftWpcost[r.key] = currentDetail.base[r.key];
          renderWpcostFields();
        } else if (r.kind === 'wpcostRaw') {
          draftWpcostRaw.delete(r.key);
          if (activeTab === 'wpcostRaw') renderWpcostRawView();
        } else if (r.kind === 'aces') {
          const m = draftAcesByFile.get(r.blkPath);
          if (m) m.delete(r.key);
          if (activeTab === 'aces') renderAcesBlkView();
          if (activeTab === 'commonPhys') renderCommonPhysView();
          if (activeTab === 'tuning') { tuneState.clear(); renderTuningView(); }
        }
        setDirty(true);
        updateModSummaryBadges();
        openDiffModal();
      });
    }
  }
  diffModal.classList.add('open');
}

// External browser URL copy helper
document.getElementById('btnCopyUrl').addEventListener('click', async () => {
  const fullUrl = window.location.origin + '/mods/jiabailisan.vehicle-editor/panel' + (selectedId ? ('?vehicle=' + encodeURIComponent(selectedId)) : '');
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(fullUrl);
      showToast((lang === 'zh' ? '已复制外置浏览器地址：' : 'Copied external URL: ') + fullUrl, 'ok');
      return;
    }
  } catch {
    // Fallback below
  }
  showToast((lang === 'zh' ? '请在系统浏览器打开：' : 'Open in browser: ') + fullUrl, 'ok');
});

// Batch operations modal wiring
const batchModal = document.getElementById('batchModal');
function getCurrentFilterPayload() {
  return {
    q: document.getElementById('qInput').value.trim(),
    country: document.getElementById('countrySelect').value,
    unitClass: document.getElementById('classSelect').value,
    rank: document.getElementById('rankSelect').value,
    onlyModified: document.getElementById('onlyModCheck').checked,
  };
}
document.getElementById('btnBatchModal').addEventListener('click', () => {
  const totalText = document.getElementById('listCount').textContent || '';
  document.getElementById('batchDesc').textContent = (lang === 'zh'
    ? '当前左侧筛选条件（' + totalText + '）。请选择要批量应用的操作：'
    : 'Applies to currently filtered vehicles (' + totalText + '). Choose an action:');
  batchModal.classList.add('open');
});
document.getElementById('btnBatchClose').addEventListener('click', () => batchModal.classList.remove('open'));

async function runBatchAction(action, labelZh, labelEn) {
  const filter = getCurrentFilterPayload();
  const rewardFactor = Number(document.getElementById('batchRewardFactor').value) || 2;
  const combatFactor = Number(document.getElementById('batchCombatFactor').value) || 2;
  batchModal.classList.remove('open');
  const ok = await openConfirmModal(
    lang === 'zh' ? '确认批量操作' : 'Confirm Batch Operation',
    lang === 'zh'
      ? ('确定要对当前筛选结果执行「' + labelZh + '」吗？')
      : ('Apply "' + labelEn + '" to all currently filtered vehicles?')
  );
  if (!ok) return;
  const res = await apiPost('/batch', { action, filter, rewardFactor, combatFactor });
  if (res.ok) {
    await loadList(false);
    if (selectedId) await selectVehicle(selectedId, true);
    showToast(
      lang === 'zh'
        ? ('批量操作完成，共处理 ' + res.affectedCount + ' 辆载具。')
        : ('Batch completed: ' + res.affectedCount + ' vehicles updated.'),
      'ok'
    );
  } else {
    showToast((lang === 'zh' ? '批量操作失败: ' : 'Batch failed: ') + (res.error || 'error'), 'err');
  }
}
document.getElementById('btnBatchFreeRepair').addEventListener('click', () => runBatchAction('freeRepair', '全部 0 维修费', 'Zero Repair Cost'));
document.getElementById('btnBatchCheapBuy').addEventListener('click', () => runBatchAction('cheapBuy', '1 银狮购车 / 0 研发点', '1 SL Buy / 0 RP'));
document.getElementById('btnBatchRewardMul').addEventListener('click', () => {
  const f = Number(document.getElementById('batchRewardFactor').value) || 2;
  runBatchAction('rewardMul', f + '× 银狮与研发收益倍率', f + 'x SL & RP Multipliers');
});
document.getElementById('btnBatchTurretMul').addEventListener('click', () => {
  const f = Number(document.getElementById('batchCombatFactor').value) || 2;
  runBatchAction('turretSpeedMul', '炮塔/转塔转速 ×' + f, 'Turret Traverse x' + f);
});
document.getElementById('btnBatchFireRateMul').addEventListener('click', () => {
  const f = Number(document.getElementById('batchCombatFactor').value) || 2;
  runBatchAction('fireRateMul', '装填与射速 ×' + f, 'Reload / Fire Rate x' + f);
});
document.getElementById('btnBatchBulletsMul').addEventListener('click', () => {
  const f = Number(document.getElementById('batchCombatFactor').value) || 2;
  runBatchAction('bulletsMul', '主副武器备弹量 ×' + f, 'Ammo Capacity x' + f);
});
document.getElementById('btnBatchPowerMul').addEventListener('click', () => {
  const f = Number(document.getElementById('batchCombatFactor').value) || 2;
  runBatchAction('powerMul', '发动机马力/推力 ×' + f, 'Engine Power / Thrust x' + f);
});
document.getElementById('btnBatchResetFiltered').addEventListener('click', () => runBatchAction('resetFiltered', '还原当前筛选范围内的已修改载具', 'Reset Filtered Vehicles'));

// Ctrl+S / Cmd+S quick save shortcut
window.addEventListener('keydown', (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && String(ev.key || '').toLowerCase() === 's') {
    ev.preventDefault();
    if (selectedId) {
      document.getElementById('btnSaveVehicle').click();
    }
  }
});

applyUiLanguage();

const initialVehicleParam = new URLSearchParams(window.location.search).get('vehicle');

loadList(true).then(async () => {
  if (initialVehicleParam) {
    const trimmed = initialVehicleParam.trim();
    if (trimmed) {
      await selectVehicle(trimmed, true);
    }
  }
}).catch((err) => {
  document.getElementById('listCount').textContent = (lang === 'zh' ? '加载失败: ' : 'Load failed: ') + (err?.message || err);
});
`;
}
