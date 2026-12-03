# WT-Offline 载具参数修改器 / Vehicle Parameter Editor

- Mod ID: `jiabailisan.vehicle-editor`
- Author: `Jiabailisan`
- Target: `WT-Offline` (`format: 1`, `api_version: "0.1-experimental"`, `2.61.0.*`)
- License: [AGPL-3.0](LICENSE)（`server/lib/vromfs` 与 `server/lib/blk` 复用自 [WT-Offline](https://github.com/N0VAN0M4LY/WT-Offline)）

---

## 功能列表

- 在游戏「模式选择」界面底栏添加入口按钮，通过游戏内置浏览器打开编辑面板（与 `official.map-selector` 兼容）。
- 支持按名称、ID、国家、兵种、等级（Rank I–IX）及修改状态筛选载具，支持中英文界面切换。
- **常用经济与分房权重**：修改科技树等级、街机/历史/全真/陆战对地分房权重（含 `mrank ↔ BR` 换算）、研发点、银狮/金鹰价、收益倍率、维修费及免费维修次数。
- **常用载具参数修改**：按地面载具、固定翼、直升机、水面载具分别归类常用物理与武器参数，自动关联气动 `fm/*.blk` 与主/副武器 BLK，附带单位换算与共享武器提示。
- **完整载具参数 / 完整经济分房参数**：读取 `aces.vromfs.bin` 与 `char.vromfs.bin -> config/wpcost.blk` 中的全部参数，按模块分区展示并支持搜索。
- 配置保存在独立模组存储中（不修改 `profile.blk`），自动生成客户端增量 `.blk.patch.jsonc` 补丁，支持 JSON 导入/导出、单车还原与全部还原。

## 安装与使用

1. 下载发布包 `wto-vehicle-editor.zip` 并解压，得到 `wto-vehicle-editor/` 文件夹。
2. 在 WT-Offline 启动器中打开 **「模组 › 打开模组目录」**（默认 `%APPDATA%\WTOffline Launcher\mods`），将 `wto-vehicle-editor/` 复制进去（确保路径为 `mods/wto-vehicle-editor/mod.jsonc`）。
3. 在启动器「模组」页刷新并勾选本模组，点击 **「启动游戏」**。
4. 进入游戏后打开 **「模式选择」**，点击右下角 **「载具参数修改器」** 修改并保存；客户端参数改动需退出游戏并通过启动器重新启动游戏生效。

---

## Features

- Adds a **Vehicle Editor** button in the Mode Selection screen that opens an in-game embedded browser panel (compatible with `official.map-selector`).
- Filter vehicles by name, ID, country, class, rank (Rank I–IX), or modified status, with `EN / 中文` UI toggle.
- **Common Economy & BR**: edit tech tree rank, AB/RB/SB/Ground-RB BR (`mrank ↔ BR` conversion), RP/SL/GE costs, reward multipliers, repair costs, and free repairs.
- **Common Vehicle Params**: grouped by Ground, Fixed-Wing, Helicopter, and Naval, automatically loading linked flight model (`fm/*.blk`) and weapon BLKs with unit conversions and shared-weapon indicators.
- **Full Vehicle BLK / Full `wpcost.blk`**: inspect and edit all parameters from `aces.vromfs.bin` and `char.vromfs.bin -> config/wpcost.blk` with section grouping and search.
- Saves overrides in isolated mod storage without modifying `profile.blk`, generates additive `*.blk.patch.jsonc` files automatically, and supports JSON export/import and per-vehicle or full reset.

## Installation & Usage

1. Download and extract `wto-vehicle-editor.zip` to obtain the `wto-vehicle-editor/` folder.
2. In WT-Offline Launcher, open **Mods › Open Mods Folder** (default `%APPDATA%\WTOffline Launcher\mods`) and copy `wto-vehicle-editor/` into it (`mods/wto-vehicle-editor/mod.jsonc`).
3. Refresh the Mods page, enable the mod, and launch the game.
4. Open **Mode Selection** in-game, click **Vehicle Editor**, edit parameters, and click **Save & Apply**. Restart the game via the launcher for client BLK changes to take effect.
