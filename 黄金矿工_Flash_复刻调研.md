# 黄金矿工 Flash 经典版：HTML5 / Android 复刻项目调研

调研日期：2026-12-19  
对象：2003 年 GameRival 的 Gold Miner / 4399 Flash 1602《黄金矿工中文版》  
说明：以下星标、提交时间为 2026-12-19 查询时点；“1:1”没有官方认证，这里按可验证的还原度排序。

## 先给结论

1. **HTML5 有候选，而且有一个非常接近的**：[liuzhuoling2011/gold-miner](https://github.com/liuzhuoling2011/gold-miner)，在线版：[https://liuzhuoling2011.github.io/gold-miner/](https://liuzhuoling2011.github.io/gold-miner/)。它明确以 4399 Flash 1602 为源，用了 SWF 抽出来的素材、关卡坐标、摆动角度曲线和 TNT/老鼠动画。我实际用 Chrome 打开了在线版并进入第 1 关、放下钩子，见 [标题画面](screenshots/01_liuzhuoling_title.png)、[第 1 关](screenshots/02_liuzhuoling_level1.png)、[放钩](screenshots/03_liuzhuoling_hook_drop.png)。
2. **Android 没有找到能确认的原生 1:1 开源移植**。有能编译的 libGDX / 原生 Android 重写版，但美术和关卡明显不是原版；其余是玩法类似或换皮。想“原版原样”，目前最稳的是用 Ruffle 跑原 SWF，而不是找重写版。
3. 另外有一条 linux.do 的 H5 移植贴（作者 wlav，2026-07-15）：看起来也是新鲜的 Flash 移植，帖中称有 whosyourdaddy 秘籍和鼠标点击自动放钩。**我这边连接 linux.do 超时，没拿到“游玩地址”，也没法验证，只算线索**。

## 1. 最接近“1:1 复刻”的 HTML5 项目

### liuzhuoling2011/gold-miner

- 仓库：[https://github.com/liuzhuoling2011/gold-miner](https://github.com/liuzhuoling2011/gold-miner)
- 在线试玩：[https://liuzhuoling2011.github.io/gold-miner/](https://liuzhuoling2011.github.io/gold-miner/)
- 技术：原生 JavaScript + Canvas 2D，无框架；index.html、game.js、levels.js、swing.js。
- 时间/热度：创建于 2026-10-10，最后 push 2026-11-06；0 star、0 fork。**没有 LICENSE 文件**。
- 体量约 8.8 MB，其中素材 4.5 MB；game.js 约 1882 行。
- README 原话是“4399 Flash 1602《黄金矿工》的 HTML5 复刻，尽量对齐原版关卡、钩爪与商店逻辑”，并没有说 100% 逐帧验证。

**为什么说它比其它候选更可信：**

- 舞台 550×400 @18fps，game.js 顶部注释写的是从原 SWF（CWS v6）解析出的参数，和 4399 老页面的 _w = 550, _h = 400 对得上。
- levels.js 的 GM_LEVELS 是带原始坐标、尺寸、半径的 SWF 数据：原版 L1–L10 + 作者后加的 L11–L15；每关 3 个布局。
- swing.js 里的 GM_SWING 是原 SWF 摆动角度采样数组（不是自己捏的摆角）。
- 仓库自带 FFDec 处理脚本（tools/ffdec_vector_assets.py）以及素材放大脚本；README 也提到 TNT 使用 SWF 253 帧动画、老鼠按 SWF 316/318 时间轴走。
- 有自适应 @2x/@3x 素材、手机虚拟按键、debug 选关/选布局按钮。
- 我验证到的：在线页加载完成（71 个图片资源，无 404）；标题画面与 [4399 原版封面缩略图](screenshots/04_4399_original_thumbnail.jpg) 的构图、矿工、开始金块、控制面板一致；点开始后能进入第 1 关，倒计时、目标 $650、金块、石头、问号袋正常，键盘 ↓ 能放钩。

![4399 原版封面缩略图](screenshots/04_4399_original_thumbnail.jpg)

![复刻版标题画面](screenshots/01_liuzhuoling_title.png)

![复刻版第 1 关](screenshots/02_liuzhuoling_level1.png)

**注意：**

- 0 star、新仓库，没经过社区充分检验；作者自称“尽量对齐”，额外加了 5 关，不是只做原版的纯复刻。
- 缺少 LICENSE，默认保留全部权利；即使有 LICENSE，截图和音效还是从原 SWF 抽的，原版权仍属原权利人。正式使用/商用前应联系作者并自查版权。
- 我就只逐项检查了可见设计、数据结构和前几屏，没有把 10 关每一关与 SWF 逐一对照。

### 另一个未验证的 H5 线索：wlav 的“黄金矿工经典版-H5移植”

- 帖子：[https://linux.do/t/topic/2589467](https://linux.do/t/topic/2589467)，2026-07-15 发布。
- 检索摘要：为测试 fable-5 做的移植；提到“AI 还原 Flash 游戏很花时间”；有秘籍：暂停页输入 whosyourdaddy 可开启辅助功能；鼠标点地图任意点，钩子角度合适时会抛出。
- 没有在 GitHub 上找到源码或同名仓库；没拿到帖内的“游玩地址”链接。**我这边直接访问 linux.do 超时，无法验证可玩性与还原度**，只能作为线索。

## 2. Android：没有可确认的 1:1 原生开源移植

搜过的 Android 方向结果，按相关度列一下：

| 项目 | 说明 | 是否 1:1 |
|---|---|---|
| [Margarithuang/GoldMiner_Game-Android](https://github.com/Margarithuang/GoldMiner_Game-Android) | libGDX 多模块工程，2026-09 更新；基于 2018 年的 [nguyenquanghuy15091995/GoldMiner_Game_FullSourceCode](https://github.com/nguyenquanghuy15091995/GoldMiner_Game_FullSourceCode) 迁移；无 release APK | **不是**。主菜单是蓝天草地 GOLD Miner 卡通图，和 4399 原版画风不同 |
| [kiva12138/GoldMinerByAndroid](https://github.com/kiva12138/GoldMinerByAndroid) | 原生 Android 绘图，有 release GoldMiner.apk v1.0；README 只有一句介绍 | 未声明 1:1，未验证；小项目，0 star |
| [ZhongTaoTian/GoldMiner](https://github.com/ZhongTaoTian/GoldMiner) | Cocos2d-X + C++，68 star，README 写支持 Android/iOS/WP；2016 年 | 未发现原版 Flash 数据/素材来证明 1:1；无 LICENSE |
| [nguyenquanghuy15091995/GoldMiner_Game_FullSourceCode](https://github.com/nguyenquanghuy15091995/GoldMiner_Game_FullSourceCode) | 2018 年 libGDX Android 源码，6 star | 美术是另一套，不是 1:1 |

另外搜到的 [mendelson44/Android_Gold_Miner_Game](https://github.com/mendelson44/Android_Gold_Miner_Game) 是横版左右走抓金子的另一类游戏，不是 Flash 钩爪玩法，已排除。

### Android 上想玩“原版味道”，两条路

1. **Ruffle（原 SWF 模拟器，不是重写）**：  
   - [wasmarcade.app/play/gold-miner](https://wasmarcade.app/play/gold-miner) 的标题是 Gold Miner Special Edition，页面写明用 Ruffle（Rust Flash WASM 模拟器）。我实际用 Chrome 启动成功，截图见 [05_ruffle_goldminer_special_edition.png](screenshots/05_ruffle_goldminer_special_edition.png)，标题画面可见 “Copyright © 2003 GameRival”。  
   - 7723 上的《黄金矿工(Flash游戏) 1.0》APK：包名 cyou.joiplay.runtime.ruffle.hjkg，21.1 MB，2025-07-25 更新，页面标注第三方上传；从包名看是 JoiPlay 的 Ruffle 运行时封装。属于第三方 APK、无源码，安装前自行判断风险。  
   - 另有 Flash 收藏站 flash.zczc.cz 的《黄金矿工及改版》合集（搜索结果称收录 39 个版本）；我这边访问该站超时，未验证。
2. **拿高还原的开源重制代码自己出 Android 包**（不是现成 APK）：见下一节。

## 3. 不是 HTML/Android，但更完整的高还原参考

| 项目 | 形态 | 亮点 & 注意 |
|---|---|---|
| [zzxzzk115/GoldMiner-Rebirth](https://github.com/zzxzzk115/GoldMiner-Rebirth) | LÖVE 11.1（Lua），43 star，MIT | 经典版重制，320×240，复刻到标题、商店、道具、老鼠/钻石鼠、TNT 等，2026-12 还在发 v1.2.0。README 直言 “Origin assets are from Internet, I modified them”；发布包是 .love 和 Trimui 掌机包，**没有 Android APK**。画面见 [06_goldminer_rebirth_love.png](screenshots/06_goldminer_rebirth_love.png)。PortMaster 也有收录。 |
| [QAQ-HYSJ/GoldMiner](https://github.com/QAQ-HYSJ/GoldMiner) | Godot 4.2 + C#/.NET，15 star，MIT | README 写素材来自 zzxzzk115 的 GoldMiner-GameShell；逻辑完整度较高。Godot 可以导出 Android，但要自己装模板、配置签名（仓库没有 APK）。 |
| [YangQing-Lin/GoldMiner-LiveServer](https://github.com/YangQing-Lin/GoldMiner-LiveServer) | HTML5 + Canvas，14 star，MIT，2022 | 有完整关卡、商店、TNT、计时和键盘操作，代码结构可参考；但画面是另一套偏几何风格，不是原版素材。 |
| [meishadevs/GoldMiner](https://github.com/meishadevs/GoldMiner) | Cocos2d-js HTML5，99 star | 最容易被搜到的“黄金矿工”，其实是《西游黄金矿工》换皮，**不是**原版复刻。 |

其它还看到 qiandingqin/GlodMiner（46 star，Cocos Creator）、fastCreator/cocos-gold（38 star）、xueenze/Golden（23 star，PIXI）、Lor3walker/gold-miner（纯 Canvas 无素材重绘）等，都是机制致敬/简化复刻；没有证据达到 SWF 1602 的素材+数据级还原。

## 4. 建议

- **只想玩**：先开 [liuzhuoling2011 的 H5](https://liuzhuoling2011.github.io/gold-miner/)，不方便时就 Ruffle 跑原版。
- **想拿源码做项目**：liuzhuoling2011/gold-miner 是当前最值得读的 HTML5 样本；但它没 LICENSE，且用了原版素材。需要可复用代码可看 MIT 的 QAQ-HYSJ/GoldMiner（Godot）和 zzxzzk115/GoldMiner-Rebirth（LÖVE）；画面/音效版权仍须自行确认。
- **必须 Android 原生 App**：目前没有现成可信的 1:1 项目；可行路线是 H5 加 WebView 壳，或拿 Godot/LÖVE 版做 Android 导出（都要额外做移植/适配）。
- 如果有人声称“1:1”，建议至少核对：原版 1–10 关目标金额与布局、550×400@18fps、摆角时间曲线、TNT 爆炸范围/连爆、商店价格与效果、老鼠时间轴、原始音效。

## 5. 主要来源

- 4399 原版页：[https://www.4399.com/flash/1602.htm](https://www.4399.com/flash/1602.htm)；历史页：[Wayback 2021](https://web.archive.org/web/20210920011304/http://www.4399.com/flash/1602.htm)；原版封面：https://imga999.5054399.com/upload_pic/2010/4/2/4399_1141331473.jpg
- liuzhuoling2011 仓库及 README：https://github.com/liuzhuoling2011/gold-miner
- 仓库中 SWF 元数据：https://github.com/liuzhuoling2011/gold-miner/blob/main/game.js （文件头注释）、https://github.com/liuzhuoling2011/gold-miner/blob/main/swing.js 、https://github.com/liuzhuoling2011/gold-miner/blob/main/tools/ffdec_vector_assets.py
- wasmarcade 的 Ruffle 版 Gold Miner Special Edition：https://wasmarcade.app/play/gold-miner
- linux.do wlav 帖：https://linux.do/t/topic/2589467
- 高还原重制：https://github.com/zzxzzk115/GoldMiner-Rebirth 、https://github.com/QAQ-HYSJ/GoldMiner
- Flash 收藏合集（搜索结果）：https://flash.zczc.cz/collections/huangjin-kuanggong
- 7723 APK 页：http://www.7723img.cn:8000/apps/173844/history-1899755

---

截图说明：01–03 是我用 Chrome 实际打开 liuzhuoling2011 在线版截的；04 是 4399 原版封面；05 是 wasmarcade 的 Ruffle 原版实际加载画面；06 来自 GoldMiner-Rebirth 仓库截图。
