# WT-Offline 载具参数修改器 / Vehicle Parameter Editor

- Mod ID: `jiabailisan.vehicle-editor`
- Author: `Jiabailisan`
- Target: `WT-Offline` (`format: 1`, `api_version: "0.1-experimental"`, `2.61.0.*`)
- License: [AGPL-3.0](LICENSE)（`server/lib/vromfs` 与 `server/lib/blk` 复用自 [WT-Offline](https://github.com/N0VAN0M4LY/WT-Offline)）

---

## 功能列表

- 提供两个游戏内入口：在「模式选择」底栏点击 **「载具参数修改器」**（与 `official.map-selector` 兼容），或在车库槽位/科技树中 **右键任意载具 ›「载具参数修改」** 直达并自动选中该载具。
- 支持按名称、ID、国家、兵种、等级（Rank I–IX）及修改状态筛选载具，支持中英文界面切换。
- **常用经济与分房权重**：修改科技树等级、街机/历史/全真/陆战对地分房权重（含 `mrank ↔ BR` 换算）、研发点、银狮/金鹰价、收益倍率、维修费及免费维修次数。
- **快速调校（按目标值）**：覆盖**陆战、固定翼、直升机、海战四大类**，支持「全部应用到草稿」与多卡片并发编辑——陆战目标前进极速、待发弹架/弹架容量、炮塔/俯仰/稳定器/射速/弹夹与两栖水上推进；固定翼与直升机推力/功率（含油耗反比例补偿与独立油耗倍率、同步分油箱容量）、VNE/MNE/过载/襟翼限速、引擎温控、`WeaponSlots` 机炮与干扰物、导弹/火箭快捷调校；海战前进/倒船极速、船舵、损管/堵漏与同款舰炮自动合并；新增 **炮弹/弹药快捷调校**（炮口初速、穿深倍率、装药、引信）与 **雷达/传感器快捷调校**（探测距离倍率、发射功率、RCS 灵敏度、扫描速率与抗地面杂波）。
- **常用载具参数与私有武器自动克隆**：按陆/空/直/海四类归类常用物理与武器参数，自动合并改装件武器副本；默认开启私有武器克隆（保留原武器名本地化，自动同步 `_default` 与完整版导弹），修改火炮/机炮/导弹/航弹 BLK 时仅对当前载具生效，不污染其他载具或 AI，还原/关闭/卸载时自动清理零残留。
- **跨车武器 / 导弹替换选择器与改动清单**：在「完整载具参数」武器 `blk` 字段旁提供 **「🔄 换武器」**（按中英文名搜索全游 4,600+ 款武器并支持「替换后立即编辑」）与 **「✎」** 一键跳转微调；顶栏 **「📋 改动清单」** 弹窗集中展示本车跨文件全部改动并支持单项还原；切换载具或关闭页面时提供 **未保存防误丢拦截（保存并切换 / 放弃并切换 / 取消）**。
- **完整载具参数 / 完整经济分房参数**：读取 `aces.vromfs.bin`（含机体、气动 FM、全部武器/导弹/航弹及雷达/RWR 传感器 BLK）及 `char.vromfs.bin -> config/wpcost.blk` 中的全部参数，按陆/空/直/海/武器/传感器六类独立词典精准分区展示，六大领域精确词典率均达 **98.5%–99.7%**，提供完整中英文双语界面与子块身份摘要标签；静态资源拆分独立缓存，热刷新更轻快。
- 支持**批量操作**（按当前筛选条件批量应用经济/分房预设与**实战性能倍率**：炮塔转速、装填射速、备弹量、动力/推力）、`Ctrl+S` 快捷保存、一键复制外置浏览器地址、CEF 安全备份导出与粘贴/文件导入、单车还原与全部还原；仓库内置零依赖 `node scripts/self-check.mjs` 自动化自检套件。

## 安装与使用

1. 下载发布包 `wto-vehicle-editor.zip` 并解压，得到 `wto-vehicle-editor/` 文件夹。
2. 在 WT-Offline 启动器中打开 **「模组 › 打开模组目录」**（默认 `%APPDATA%\WTOffline Launcher\mods`），将 `wto-vehicle-editor/` 复制进去（确保路径为 `mods/wto-vehicle-editor/mod.jsonc`）。
3. 在启动器「模组」页刷新并勾选本模组，点击 **「启动游戏」**。
4. 进入游戏后可右键任意载具点击 **「载具参数修改」**（自动选中该载具），或在 **「模式选择」** 右下角点击 **「载具参数修改器」**；修改并保存后，客户端参数改动需退出游戏并通过启动器重新启动游戏生效。

---

## Features

- Provides two in-game entry points: a **Vehicle Editor** button in Mode Selection (compatible with `official.map-selector`), and a **Vehicle Parameter Editor** item in the vehicle right-click context menu (slotbar & tech tree) that opens directly with that vehicle selected.
- Filter vehicles by name, ID, country, class, rank (Rank I–IX), or modified status, with `EN / 中文` UI toggle.
- **Common Economy & BR**: edit tech tree rank, AB/RB/SB/Ground-RB BR (`mrank ↔ BR` conversion), RP/SL/GE costs, reward multipliers, repair costs, and free repairs.
- **Quick Tuning (target values)**: covers all 4 vehicle domains (**Ground, Fixed-Wing, Helicopter, and Naval**) with Apply-All and multi-card editing — Ground mobility/ammo/turret/water jets, Aircraft & Helicopter powerplant/fuel compensation/envelope/thermal/cannons/countermeasures/missiles, Naval speed/rudder/damage control/merged turrets, plus **Shell/Ammo Quick Tuning** (muzzle velocity, penetration scale, explosive mass, fuse) and **Radar/Sensor Quick Tuning** (detection range, Tx power, RCS sensitivity, scan speed, ground clutter toggle).
- **Common Vehicle Params & Private Weapon Cloning**: grouped by domain with unit conversions and modification weapon sync; weapon/shell/missile/bomb BLK edits are automatically cloned to a vehicle-private path preserving original localized weapon names and auto-syncing `_default` missile siblings, with automatic orphan cleanup.
- **Universal Weapon Picker, Diff Summary & Unsaved Guard**: swap any weapon `blk` slot across 4,600+ weapons with bilingual search, one-click `✎` jump-to-edit, `📋 Changes` per-item revert modal, and a 3-action unsaved changes guard (Save & Switch / Discard & Switch / Cancel) plus browser close protection.
- **Full Vehicle BLK / Full `wpcost.blk`**: inspect and edit all parameters from `aces.vromfs.bin` and `wpcost.blk` with 6-domain isolated dictionaries (**98.5%–99.7%** exact coverage across Ground/Aircraft/Helicopter/Naval/Weapon/Sensor), full `EN / 中文` bilingual UI, and split cached static assets (`/assets/*.js`, `/assets/panel.css`).
- Supports **Batch Operations** (both Economy/BR presets and **Batch Combat Multipliers**: turret traverse, reload/fire rate, ammo capacity, engine power/thrust), `Ctrl+S` quick save, external browser URL copy, CEF-safe JSON export/import, and a built-in zero-dependency `node scripts/self-check.mjs` test suite.

## Installation & Usage

1. Download and extract `wto-vehicle-editor.zip` to obtain the `wto-vehicle-editor/` folder.
2. In WT-Offline Launcher, open **Mods › Open Mods Folder** (default `%APPDATA%\WTOffline Launcher\mods`) and copy `wto-vehicle-editor/` into it (`mods/wto-vehicle-editor/mod.jsonc`).
3. Refresh the Mods page, enable the mod, and launch the game.
4. In-game, right-click any vehicle and choose **Vehicle Parameter Editor** (auto-selects that vehicle), or click **Vehicle Editor** in **Mode Selection**. After clicking **Save & Apply**, restart the game via the launcher for client BLK changes to take effect.
