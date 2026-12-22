# 山海绘境 · Shanhai Isles

**[开始游戏](https://dl4171503-ll12.github.io/shanhai-isles/)　·　[下载单文件离线版](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-offline.html)　·　[按设备下载](#按设备下载)　·　[校验文件](downloads/SHA256SUMS.txt)**

在 480 × 480 格的海面上，从一座小岛开始。画一条海峡，放下第一批居民，再打开 50 倍速，看看他们会在哪里盖房、种田、建立城邦。游戏界面为简体中文，地图上的像素贴图由程序生成，无需账号或后端服务。

![国家详情、城邦与文明画笔的游戏画面](docs/country.png)

## 1.2 新玩法 · 让人类过海峡

人类 NPC 在随机移动时，可以沿上、下、左、右一次跨过 **1 或 2 格连续水面**。跨越在一个模拟回合内完成，不会填海，也不改变水里的动物。其他陆生物种保持原来的移动规则。

| 两岸之间 | 结果 |
| --- | --- |
| 岸 🟦 岸 | 可过 |
| 岸 🟦 🟦 岸 | 可过 |
| 岸 🟦 🟦 🟦 岸 | 不可过 |
| 对岸第一格有物件，或该岛人口已满 | 留在原地 |

**试一试**　选「陆地」在原岛旁画一片至少 100 格的陆地，留下两格宽的水道。选「文明 → 人」，把居民放在岸边，再切到 5× 观察。居民会自己选择移动方向。两座岛的容量仍然独立计算。

## 按设备下载

以下文件都在 [downloads 目录](downloads/) 中。桌面压缩包包含对应架构的启动程序和完整离线网页，使用系统默认浏览器显示游戏。手机包内置同一版游戏，使用系统 WebView 或 WKWebView。无需启动本地端口。

| 设备 | 下载 | 运行方式 |
| --- | --- | --- |
| Windows 64 位 Intel / AMD | [Windows x64](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-Windows-x64.zip) | 完整解压，运行 `Shanhai.exe` |
| Windows 32 位 | [Windows x86](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-Windows-x86.zip) | 完整解压，运行 `Shanhai.exe` |
| Windows ARM | [Windows ARM64](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-Windows-ARM64.zip) | 完整解压，运行 `Shanhai.exe` |
| Linux 64 位 Intel / AMD | [Linux x64](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-Linux-x64.zip) | 解压后运行 `./Shanhai`，需要 xdg-open |
| Linux 32 位 Intel / AMD | [Linux x86](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-Linux-x86.zip) | 同上，需支持 32 位程序 |
| macOS Intel | [macOS x64](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-macOS-Intel-x64.zip) | 解压，打开 Shanhai.app |
| macOS Apple 芯片 | [macOS ARM64](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-macOS-ARM64.zip) | 解压，打开 Shanhai.app |
| Android ARM 64 位 | [ARM64 APK](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-Android-ARM64.apk) | Android 8.0+，arm64-v8a |
| Android ARM 32 位 | [ARM32 APK](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-Android-ARM32.apk) | Android 8.0+，armeabi-v7a |
| iPhone / iPad | [通用 IPA · 未签名](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-iPhone-iPad-unsigned.ipa) | ARM64，iOS / iPadOS 16+，需要重签 |
| 仅用浏览器 | [离线 HTML](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-offline.html) | 下载后用现代浏览器打开 |

- **Windows / macOS**　桌面启动器没有发行者签名或 Apple 公证。系统阻止启动时，可直接选择离线 HTML。Linux 解压后若缺少执行位，可运行 `chmod +x Shanhai`。
- **Android**　两个 APK 使用同一签名和包名，按系统支持的 ABI 选一个。请使用支持现代 JavaScript 的系统 WebView。两个包均已通过 APK v2、v3 签名验证。
- **iPhone / iPad**　这是实验性的未签名通用包，包含本地网页和 ARM64 可执行文件。没有附带证书或描述文件，不能直接点开安装。侧载需要使用适用于设备的开发签名与描述文件。企业签名供具备相应资格的组织内部部署。没有签名条件时可直接用 Safari 打开[网页版](https://dl4171503-ll12.github.io/shanhai-isles/)。
- **验证范围**　浏览器入口和离线页面已在 Edge 测试。已检查桌面二进制架构、压缩包、APK 签名、IPA 目录与目标平台。尚未在所有目标设备上安装运行，尤其是 iOS 重签和真机启动仍待验证。

## 第一次游玩

1. 桌面端点击「锁定指针并进入」。如果浏览器拒绝锁定，可用普通指针模式。手机直接进入。
2. 开局只有一座随机高山岛或平地岛，带有树木和动物。点击「暂停」，先规划海岸。
3. 选择「陆地」填海，或用「海洋」开河。画笔可切换清除、增加、抬升、降低，四个模式分别记住大小。「增加」需要先绑定物件。
4. 在「文明」中选择人类。开启建国后，居民能建立国家、修建住宅和农田。点「统计 → 国家名」查看人口与粮食，修改国名、城邦名，点击城名定位。
5. 每国最多 8 个城邦。首都和相隔至少 5 格的住宅可成为中心，居民按距离归属。拆掉中心住宅可能使城邦消失。
6. 点击「保存」。存档只保存在当前浏览器或应用的本地存储中。切换设备、网址、浏览器或应用时不会自动同步。

## 操作速查

| 动作 | 桌面端 | 触屏 |
| --- | --- | --- |
| 移动视野 | WASD，锁定后按住右键拖动 | 双指平移，移动模式也可单指拖动 |
| 缩放地图 | 滚轮或 ＋ / − | 双指捏合或 ＋ / − |
| 旋转、定位 | 方向键、回岛、全图、小地图 | 旋转按钮、回岛、全图、小地图 |
| 使用画笔 | 左键点击或拖动 | 单指绘制 |
| 撤销、重做、保存 | Ctrl+Z、Ctrl+Y、Ctrl+S | 顶部按钮 |
| 调整时间 | 暂停、单日推进、1× / 2× / 5× / 10× / 50× | 同左 |
| 释放鼠标 | Esc 暂停并释放指针 | 无须锁定 |

## 生态容量与模拟

![生物数量、各岛容量与可投放物种](docs/life.png)

水平或垂直相连的陆地算一座岛。每个类别按岛屿面积向下取整。造陆、分岛和读档会重新核算，超过容量的对象可能被移除。

| 类别 | 每个所需格数 | 上限 |
| --- | ---: | ---: |
| 植物 | 16 | 每岛 210 |
| 陆生动物 | 40 | 每岛 100 |
| 居民 | 24 | 每岛 140 |
| 建筑 | 20 | 每岛 150 |
| 水生动物 | 80 格水域 | 全图 120 |

上述对象全图合计上限为 1,200。打开「生物」查看各岛用量。「设置」可控制繁殖、捕食、建国、火势、领土和天气。「气候」可调整降雨概率与温度偏差。每年 360 天，按四季显示日期。

<details>
<summary>查看手机竖屏界面（浏览器模拟）</summary>

<img src="docs/touch.png" width="320" alt="竖屏陆地画笔与操作栏">

</details>

## 从仓库运行

点击 GitHub 的 **Code → Download ZIP**，完整解压。直接打开根目录的 `index.html` 即可，无需 npm、数据库或服务器。若只想下载一个文件，请用上方离线 HTML。

| 路径 | 内容 |
| --- | --- |
| [index.html](index.html) | 入口、布局和样式 |
| [assets/game.js](assets/game.js) | 世界模拟、控制、界面和存档 |
| [assets/pixels.js](assets/pixels.js) | 像素贴图生成与缓存 |
| [downloads/](downloads/) | 离线网页、桌面包、APK、IPA 和校验清单 |
| [docs/](docs/) | 运行截图 |
| [tests/smoke.py](tests/smoke.py) | 入口和过水规则的自动化测试 |

### 可选验证

在仓库根目录运行以下命令，可用 Python 和 Playwright 检查两个网页入口、四个过水方向、三格阻挡、其他物种、占用、人口容量及地图边界。普通游玩无需安装这些工具。

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

下载文件后可对照 [SHA256SUMS.txt](downloads/SHA256SUMS.txt)。Windows 使用 `Get-FileHash 文件名 -Algorithm SHA256`。Linux 在完整的 downloads 目录运行 `sha256sum -c SHA256SUMS.txt`，macOS 使用 `shasum -a 256 -c SHA256SUMS.txt`。

