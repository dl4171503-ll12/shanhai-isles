# 山海绘境 · Shanhai Isles

**[开始游戏](https://dl4171503-ll12.github.io/shanhai-isles/)　·　[下载单文件离线版](https://github.com/dl4171503-ll12/shanhai-isles/raw/refs/heads/main/downloads/Shanhai-offline.html)　·　[按设备下载](#按设备下载)　·　[校验文件](downloads/SHA256SUMS.txt)**

在 2,048 × 2,048 格的海面上，从一座小岛开始。画一条海峡，放下第一批居民，再打开 50 倍速，看看他们会在哪里盖房、种田、建立城镇。游戏界面为简体中文，地图上的像素贴图由程序生成，无需账号或后端服务。

![国家详情、城镇与文明画笔的游戏画面](docs/country.png)

## 1.4 · 模组仓库

![模组图例、说明和装载按钮](docs/mods.png)

点击顶部 **🧩 模组** 查看内置和社区模组。装载状态保存在本地。每次打开或刷新都会访问 [GitHub 社区模组仓库](https://github.com/dl4171503-ll12/shanhai-isles-mods)，首次联网后可离线使用缓存。网络不可用时仍能使用内置模组。社区内容在维护者合并至 main 后更新，GitHub 缓存可能导致短暂延迟。

- **更多的食物** 默认开启。在底部「扩展」投放苹果、胡萝卜、浆果、玉米，海藻放在水中。动物会寻找附近的食物，进食能提高当次繁殖概率，仍受岛屿容量限制。
- **一键创建多种形状的地块** 默认开启。选择画笔和形状，可连续涂抹。点击「一键造岛」后选择大小，点击地图一次生成一个地块。再次点击该按钮回到连续模式。使用「自绘」在 9 × 9 模板上逐格点选，应用后可复用。
- **苔羽鸟与春日馈赠** 是可选社区示例。装载后从「扩展」选择新生物。每隔 30 个游戏日给所有聚落增加 3 份粮食。

开发者可将 [Git 仓库地址](https://github.com/dl4171503-ll12/shanhai-isles-mods.git) 交给本地 AI 工具，按 [开发规范](https://github.com/dl4171503-ll12/shanhai-isles-mods/blob/main/AGENTS.md) 追加 JSON 数据并提交 PR。当前支持像素生物、定时资源机制，不执行社区脚本。

## 1.3 · 国土、居民与外交

### 从县城到巨型国家

![第 51 年的城邦与玻璃大厦](docs/modern.png)

居民优先在半径 15 格的街区内生活，系统根据可用土地、住宅和粮食安排增长。每 10 个游戏年升一级，从木屋、砖瓦楼、石砌街楼、公寓楼、商务楼到玻璃大厦。后期高度按比例增加，最高绘制 16 层。点「国家 → 盖房」可直接在空地放一栋住宅。

手动投放居民不设人口上限，仍需空地。每座聚落从 4 个床位起步，每栋住宅增加 4 个。达到住房、街区密度或 48 人自然增长阈值后停止繁殖。持续 40 天拥挤时，部分居民会成为带橙色标记的流浪者。持续 80 天时，他们会尝试迁入有空位的聚落，或到同岛远方建立新县城。


在「国家」或「统计」中选一个国家，点「设立聚落」。新聚落按与最近中心的直线距离归属，缩放画面不影响格数。

| 条件 | 行政归属 |
| --- | --- |
| 500 格以内（含 500） | 辖区 |
| 超过 500 格，最多 1,000 格 | 外围区域 |
| 超过 1,000 格 | 单独核算的城镇，满 20 人且有至少 15 格可用地才算城市 |
| 只有一座达标城市 | 城邦 |
| 至少两座达标城市 | 正式建国 |
| 建国且国土超过 5,000 格 | 巨型国家，自动设置 2 至 8 个省 |

陆地从首都与聚落向外划分，同一格只归一个国家。每省都有可定位的省会；尚无独立城镇时显示省府驻地。省府驻地不增加人口。可以用大号陆地画笔填海扩建，点「全图」选择远方岛屿。

「人群」有三个分组、13 种像素外观。各组的生产、交易和战力规则相同。建国开启时，同组默认归入同一国家。选择「国家 → 画选分治」，划过居民并松开即可另立聚落。相同建国群体的国家有友好关系，共同缺少资源时每 360 天最多判定一次争端，开战概率为 2%。

### 观察争夺与贸易

在同一座岛上建立两个有居民的聚落，中心距离不超过 60 格。通过「资源」在两国之间放置矿脉、野麦田或栖息地。矿场和成片农田、动物群也能产生资源点。

![两国争夺矿脉时的外交面板与战线](docs/war.png)

两国同时需要无主产地时可能开战。每 10 天结算一次，人口、粮食、矿石和随机因素影响战况。优势方有机会突袭并夺取对方部分库存，胜方取得产地收益。战后休战 50 天。

![贸易点与资源交换](docs/trade.png)

和平时期，库存互补的国家可在中点交换粮食、矿石和金币。具备住宅与资金的国家也能雇用另一国居民，迁居后重新计入人口。点击「外交」定位贸易点，打开「日志」查看交易记录。「设置」可分别控制贸易与战争。

## 人类过海峡

人类 NPC 在随机移动时，可以沿上、下、左、右一次跨过 **1 或 2 格连续水面**。跨越在一个模拟回合内完成，不会填海，也不改变水里的动物。其他陆生物种保持原来的移动规则。

| 两岸之间 | 结果 |
| --- | --- |
| 岸 🟦 岸 | 可过 |
| 岸 🟦 🟦 岸 | 可过 |
| 岸 🟦 🟦 🟦 岸 | 不可过 |
| 对岸第一格有物件 | 留在原地 |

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

1. 桌面端点击「锁定指针并进入」。如果浏览器拒绝锁定，可用普通指针模式。触摸屏直接进入，双指可同时旋转、平移和缩放。
2. 开局只有一座随机高山岛或平地岛，带有树木和动物。点击「暂停」，先规划海岸。
3. 选择「陆地」填海，或用「海洋」开河。画笔可切换清除、增加、抬升、降低，四个模式分别记住大小。「增加」需要先绑定物件。
4. 在「文明」中选择人类。开启建国后，居民能建立国家、修建住宅和农田。点「统计 → 国家名」查看人口与粮食，修改国名、城镇名，点击城名定位。
5. 从国家详情点击「设立聚落」，在空地上选择位置。超过 1,000 格的聚落独立统计人口。
6. 点击「保存」。存档只保存在当前浏览器或应用的本地存储中。切换设备、网址、浏览器或应用时不会自动同步。

## 操作速查

| 动作 | 桌面端 | 触屏 |
| --- | --- | --- |
| 移动视野 | WASD，锁定后按住右键拖动 | 双指平移，移动模式也可单指拖动 |
| 缩放地图 | 滚轮或 ＋ / − | 双指捏合或 ＋ / − |
| 旋转、定位 | 方向键、回岛、全图、小地图 | 双指扭转或旋转按钮、回岛、全图、小地图 |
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
| 居民 | 仅需空地 | 手动投放不限 |
| 建筑 | 20 | 每岛 150 |
| 水生动物 | 80 格水域 | 全图 120 |

除居民外，上述对象全图合计上限为 1,200。打开「生物」查看各岛用量。「设置」可控制繁殖、捕食、建国、火势、领土和天气。「气候」可调整降雨概率与温度偏差。每年 360 天，按四季显示日期。

<details>
<summary>查看手机竖屏界面（浏览器模拟）</summary>

<img src="docs/touch.png" width="320" alt="竖屏陆地画笔与操作栏">

</details>

## 从仓库运行

点击 GitHub 的 **Code → Download ZIP**，完整解压。直接打开根目录的 `index.html` 即可，无需 npm、数据库或服务器。若只想下载一个文件，请用上方离线 HTML。

| 路径 | 内容 |
| --- | --- |
| [index.html](index.html) | 入口、布局和样式 |
| [assets/mods.js](assets/mods.js) | 模组清单、装载与画笔扩展 |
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


