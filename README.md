# WT-Offline 载具参数修改器 / Vehicle Parameter Editor

- Mod ID: `jiabailisan.vehicle-editor`
- Version: `1.7.1`
- Author: `Jiabailisan`
- Target: `WT-Offline` (`format: 1`, `api_version: "0.1-experimental"`, `2.61.*` / `2.63.*`)
- License: [AGPL-3.0](LICENSE)（`server/lib/blk`、`server/lib/vromfs` 源自 [WT-Offline](https://git.wto-project.net/Sh3ll_in_Sh3ll/WT-Offline) 的 `packages/blk/src` 与 `packages/vromfs/src`，以 AGPL-3.0-or-later 发布，并包含本地边界校验与解压上限加固）

---

## 功能列表

### 入口、3D 装甲编辑器、改装码与多方案管理
- **游戏内右键入口 + 一键拉起系统外部浏览器**：在车库槽位/科技树中 **右键任意载具 ›「载具参数修改」** 在游戏内置浏览器打开并自动选中该载具；顶栏点击 **「通过外部浏览器打开」** 或 **「🛡 3D 装甲」** 将直接拉起系统默认外部浏览器（Chrome/Edge）并直达当前载具页面。
- **内置原生 3D 装甲与防护分析编辑器（`🛡 3D 装甲`）**：随 Mod 附带 Windows 原生单文件 `tools/wto-armor-editor.exe` 与 Linux 原生 `tools/wto-armor-editor`（零外部依赖），点击面板顶栏 **「🛡 3D 装甲」** 自动静默拉起并在外部浏览器打开当前载具：
  - 直接解析游戏原生 `.grp` 资产，完整支持陆战/海战/空战/直升机的**装甲透视、防护分析、X 光内构、外观高模（含 3D 履带）与混合叠加**五大视图；
  - 支持点击 3D 装甲板持续脉冲高亮并实时修改厚度/材质/KE·CE 等效系数/体积装甲/ERA 参数，一键保存到 Mod 同步补丁；
  - 支持 **💥 中心扩散（爆炸视图，`E`）**、**三轴剖面裁剪**、**⇄ 对称装甲同选 (`M`)**、**名义/等效热力图切换**、**100 步撤销重做 (`Ctrl+Z`/`Ctrl+Y`)** 与右上角 **⏻ 退出后台服务**；
  - **游戏同款防护分析**：内置陆/海/空 15 款代表弹种 + 自定义穿深/口径 + 读取任意敌方载具真实主炮炮弹，支持 0~3000m 距离衰减、跳弹/碾压/串联破 ERA 判定、3D 弹道与车内破片锥、乘员阵亡统计、弹药架殉爆提示与 3D 红/橙内构高亮，修改装甲后实时重算弹道。
- **紧凑分享改装码 (`WTO1:...`) 与智能导入导出**：单车或全量方案均支持一键生成高压缩率 `WTO1:...` 改装码及群聊友好摘要卡片（支持自定义备注）；导入时支持粘贴纯改装码、整段带标题的群聊消息、原始 JSON 或拖放文件，自动解析预览受影响载具与覆盖提醒，并支持 **合并导入 / 覆盖导入** 切换。
- **多维筛选与排序**：支持按关键词（ID/中英文名）、国家、兵种、科技树等级（Rank I–X）、**BR 权重区间（最小/最大）** 与修改状态筛选，支持默认 / 权重升序 / 权重降序 / 已修改置顶排序；完整 `EN / 中文` 双语切换。
- **多配置方案管理（`🗂 方案`）与全局参数页（`🌐 全局参数`）**：支持新建、克隆、切换、重命名与删除多套独立调参方案；顶栏独立提供 **「🌐 全局参数」** 工作区，收录 `aces.vromfs.bin` / `char.vromfs.bin` 共 **211 个全游全局文件**（5 大分类：`explosive.blk`、`armor_classes.blk`、`secondary_shatter_presets.blk`、`ricochet*.blk`、`slope_effect.blk`、`gameparams.blk`、`crew_skills.blk`、`warpoints.blk`、`modifications.blk`、`rank.blk`、2 个 `templates/inf` 步兵 ECS 模板与全部 179 个 `projectile_types/*.blk` 弹种预设，并支持打开任意自定义全局路径）。
- **同型载具一键复制（`📋 复制给其他载具`）与单车分享（`📤 分享本车`）**：可将当前载具的 `wpcost` 与 `aces` 修改一键复制到另一辆载具（自动智能重映射车体与气动 `fm/` BLK 路径），也支持单车 `WTO1:...` 改装码与 JSON 导出导入。

### 五大编辑视图（由浅入深；步兵单位的枪械与弹药并入前三项）
1. **快速调校**（默认页）：覆盖**陆战、固定翼、直升机、海战与步兵**的调校卡片，支持「全部应用到草稿」与多卡片并发编辑：
   - **陆战**：传动极速/马力/最高转速、待发弹架与自动装弹机容量（联动总备弹与 `wpcost` 弹链上限）、炮塔转速/俯仰（自动同步 `limitsTable` 与改装件武器副本）/稳定器/射速/弹匣、两栖喷水推进与水阻。
   - **固定翼与直升机**：推力/功率/空重/内油（含油耗反比例补偿、独立油耗倍率与分油箱同步）、VNE/MNE/过载 G 值/襟翼起落架限速、发动机温控、`WeaponSlots` 机炮与热诱/箔条干扰物、导弹/火箭调校。
   - **海战**：前进/倒船极速（同步 `speedToTime` 加速曲线）、马力/船舵、损管效率/堵漏速率/最小破口口径/抗横倾/沉没时间、同款舰炮自动合并。
   - **通用武器与航电**：**炮弹/弹药调校**（炮口初速、穿深倍率、装药、引信）与 **雷达/传感器调校**（探测距离倍率、发射功率、目标 RCS 基准、扫描速率与关闭地面杂波）。
2. **常用载具参数修改**：按陆军、固定翼、直升机、海军与步兵提供专用分组；步兵另有单位自身配置与枪械/弹药分组。支持**页内实时搜索**、**数值相对数学运算**（`*2`、`/1.5`、`+100`、`-=10`，同时保护普通负数），并内置 **「武器挂载与跨车替换」**（4,600+ 款武器 `🔄 换武器`）与 **「雷达 / 传感器挂载与替换」**（626 款传感器 `📡 换传感器`、`+ 加装新传感器` 与固定翼/直升机一键 `+ 添加干扰物对抗系统`），陆军另有 **「主动防护系统（APS）」** 分组与一键 `+ 一键加装主动防护系统（APS）`（Trophy 式硬杀伤，挂在主炮炮塔节点上，实验功能）。同名字段自动标注所在档位/模块（如 Load0、LeftModule）。
3. **常用经济分房参数修改**：修改科技树等级、街机/历史/全真/陆战对地分房权重（`mrank ↔ BR` 自动换算）、研发点、银狮/金鹰价格、收益倍率、维修费与免费维修次数，提供 4 个顶部经济快捷预设，保存后服务端收益实时生效。
4. **完整载具参数修改**：读取并编辑 `aces.vromfs.bin`（车体、气动 FM、武器/导弹/航弹、挂架容器、雷达/传感器）全部参数，支持自定义新增字段（含 `多值列表` `repeated: true` 与全 BLK 类型）、自然数字逐段排序、**「以原始格式编辑」**（不格式化原文，切回表格实时同步高亮预览并支持叠加微调）与单键还原。
5. **完整经济分房参数修改**：直接浏览并编辑 `char.vromfs.bin -> config/wpcost.blk` 下该载具的完整参数，同样支持 **「以原始格式编辑」** 与表格实时联动。
> **步兵单位（`exp_human`）没有单独的枪械页签**：选中步兵后，上面「快速调校 / 常用载具参数修改 / 完整载具参数修改」三个页签里直接出现该单位的主武器与弹种，文案与分区全部取自步兵枪械域（不再借用火炮措辞）。枪械与弹药不再有两处可改同一字段，避免互相覆盖。
>   - **快速调校**：3 张卡片共 22 项——射速（按发/分填写，自动换算引擎的发/秒）、单发后坐力、后坐残留比例、散布总倍率、基础散布角、标准/战术/快速装填，初速、弹丸质量、穿深倍率、伤害倍率（等比缩放 HitPower 各距离节点）、有效/最大射程，惯性质量、举枪/收枪时间、开镜速度、照门基线、瞄具倍率、归零距离、枪重。
>   - **常用载具参数修改**：按「射击节奏 / 后坐力 / 散布与瞄具 / 举枪惯性与负重 / 枪械侧伤害倍率 / 弹药初速质量气动 / 弹药穿深与距离伤害曲线」7 个分区精选字段，支持相对数学运算与单项还原。
>   - **完整载具参数修改**：目标 BLK 下拉框顶部提供「步兵枪械（本单位）」「步兵弹药（本单位）」两项，显示服务端允许私有化编辑的枪械根字段与该弹种支持的弹药字段；这不是全部共享 ECS 模板字段的编辑授权。
>   - **保存**仍走既有私有化写入：`<枪械>__ve_<单位>`（`_use` 继承原版枪械模板，只覆写改动字段）+ `<枪械>__ve_<单位>_item`（引擎按「枪械模板名 + `_item`」派生机库/世界物品模板，缺了它机库会报 `Can't find template ...` 并建不出展示实体）+ `<单位>_ve_unit`（只替换主武器槽）+ 私有弹药 BLK 并重定向 `gun__shells`，与单位 BLK 改动一同保存；**其他步兵、AI 步兵与全局模板均不受影响**。「还原当前载具 / 全部还原」会一并清理这些产物，无孤儿残留。旧版「步兵枪械（按单位）」页签保存过的改动会被三个页签原样读出，不丢数据、可还原。

### 安全隔离、本地化与工具链
- **AI 原版副本与分房权重双隔离（`AI 原版隔离`）**：默认开启。修改物理/武器/传感器 BLK（含原始格式编辑）自动克隆原版 `<id>__wto_ai` 副本（不写入科技树与商店）；修改分房权重（`economicRank*`）时自动按原版权重窗口过滤 AI 匹配池——**无论大改性能还是调整权重，AI 均保持原版性能与正确分房**（重启游戏生效）。
- **AI 副本沿用原单位名称（全语言）**：克隆的 `<id>__wto_ai` 名称词条（`_shop` / `_0` / `_1` / `_2`）按原单位名称实际所在的本地化表整行复制——载具在 `lang/units.csv`、步兵在 `lang/inf.csv`——并保留全部语言列，与原单位同名；原版查不到名称时才回退为内部 id。
- **私有武器自动克隆（含 2 级容器）**：默认开启。修改共享武器或 `containers/` 挂架容器时自动克隆为当前载具专属私有文件（保留原武器本地化名、自动同步 `_default` 导弹），不污染其他载具与 AI，还原/关闭时自动清理零残留。
- **10 域模块化中英双语词典**：独立拆分经济、陆战、固定翼、直升机、舰艇、武器、传感器、全局、步兵单位与步兵枪械 10 大词典，按载具领域与父级块动态消歧（明确区分 APFSDS 穿甲弹芯与脱落弹托外壳）。在真实客户端固定样本中，10 个域的参数行与去重上下文在中英文下具备专用说明（非通用兜底文案）的比例均 **≥99.5%**；无法从数据或消费代码确认的单位与作用，界面中明确标注“待确认 / unconfirmed”。**步兵枪械域**独立于载具武器域（同名字段按步兵语义翻译：gun__recoilAmount 是抬枪弧度、gun__recoilControlMult 是压枪后残留偏移、speed / mass / caliber 是弹匣里那颗子弹），按射击节奏、后坐与枪口跳动、散布与精准、两脚架与依托、瞄准瞄具与操控、装填弹匣与供弹、弹道初速与气动、伤害穿深与后效、AI 交战行为、手雷火箭与后喷、单位模板与武器槽、动作姿态与挂点、音效与特效、模板结构与继承 14 个分区展示，469 条中英词条键集合一一对齐。
- **修改总览与补丁预览（`📋 改动清单`）**：汇总全部跨文件修改并展示真实原版对比（`原值 → 改值`），支持切换预览实际下发给客户端的 `.patch.jsonc` 补丁 JSON 与单项还原；切换载具或关闭页面时提供未保存防误丢拦截。
- **按内容哈希的静态资源缓存**：`panel.css`、`i18n.js`、`tuning.js`、`app.js` 的 `?v=` 改为所服务字节的 SHA-256 前缀，前端一改即自动失效（此前靠人工改版本号，一旦漏改就会让浏览器继续用缓存的旧 `app.js`，新功能看起来像没生效）；带哈希的地址按不可变资源长缓存。
- **批量操作与工程保障**：支持按筛选条件（含 BR 区间）批量调整经济/分房预设与实战性能倍率、`Ctrl+S` 快捷保存、原版基线读取防存档污染、本地写接口 CSRF 校验、原子写入与内置零依赖 `node scripts/self-check.mjs` 自动化自检套件。
- **原版数据包不可读时安全跳过**：无法打开 `wtoffline/stock/aces.vromfs.bin` 或 `char.vromfs.bin` 时不再写入/删除任何客户端补丁（否则启动器会因目标文件不存在而整包打包失败），保留上次产物、在日志与面板明确提示，原版包恢复后自动重试；补丁写入改为「先算后写、失败回滚」，单条异常不会留下写了一半的数据包目录。
- **启动钩子失败只降级不中断**：钩子内的异常（含补丁同步失败）记录为错误并通过 `/status`、`/api/vehicles` 与面板提示「模组功能降级」，服务端继续启动，不会静默当作成功。
- **步兵（`exp_human`）支持范围**：可编辑步兵单位的 `wpcost` 经济/分房与 `gamedata/units/humans/*.blk` 单位参数（移动、体力、视野、武器操控、`DamageParts` 等），并为 AI 生成原版克隆；枪械与弹药数值在**既有的三个参数页签**中按单位隔离编辑（不再有独立页签）：玩家单位走私有 `<枪械>__ve_<单位>` / `<单位>_ve_unit` 模板与私有弹药克隆，AI 单位走 `<单位>__wto_ai` + `<单位>__wto_ai_unit` 沿用原版枪械模板，二者互不影响。「全局参数」页的 2 个 `templates/inf` 模板仍是全局编辑入口（对所有单位与 AI 生效），文案已明确标注「全局」。
- **步兵模组加载顺序（`load_after`）**：`mod.jsonc` 声明 `"load_after": ["jiabailisan.infantry", "local.wto-infantry-techtree"]`，即 **步兵模组必须先于本模组加载**，本模组才能把 AI 步兵名单重定向到原版克隆。原因：本模组在 `onCataloguesReady` 包装 `BattleMatchmaker.enqueue`，把名单里被玩家改过的单位换成原版 `<id>__wto_ai`；若步兵模组后加载，它的包装会叠在本模组之上，`customBots.humans`（步兵小队名单）在本模组返回之后才被填入，于是 **AI 步兵拿到了玩家改过的枪**（实测现象）。步兵模组先加载时本模组的包装位于最外层，能看到完整名单并完成重定向。启动器（WT-Offline）对 `load_after` 中未安装的 id 只视为提示，不报错、不阻止加载。

## 安装与使用

1. 下载发布包 `wto-vehicle-editor.zip` 并解压，得到 `wto-vehicle-editor/` 文件夹。
2. 在 WT-Offline 启动器中打开 **「模组 › 打开模组目录」**（默认 `%APPDATA%\WTOffline Launcher\mods`），将 `wto-vehicle-editor/` 复制进去（确保路径为 `mods/wto-vehicle-editor/mod.jsonc`）。
3. 在启动器「模组」页刷新并勾选本模组，点击 **「启动游戏」**。
4. 进入游戏后在车库槽位或科技树中右键任意载具点击 **「载具参数修改」**（自动选中该载具）；在面板顶部可点击 **「通过外部浏览器打开」** 或 **「🛡 3D 装甲」** 直接拉起系统默认浏览器与 3D 装甲编辑器。修改并保存后，服务端收益立即生效，客户端 BLK 与 AI 原版副本改动需退出游戏并通过启动器重新启动游戏生效。

---

## Features

### Entry Points, 3D Armor Editor, Tune Codes & Multi-Profile Management
- **In-Game Context Menu Entry + Direct External Browser Launch**: right-click any vehicle in slotbar/tech tree › **Vehicle Parameter Editor** to open in the in-game browser with that vehicle pre-selected; clicking **Open in External Browser** or **🛡 3D Armor** launches your OS default browser directly onto the current vehicle.
- **Bundled Native 3D Armor & Protection Analysis Editor (`🛡 3D Armor`)**: ships both Windows (`tools/wto-armor-editor.exe`) and Linux (`tools/wto-armor-editor`) standalone binaries with embedded offline Three.js assets, auto-launched silently when clicking **🛡 3D Armor**:
  - Reads native `.grp` assets directly across ground, naval, aircraft, and helicopters with **Armor, Protection Analysis, X-Ray, Exterior High-Poly (with 3D tracks), and Hybrid** views;
  - Persistent pulsing selection highlight, radial **Exploded View (`E`)**, 3-axis cutaway clipping, **Symmetric Selection (`M`)**, **Nominal/Effective** heatmap toggle, 100-step **Undo/Redo (`Ctrl+Z`/`Ctrl+Y`)**, and graceful **⏻ Shutdown** button;
  - **In-Game-Style Protection Analysis**: 15 built-in ground/naval/air shells + custom shell + real attacker vehicle cannon loader, 0–3000m range falloff, ricochet/overmatch/tandem ERA modeling, 3D trajectory & spall cone, crew casualty & ammo detonation report, glowing damaged internal modules, and live re-simulation as you edit armor.
- **Compact Share Tune Codes (`WTO1:...`) & Smart Import**: compressed single-vehicle or full-profile share codes with optional notes and chat-friendly summary cards; import automatically extracts `WTO1:...` codes from full chat messages or accepts JSON/drag-drop files with live preview and **Merge / Replace** modes.
- **Multi-Dimensional Filtering & Sorting**: filter by keyword, country, class, rank (Rank I–X), **BR range (min/max)**, and modified status; sort by default, BR ascending/descending, or modified first; full `EN / 中文` bilingual UI.
- **Multi-Profile Presets (`🗂 Profile`) & Global Parameters (`🌐 Global BLKs`)**: create, clone, switch, rename, and delete independent profiles; top-bar **Global BLKs** workspace exposes **211 game-wide BLK files** across `aces.vromfs.bin` and `char.vromfs.bin` (5 categories: `explosive.blk`, `armor_classes.blk`, `secondary_shatter_presets.blk`, `ricochet*.blk`, `slope_effect.blk`, `gameparams.blk`, `crew_skills.blk`, `warpoints.blk`, `modifications.blk`, `rank.blk`, 2 infantry ECS templates under `templates/inf`, plus all 179 `projectile_types/*.blk` presets and custom paths).
- **Copy Vehicle Config & Single-Vehicle Share**: copy `wpcost` + `aces` edits to another vehicle with automatic unit/FM BLK path remapping, or export/import compact `WTO1:...` tune codes and JSON.

### Five Editor Tabs (From Simple to Raw; a soldier's gun and ammo live in the first three)
1. **Quick Tuning** (default): 13 target-value tuning cards across **Ground, Fixed-Wing, Helicopter, Naval**, plus **Shell/Ammo** and **Radar/Sensor** cards, with Apply-All and multi-card editing.
2. **Common Vehicle Params**: curated high-impact parameters per domain (non-cannon weapons filtered out), featuring **in-tab search**, **relative math expressions** (`*2`, `/1.5`, `+100`, `-=10`), **Weapon Replacement** (`🔄 Swap` across 4,600+ weapons), and **Radar/Sensor Mounts & Replacement** (`📡 Swap Sensor` across 626 sensors, `+ Add Sensor`, and 1-click `+ Add Countermeasure System` for aircraft/helicopters); ground vehicles also get an **Active Protection System (APS)** group with a 1-click `+ Add Active Protection System (APS)` (Trophy-style hard-kill mounted on the main turret node, experimental). Rows sharing a label show their tier/module (e.g. Load0, LeftModule).
3. **Common Economy & BR**: edit rank, AB/RB/SB/Ground-RB BR (`mrank ↔ BR`), RP/SL/GE costs, reward multipliers, repair costs, and free repairs with 4 quick presets and live server sync.
4. **Full Vehicle BLK**: inspect and edit all `aces.vromfs.bin` files (unit, FM, weapons, containers, sensors) with custom fields (including `repeated` multi-value lists), natural segment sorting, **Edit Raw BLK** mode (verbatim without reformatting, live-synced back to table preview with stacked editing), and per-field revert.
5. **Full `wpcost.blk`**: inspect and edit all `wpcost.blk` parameters for the selected vehicle, also supporting **Edit Raw BLK** mode with live table preview.
> **Infantry units (`exp_human`) have no separate gun tab.** Selecting a soldier shows its primary weapon and round inside the same three parameter tabs, worded and sectioned by the infantry weapon domain (no more cannon terminology):
>   - **Quick Tuning**: 3 cards, 22 fields — rate of fire (entered in rounds/min, converted to the engine's rounds/s), recoil per shot, recoil left on the aim point, spread multiplier, base spread angle, standard/tactical/quick reload, muzzle velocity, bullet mass, penetration multiplier, damage multiplier (scales every HitPower node), effective/maximum range, inertia mass, equip/holster time, ADS speed, sight radius, magnification, zeroing distance and weapon weight.
>   - **Common Vehicle Params**: curated fields in 7 sections (rate of fire & reload, recoil, spread & sights, handling/inertia/weight, gun-side damage multipliers, ammo velocity/mass/drag, ammo penetration & damage falloff) with relative math and per-field revert.
>   - **Full Vehicle BLK**: the target-BLK drop-down gains **Infantry Gun (this unit)** and **Infantry Ammo (this unit)**, exposing every gun field (33) and bullet field (32–33) the unit page may privatise.
>   - **Saving** reuses the existing isolation: `<gun>__ve_<unit>` (a `_use` child of the stock gun overriding only edited fields) + `<gun>__ve_<unit>_item` (the engine derives a gun's hangar / in-world item variant by appending `_item` to the template name, so a private gun without that sibling logs `Can't find template ...` and the hangar cannot create the display entity) + `<unit>_ve_unit` (primary slot only) + a private bullet BLK with `gun__shells` redirected, written together with the unit BLK edit — **every other unit, AI infantry and the global templates stay untouched**. "Reset current vehicle" / "Reset all" removes all of it. Edits saved by the old "Infantry Weapon (per unit)" tab are read back by these tabs unchanged, so nothing is lost and everything can be reverted.

### Isolation, Localization & Reliability
- **AI Stock-Clone & BR Isolation (`AI Stock Clone`)**: enabled by default. Automatically clones untouched stock `<id>__wto_ai` units for vehicles with modified `aces` parameters (table or raw) and filters AI bot pools by stock BR when `economicRank*` is modified — **preserving stock AI performance and accurate matchmaking BRs** (takes effect on restart).
- **AI Clones Keep the Original Name (All Languages)**: the `<id>__wto_ai` name keys (`_shop` / `_0` / `_1` / `_2`) are copied row-for-row from the localization table that actually holds the original's name — `lang/units.csv` for vehicles, `lang/inf.csv` for infantry — with every language column preserved, so a clone reads exactly like the stock unit; the internal id is only used when stock has no name at all.
- **Private Weapon Cloning (with 2-Level Container Support)**: enabled by default. Editing shared weapons or `containers/` clones them to vehicle-private paths (preserving localized names and syncing `_default` missile siblings) with automatic orphan cleanup.
- **10-Domain Modular Bilingual Dictionaries**: isolated dictionaries for Economy, Ground, Aircraft, Helicopter, Naval, Weapon, Sensor, Global, Infantry Unit and Infantry Weapon with context-aware disambiguation. On a fixed sample of real client files, every domain has a dedicated (non-fallback) description for **≥99.5%** of parameter rows and contexts in both languages; units or roles that cannot be confirmed from the data or its consumers are marked "unconfirmed" in the panel. The infantry weapon domain is separate from the vehicle weapon domain because the same names mean something else for a soldier (gun__recoilAmount is the per-shot aim climb, gun__recoilControlMult is the kick left on the aim point, and speed / mass / caliber describe the round inside the magazine). Fields are grouped into 14 sections (rate of fire, recoil, spread, bipod, sights, reload, ballistics, damage, AI engagement, launchers, unit template, animation, audio, template structure) and 469 ZH/EN key pairs are kept in lockstep.
- **Changes Summary & Patch JSON Preview**: view real stock-to-modified diffs (`stock → modified`), toggle `.patch.jsonc` preview, revert individual edits, and guard against unsaved changes.
- **Content-Hashed Panel Assets**: `panel.css`, `i18n.js`, `tuning.js` and `app.js` are served with a `?v=<sha256 prefix of the exact bytes served>`, so a frontend change invalidates the browser cache by itself (a manual version bump once left a stale `app.js` in the cache and made a new feature look broken). Hashed URLs are cached immutably.
- **Batch Operations & Self-Check**: batch economy/BR presets & combat multipliers over filtered results (including BR range), `Ctrl+S` save, stock baseline protection, CSRF write guard, atomic file writes, and zero-dependency `node scripts/self-check.mjs`.
- **Safe Skip When Stock Packs Are Unreadable**: if `wtoffline/stock/aces.vromfs.bin` or `char.vromfs.bin` cannot be opened, no client patch is written or deleted (a patch for a target the pack does not hold makes the launcher fail the whole pack build); the previous artifact set stays in place, the reason is logged and shown in the panel, and the sync retries once the packs are back. Patch writing is now plan-then-commit with rollback, so one bad edit cannot leave a half-synced pack folder.
- **Startup Hooks Degrade Instead of Aborting**: exceptions inside a lifecycle hook (including a failed patch sync) are logged at error level and reported as degraded through `/status`, `/api/vehicles` and the panel, while the server keeps starting — never turned into a silent success.
- **Infantry (`exp_human`) Coverage**: infantry units support `wpcost` economy/BR editing and their `gamedata/units/humans/*.blk` unit parameters (movement, stamina, vision, weapon handling, `DamageParts`, ...) plus untouched stock AI clones; gun and bullet numbers are isolated per unit **inside the existing three parameter tabs** (no dedicated tab): the player's unit uses private `<gun>__ve_<unit>` / `<unit>_ve_unit` templates and a private bullet clone, while AI squads use `<unit>__wto_ai` + `<unit>__wto_ai_unit` against the stock gun templates. The two `templates/inf` entries on the Global BLKs page remain game-wide editors (affecting all units and AI) and are labelled as such.
- **Infantry Mod Load Order (`load_after`)**: `mod.jsonc` declares `"load_after": ["jiabailisan.infantry", "local.wto-infantry-techtree"]`, i.e. **infantry mods must load before this mod** for it to redirect the AI infantry roster to untouched stock clones. This mod wraps `BattleMatchmaker.enqueue` in `onCataloguesReady` and rewrites modified units in the bot pool to `<id>__wto_ai`; a mod that loads later wraps the same method on top of ours, so its `customBots.humans` (the infantry squad roster) is filled in *after* our wrapper has already returned — and **AI infantry ends up carrying the player's modified gun** (observed in game). With the infantry mod loaded first, our wrapper sits outermost, sees the whole roster and redirects it. WT-Offline treats an uninstalled id in `load_after` as a hint only: no error, no blocked load.

## Installation & Usage

1. Download and extract `wto-vehicle-editor.zip` to obtain the `wto-vehicle-editor/` folder.
2. In WT-Offline Launcher, open **Mods › Open Mods Folder** (default `%APPDATA%\WTOffline Launcher\mods`) and copy `wto-vehicle-editor/` into it (`mods/wto-vehicle-editor/mod.jsonc`).
3. Refresh the Mods page, enable the mod, and launch the game.
4. In-game, right-click any vehicle and choose **Vehicle Parameter Editor**; click **Open in External Browser** or **🛡 3D Armor** in the panel header to launch your external browser / 3D Armor Editor directly onto that vehicle. After clicking **Save & Apply**, server rewards update live; restart the game via the launcher for client BLK patches and AI stock clones to take effect.
