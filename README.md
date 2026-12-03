# WT-Offline 游戏内载具参数修改器 / In-Game Vehicle Parameter Editor

[![Mod Format](https://img.shields.io/badge/WTOffline%20Mod-format%201-e0a83b)](#)
[![API Version](https://img.shields.io/badge/API-0.1--experimental-58a6ff)](#)
[![License](https://img.shields.io/badge/License-AGPL--3.0-green)](LICENSE)

- **模组 ID**：`jiabailisan.vehicle-editor`
- **作者**：`Jiabailisan`
- **适配版本**：`WT-Offline` (`2.61.0.*`, `format: 1`, `api_version: "0.1-experimental"`)

一个专为 **WT-Offline** 打造的**游戏内可视化载具参数修改器**。无需手动解包或手写 `.blk` 补丁，直接在游戏内即可浏览与修改全游 3,000+ 载具（含 **I–IX 级**）的经济、分房权重、物理机动、火炮装填、过热冷却、热成像与导弹/干扰物数量等全部真实参数，并自动生成符合 WT-Offline 添加式叠加架构的客户端增量补丁。

---

## 核心功能

### 1. 游戏内原生入口（与官方选图器完美共存）
- 在游戏 **「模式选择」** 界面底栏右侧新增 **「载具参数修改器」** 按钮，点击直接通过游戏内置浏览器打开面板；也可在系统浏览器访问 `http://127.0.0.1:<本地服务端口>/mods/jiabailisan.vehicle-editor/panel`。
- 与官方模板模组 `official.map-selector` 零冲突共存。

### 2. 四大编辑标签页
1. **常用经济与分房权重**：
   - 支持科技树等级（I–X）、街机/历史/全真/陆战对地分房权重（内置 `mrank ↔ BR` 实时换算）、研发点、银狮/金鹰价、联队直购价、研发/银狮收益倍率、活跃时间奖励、各模式维修费与免费维修次数。
   - 内置快捷预设：**0 维修费**、**2× 收益倍率**、**1 银狮购车 / 0 研发**、**三模式 BR 同步为历史**。
2. **常用载具参数修改**（按四大载具类型自动定制，自动联合解析载具本体 + 气动 `fm/*.blk` + 主/副武器 BLK）：
   - **地面载具**：质量、马力、最大转速、变速箱主/侧减速比与齿比列表、主炮俯仰角/炮塔转速/稳定器生效时速、主/副武器装填与过热、待发弹药架补弹延迟/耗时、热成像分辨率与倍率。
   - **固定翼飞机**：引擎推力与加力、极限海拔、不可超越速度 `VNE`/马赫 `MNE`/机翼过载强度、起落架与襟翼撕裂限速、空重与燃油、机炮射速/过热/备弹、导弹与干扰物（热诱/箔条）数量。
   - **直升机**：涡轴功率/推力、最大速度与质量、机炮射速/过热/备弹、导弹与干扰物数量、光电倍率与热成像。
   - **水面载具**：主炮/副炮/防空炮装填时间与射速、最大航速、排水量、主机马力、船舵与操舰、炮塔转速与备弹。
3. **完整载具参数 (`aces.vromfs.bin`)**：
   - 直接从 `wtoffline/stock/aces.vromfs.bin` 实时解码选中载具的完整 `.blk` 参数树（含同名子块索引如 `Weapon[0]` 与多值列表如 `gearRatios/ratio`），按四大载具类型自动划分可折叠分区，支持中文/英文/修改效果全文搜索。
4. **完整经济分房参数 (`char.vromfs.bin -> config/wpcost.blk`)**：
   - 完整列出该载具在 `wpcost.blk` 中的全部原始字段（包括基础/专家/王牌成员组训练费、改装件与武器费用等）。

### 3. 人性化细节与安全机制
- **中文参数名称 + 修改效果列**：表格采用 **参数名称与字段名 ｜ 修改效果 ｜ 参数值 ｜ 操作** 四列设计，自动标注高频 `★ 常用` 字段与武器槽位身份（如 `[主炮 · 120mm]`、`[干扰物(热诱/箔条)]`）。
- **实时单位换算**：`shotFreq` 自动换算为 `秒/发` 或 `发/分`，质量自动换算为 `吨`，`FOV` 换算为 `× 倍率`，推力换算为 `kN`，襟翼限速与俯仰角直接可读化展示。
- **共享武器提醒**：对位于 `gamedata/weapons/` 下的参数标注「共享武器」警示标签，提醒修改会影响所有装备同款武器的载具。
- **未保存切换提醒 & 内嵌安全弹窗**：全页面零原生 `alert`/`confirm` 调用（杜绝战雷内置浏览器卡死），切换载具时自动提醒未保存修改。
- **双端生效与指纹保护**：
  - 独立存储于 `<dataFolder>/mods-data/jiabailisan.vehicle-editor.json`，**绝不污染玩家原版 `profile.blk`**；
  - 保存后服务端收益倍率立即生效，并仅在补丁内容变化时原子更新客户端 `.blk.patch.jsonc`（无改动时不刷新 `mtime`，避免启动器无谓重打包）；
  - 支持 JSON 备份导出/导入、单车还原与全部还原，关闭模组后客户端自动无痕还原。

---

## 安装与使用

### 安装方法
1. 从 [Releases](https://github.com/Jiabailisan/wto-vehicle-editor/releases) 下载 `wto-vehicle-editor.zip`（或克隆本仓库）。
2. 在 WT-Offline 启动器中点击 **「模组 › 打开模组目录」**（默认 `%APPDATA%\WTOffline Launcher\mods`）。
3. 将压缩包解压到 `mods/` 目录下，确保目录结构为：
   ```text
   mods/
   └─ wto-vehicle-editor/
      ├─ mod.jsonc
      ├─ client/
      └─ server/
   ```
4. 在启动器「模组」页点击 **「刷新」**，勾选 **游戏内载具参数修改器** 并点击 **「启动游戏」**。

### 使用步骤
1. 进入机库后打开 **「模式选择」**，点击右下角 **「载具参数修改器」** 按钮。
2. 在左侧搜索或按国家/兵种/等级（支持 I–IX 级）筛选并选中载具。
3. 在对应标签页修改参数，点击右下角 **「保存并应用」**。
4. **生效时机**：
   - 研发/银狮收益倍率等服务端计算参数保存后立即在当前会话生效；
   - 载具物理机动、武器装填/过热、资料卡数值、分房权重与价格等客户端参数会在**退出游戏并通过启动器再次点击「启动游戏」**时自动重建数据包生效。

---

## 注意事项

- **共享武器 BLK**：游戏内许多副武器、机枪、防空炮与导弹（`gamedata/weapons/...`）被多辆载具共用，修改此类参数会同步影响所有装备该武器的载具（面板已标注 `共享武器` 红色标签）。
- **玩家启动器「数值」页优先级**：本模组不修改 `server/tuning/`，与启动器「数值」页及绝大多数第三方模组天然兼容。

---

## English Summary

**In-Game Vehicle Parameter Editor (`jiabailisan.vehicle-editor`)** is an additive full-stack mod for **WT-Offline** (`format: 1`, `api_version: "0.1-experimental"`).

- Adds a **Vehicle Editor** button in the Mode Selection screen that opens an embedded dark-themed web panel (with `EN / 中文` toggle).
- Supports all 3,000+ vehicles (Rank I–IX) across 4 tabs: **Common Economy & BR**, **Common Vehicle Params** (tailored for Ground / Fixed-Wing / Helicopter / Naval with live unit conversions), **Full Vehicle BLK (`aces.vromfs.bin`)**, and **Full `wpcost.blk`**.
- Stores user overrides in isolated mod storage (`ctx.storage.shared()`) without touching stock `profile.blk`, and automatically generates additive `*.blk.patch.jsonc` files that the WT-Offline launcher applies on next launch.

---

## 致谢与开源许可 / Credits & License

- 本项目遵循与 [WT-Offline](https://github.com/N0VAN0M4LY/WT-Offline) 相同的 **GNU Affero General Public License v3.0 (AGPL-3.0)** 开源协议，详见 [LICENSE](LICENSE)。
- `server/lib/vromfs/` 与 `server/lib/blk/` 复用自 [WT-Offline](https://github.com/N0VAN0M4LY/WT-Offline) 仓库的 `@wto/vromfs` 与 `@wto/blk` 零依赖实现，特此致谢原项目作者与贡献者。
