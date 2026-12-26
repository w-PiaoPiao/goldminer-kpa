# 黄金矿工 KPA

面向 **攻氪 KONKR Pocket Advance（KPA）** 的《黄金矿工》经典版：Android 掌机、手柄优先、离线、没有广告。
原版核心循环来自 4399 Flash 1602《黄金矿工》：摆钩 → 放钩 → 抓取 → 按重量回收 → 炸药 → 60 秒关卡目标 → 结算 → 商店 → 下一关。

**当前状态：v0.1 可玩版，已在 960×640 的 KPA 模拟器上验证；实体 KPA 的按键与实际手感仍待上机确认。**

![第 1 关](docs/screenshots/kpa-03-play.png)

## 已实现

- 原版 1–10 关，每关 3 套原始布局（原 H5 里的自加 L11–L15 已移除）。
- 原始舞台 550×400 按 1.6 倍等比放大为 880×640，两侧各 40px 黑边；不拉伸。
- 原始物品/摆角/时间轴/商店/TNT 连爆/老鼠等数据来自 4399 Flash 1602 的 SWF 提取。
- 完整手柄操作；支持暂停、操作说明、输入诊断、音效开关、存档续玩。
- 切后台自动暂停；返回键不会立即退出；系统返回键在标题页要按两次才退出。
- 无 INTERNET 权限，无广告/统计/内购；声音和状态都在本地。
- 调试：暂停 → 输入诊断，可视最近 action/键码/设备名；logcat tag 为 GoldMinerKPA。

## 安装

产物在 dist/：

- dist/goldminer-kpa-0.1.0.apk（release，推荐安装；个人构建，用 debug key 签名）
- dist/goldminer-kpa-0.1.0-debug.apk（开发/调试 WebView 用）

~~~bash
adb install -r dist/goldminer-kpa-0.1.0.apk
adb shell am start -n com.goldminer.kpa/.MainActivity
~~~

也可以把 APK 复制到 KPA 文件管理器里安装。包名 com.goldminer.kpa，minSdk 26，targetSdk 35。

## 手柄操作

| 场景 | 操作 |
|---|---|
| 标题 | A：继续存档（无存档则开始）；Y：新游戏（有存档时 2.5 秒内再按一次确认）；SELECT：操作说明 |
| 目标页 | A：开始；B：返回标题 |
| 游玩 | A / ↓：放钩；X / ↑：炸药；L1/R1 / ←→：钩子伸出时快速收钩；B / START：暂停；SELECT：操作说明 |
| 商店 | ←→：选物品；A：购买；B：下一关；SELECT：操作说明 |
| 暂停菜单 | ↑↓：选择；A：确认；B：继续游戏（菜单：继续游戏 / 操作说明 / 输入诊断 / 音效开关 / 返回标题） |
| 结算 | A：去商店 / 再试一次；B：返回标题 |
| 通关 | A：再来一局；B：返回标题 |

## 构建

~~~bash
cd android
# 若 local.properties 不存在：
# echo "sdk.dir=$ANDROID_HOME" > local.properties
./gradlew :app:testDebugUnitTest :app:assembleDebug
~~~

APK 位于 android/app/build/outputs/apk/debug/app-debug.apk。
网页本体也可以单独调试：在 game/ 下起静态服务器后访问 index.html。

目录：

- game/：HTML5 游戏本体（kpa-input.js 是手柄/菜单/暂停/存档层）
- android/：Android WebView 壳、KpaKeymap、MainActivity
- docs/：开发计划、验收记录和模拟器截图
- docs/开发计划.md：设计决策、范围、风险与验收标准
- docs/验收记录.md：已验证项、限制、实体 KPA 上机清单
- 黄金矿工_Flash_复刻调研.md：前期调研

## 测试现状

- JVM：KpaKeymapTest 3/3 通过。
- 模拟器（KPA_960x640，Android 13，960×640）：标题→目标→游玩→放钩→暂停→帮助→诊断→静音→结算→商店→第 2 关→重启续玩，均已走通并留下截图。
- 未完成：实体 KPA 的按键映射/手感、完整 60 秒真打、长时间稳定性、真实声音输出。详见 docs/验收记录.md。

## 版权与来源

- HTML5 基线：[liuzhuoling2011/gold-miner](https://github.com/liuzhuoling2011/gold-miner)（commit 11dfa27，2026-11-06），原仓库无 LICENSE；本仓库在此基础上加入 KPA 手柄/Android 壳/暂停/存档等改动。
- 原画面/音效来自 4399 Flash 1602《黄金矿工》的 SWF 提取素材，权利归原权利人。本仓库原创的新增部分（Android 壳、手柄输入层、中文文档等）以 [MITNC-1.1（MIT + No Capture License）](LICENSE) 发布；第三方上游代码与素材不在授权范围内，本仓库不商用、不声称拥有素材；详见 [NOTICE.md](NOTICE.md)。
- 早期调研与备选参考见 黄金矿工_Flash_复刻调研.md。

## 版本管理

Git 管理版本，CodeGraph 管理代码索引（.codegraph/ 为本地缓存，不入 Git）。
开始任务先看 git status --short；查代码用 codegraph explore "<query>" .；源码改动后可 codegraph sync .。

