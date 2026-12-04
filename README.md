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
- **快速调校（按目标值）**：覆盖**陆战、固定翼、直升机、海战四大类**，直接输入想要的结果并实时预览将写入的改动——陆战目标前进极速（反算主减速比/最高转速与各挡极速）、待发弹架/弹架容量（联动 `wpcost` 弹链携带上限）、炮塔/俯仰（同步 `limitsTable`）/稳定器/射速/装填/弹夹与两栖水上推进；固定翼与直升机推力/功率（同步增压器各级）、空重/内油、VNE/MNE/过载（牛顿自动换算 G 值）/起落架与襟翼限速、引擎耐热倍率与过热持续/冷却时间；海战舰船前进/倒船极速（m/s 自动换算 km/h 与节 kn，联动加速曲线）、马力、船舵面积与舵角、损管效率、堵漏速率与最小破口口径（mm）及舰炮调校。
- **常用载具参数与私有武器自动克隆**：按陆/空/直/海四类归类常用物理与武器参数，自动合并改装件（如烟雾弹）携带的武器副本同步修改；默认开启私有武器克隆，修改火炮/机炮/导弹/航弹 BLK 时自动为当前载具克隆专属私有文件并重定向引用（兼容 `WeaponSlots` 与老式 `weaponPresets`），不污染其他载具或 AI，还原/关闭/卸载时自动清理零残留。
- **跨车武器 / 导弹替换选择器**：在「完整载具参数」的武器 `blk` 字段旁提供「🔄 换武器」按钮，支持按中英文名搜索全游 4,600+ 款导弹、航弹、航炮、陆战炮、舰炮与吊舱并一键批量替换同款槽位，替换后可直接继续微调新武器的私有克隆参数。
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
- **Quick Tuning (target values)**: covers all 4 vehicle domains (**Ground, Fixed-Wing, Helicopter, and Naval**) with live previews — Ground top speed (derives final drive / max RPM & per-gear speeds), ammo rack / ready-rack distribution (syncs `wpcost` belt limits), turret/elevation (`limitsTable`-aware)/stabilizer/RoF/magazine & amphibious water jets; Aircraft & Helicopter thrust/power (with proportional `Compressor/Power*` scaling), mass/fuel, VNE/MNE/G-load (`CritOverload` N ↔ G)/gear & flaps limits, and engine thermal/overheat scaling; Naval forward/reverse speed (`m/s ↔ km/h & kn` with `speedToTime` curve scaling), horsepower, rudder area/deflection, damage control, breach repair, min breach caliber (`mm`), and naval turrets.
- **Common Vehicle Params & Private Weapon Cloning**: grouped by Ground, Fixed-Wing, Helicopter, and Naval with unit conversions; weapon copies carried by modifications (e.g. smoke grenades) are merged into their main weapon and edited together; weapon/shell/missile/bomb BLK edits are automatically cloned to a vehicle-private path (supporting both `WeaponSlots` and legacy `weaponPresets`) so other vehicles and AI sharing the same weapon remain unaffected, with automatic orphan cleanup.
- **Universal Weapon / Missile Replacement Picker**: swap any weapon `blk` slot across 4,600+ weapons/missiles/bombs/guns with bilingual search and batch same-slot replacement, seamlessly integrated with private weapon cloning.
- **Full Vehicle BLK / Full `wpcost.blk`**: inspect and edit all parameters from `aces.vromfs.bin` (unit hull, FM, weapons/ordnance, and radar/RWR sensors) and `char.vromfs.bin -> config/wpcost.blk`, with 6-domain section grouping (Ground / Aircraft / Helicopter / Naval / Weapon / Sensor), smart sub-block labels, pin-modified toggle, and 98%+ context-aware descriptions.
- Supports **Batch Operations** (zero repair, custom reward multiplier, 1 SL / 0 RP, and batch reset on filtered vehicles), `Ctrl+S` quick save, external browser URL copy, CEF-safe JSON export (`backups/` disk save or clipboard) & paste/file import, and per-vehicle or full reset, stored in isolated mod storage without modifying `profile.blk`.

## Installation & Usage

1. Download and extract `wto-vehicle-editor.zip` to obtain the `wto-vehicle-editor/` folder.
2. In WT-Offline Launcher, open **Mods › Open Mods Folder** (default `%APPDATA%\WTOffline Launcher\mods`) and copy `wto-vehicle-editor/` into it (`mods/wto-vehicle-editor/mod.jsonc`).
3. Refresh the Mods page, enable the mod, and launch the game.
4. In-game, right-click any vehicle and choose **Vehicle Parameter Editor** (auto-selects that vehicle), or click **Vehicle Editor** in **Mode Selection**. After clicking **Save & Apply**, restart the game via the launcher for client BLK changes to take effect.
