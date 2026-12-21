# WTO 3D 装甲可视化编辑器 (`wto-armor-editor`)

独立的高精度 3D 装甲与内构可视化编辑器，直接解析 War Thunder 客户端原生 `.grp`（`CollisionResource` 装甲碰撞网格 + `DynamicRenderableSceneLodsResource` 高模外观 + `_xray` 内构高模），与 `wto-vehicle-editor` Mod 双向联动：**在 3D 画面上选中哪块装甲，该装甲即持续脉冲高亮，边调参数边看热力图与等效防护变化，一键保存到 Mod 生成客户端补丁。**

## 核心功能

- **原汁原味游戏级 3D 资产直读**：Rust 原生解析 `grp_hdr.vromfs.bin`、`GRP2`/`GRP3`、ZSTD、Oodle Kraken 与 `meshopt` 压缩索引，毫秒级索引全部 3,500+ `.grp` 包，完整支持**陆战坦克、海军战列舰/舰艇、固定翼战机、直升机**四大载具类型。
- **四种机库视图模式**：
  - **装甲视图**：按游戏同款热力图色阶（10mm ~ 500mm+）渲染全部装甲板，叠加可调透明度的半透明外观高模。
  - **内构 X 光**：展示 `_xray` 内部模块（弹药架、发动机、乘员、炮闩等）并可点选对应内部碰撞体。
  - **完整外观**：PBR 机库三点光照高模外观展示。
  - **叠加视图**：同时叠加外观高模、装甲与 X 光内构。
- **选中高亮 + 双向联动**：
  - 点击 3D 画面任意装甲板，持续青色脉冲高亮 + 透视轮廓线（即使被外层装甲遮挡也能看清），右侧参数区立即定位并支持 `Ctrl/Shift` 多选或一键选中整组。
  - 点击右侧 `DamageParts` 分组树，3D 镜头平滑聚焦该装甲板；支持单块显示/隐藏、孤立显示、隐藏外挂装甲、三轴剖面切片（看清复合装甲内部夹层）。
- **实时射线等效防护分析（含体积装甲）**：悬停任意位置实时显示入射角、射线等效厚度（LOS）、KE 穿甲等效、CE 破甲等效与多层穿透堆栈；对 `variableThickness` 体积装甲自动测量 3D 进出面真实厚度。
- **直连 `wto-vehicle-editor` Mod 保存**：
  - 当 WT-Offline 运行中时，自动连接 `http://127.0.0.1:27015` 读写当前生效的 Profile，点击**「保存到 Mod」**直接写入 `DamageParts` 覆盖并重新生成客户端补丁。
  - 未启动游戏时自动回退到离线直读模式，仍可浏览全部 3D 模型、试调参数并导出 JSON。

## 快速启动

### Linux / WSL（默认读取 `/mnt/f/WTOffline`）

```bash
cd /home/kobayashi/Agent/DSH/WT/wto-armor-editor
./start.sh /mnt/f/WTOffline
```

启动后在浏览器打开 `http://127.0.0.1:27088/`，或在 `wto-vehicle-editor` 面板顶部直接点击 **「🛡 3D 装甲」** 按钮（会自动带入当前载具 ID 和 Mod 端口）。

### 自定义参数

```bash
./target/release/wto-armor-editor \
  --game /mnt/f/WTOffline \
  --port 27088 \
  --mod http://127.0.0.1:27015
```

### Windows 原生编译（可选）

如果希望直接在 Windows 本机运行 `wto-armor-editor.exe`（无需 WSL）：

```powershell
cargo build --release
.\target\release\wto-armor-editor.exe --game "F:\WTOffline" --port 27088 --mod "http://127.0.0.1:27015"
```

> 离线直读模式需要系统已安装 Node.js 24+（仅在未启动 WT-Offline 时调用 `offline-schema.mjs`）；当 WT-Offline 运行且已加载 `wto-vehicle-editor` Mod 时，全部 Schema 与保存操作直接走 Mod HTTP API。

## 常用快捷键

- **左键拖拽**：旋转视角 / **右键拖拽**：平移 / **滚轮**：缩放
- **左键单击**：选中装甲板（按住 `Ctrl` 或 `Shift` 多选）
- **左键双击** 或 **`F`**：镜头平滑聚焦到当前选中装甲
- **`R`**：重置机库视角
- **`Esc`**：取消选中并退出孤立模式
