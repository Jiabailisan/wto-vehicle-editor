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
- **快速调校（按目标值）**：覆盖**陆战、固定翼、直升机、海战四大类**，支持「全部应用到草稿」与多卡片并发编辑——陆战目标前进极速（反算主减速比/最高转速与各挡极速）、待发弹架/弹架容量（联动 `wpcost` 弹链上限）、炮塔/俯仰（同步 `limitsTable`）/稳定器/射速/弹夹与两栖水上推进；固定翼与直升机推力/功率（同步增压器各级、自动反比例补偿 `Mode*/ConsumptionMult` 油耗与独立「油耗倍率」、同步分油箱容量）、VNE/MNE/过载（自动换算 G 值）/襟翼限速、引擎温控、`WeaponSlots` 机炮与热诱/箔条干扰物、导弹/火箭快捷调校（射程/过载/装药/引信/导引头）；海战前进/倒船极速（自动换算 km/h 与节 kn 并联动加速曲线）、船舵、损管/堵漏/破口门槛与同款舰炮自动合并联动。
- **常用载具参数与私有武器自动克隆**：按陆/空/直/海四类归类常用物理与武器参数，自动合并改装件（如烟雾弹）携带的武器副本同步修改；默认开启私有武器克隆，修改火炮/机炮/导弹/航弹 BLK 时自动为当前载具克隆专属私有文件并重定向引用（兼容 `WeaponSlots` 与老式 `weaponPresets`），不污染其他载具或 AI，还原/关闭/卸载时自动清理零残留。
- **跨车武器 / 导弹替换选择器与改动清单**：在「完整载具参数」武器 `blk` 字段旁提供 **「🔄 换武器」**（按中英文名搜索全游 4,600+ 款武器并支持「替换后立即编辑」）与 **「✎」** 一键跳转微调；顶栏 **「📋 改动清单」** 弹窗集中展示本车跨文件全部改动并支持单项还原。
- **完整载具参数 / 完整经济分房参数**：读取 `aces.vromfs.bin`（含机体、气动 FM、全部武器/导弹/航弹及雷达/RWR 传感器 BLK）及 `char.vromfs.bin -> config/wpcost.blk` 中的全部参数，按陆/空/直/海/武器/传感器六类精准分区展示，提供全游 98%+ 上下文中文参数释义、子块身份摘要标签与「已修改置顶」开关。
- 支持**批量操作**（按当前筛选条件一键 0 维修费、自定义收益倍率、1 银狮购车/0 研发、批量还原）、`Ctrl+S` 快捷保存、一键复制外置浏览器地址、CEF 安全备份导出（直存 `backups/` 目录或复制 JSON）与粘贴/文件导入、单车还原与全部还原；所有配置保存在独立模组存储中（不修改 `profile.blk`），自动生成客户端增量 `.blk.patch.jsonc` 补丁。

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
- **Quick Tuning (target values)**: covers all 4 vehicle domains (**Ground, Fixed-Wing, Helicopter, and Naval**) with Apply-All and multi-card editing — Ground top speed, ammo racks (`wpcost` belt limits), turret/elevation (`limitsTable`), stabilizer, RoF/magazine & amphibious water jets; Aircraft & Helicopter thrust/power (auto-scales `Compressor/Power*`, `Mode*/ConsumptionMult` fuel compensation + explicit fuel burn scale, and internal `tank*_capacity`), VNE/MNE/G-load, thermal, `WeaponSlots` cannons & countermeasures, and missile/rocket cards (range/G-load/warhead/proxy fuse/seeker); Naval speed (`m/s ↔ km/h & kn` + acceleration curves), rudder, damage control/breaches, and auto-merged identical naval turrets.
- **Common Vehicle Params & Private Weapon Cloning**: grouped by Ground, Fixed-Wing, Helicopter, and Naval with unit conversions; weapon copies carried by modifications (e.g. smoke grenades) are merged into their main weapon and edited together; weapon/shell/missile/bomb BLK edits are automatically cloned to a vehicle-private path (supporting both `WeaponSlots` and legacy `weaponPresets`) so other vehicles and AI sharing the same weapon remain unaffected, with automatic orphan cleanup.
- **Universal Weapon Picker & Diff Summary**: swap any weapon `blk` slot across 4,600+ weapons with bilingual search, one-click `✎` jump-to-edit (or auto-jump after swap), and a `📋 Changes` diff modal listing all overrides across files with per-item revert.
- **Full Vehicle BLK / Full `wpcost.blk`**: inspect and edit all parameters from `aces.vromfs.bin` (unit hull, FM, weapons/ordnance, and radar/RWR sensors) and `char.vromfs.bin -> config/wpcost.blk`, with 6-domain section grouping (Ground / Aircraft / Helicopter / Naval / Weapon / Sensor), smart sub-block labels, pin-modified toggle, and 98%+ context-aware descriptions.
- Supports **Batch Operations** (zero repair, custom reward multiplier, 1 SL / 0 RP, and batch reset on filtered vehicles), `Ctrl+S` quick save, external browser URL copy, CEF-safe JSON export (`backups/` disk save or clipboard) & paste/file import, and per-vehicle or full reset, stored in isolated mod storage without modifying `profile.blk`.

## Installation & Usage

1. Download and extract `wto-vehicle-editor.zip` to obtain the `wto-vehicle-editor/` folder.
2. In WT-Offline Launcher, open **Mods › Open Mods Folder** (default `%APPDATA%\WTOffline Launcher\mods`) and copy `wto-vehicle-editor/` into it (`mods/wto-vehicle-editor/mod.jsonc`).
3. Refresh the Mods page, enable the mod, and launch the game.
4. In-game, right-click any vehicle and choose **Vehicle Parameter Editor** (auto-selects that vehicle), or click **Vehicle Editor** in **Mode Selection**. After clicking **Save & Apply**, restart the game via the launcher for client BLK changes to take effect.
