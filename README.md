<div align="center">

<img src="logo.svg" width="88" height="88" alt="Reflex Lab">

# Reflex Lab

**离线的认知训练工具：注意力、抑制控制、工作记忆、反应速度。**

一个 HTML 文件，没有账号，没有同步，没有广告。成绩只留在你自己的设备上。

[**打开应用**](https://michaelzhao9.github.io/reflex-lab/) · [安装到设备](#安装) · [本地运行](#本地运行)

![单文件](https://img.shields.io/badge/单文件-无构建-0071e3) ![离线](https://img.shields.io/badge/PWA-可离线-34c759) ![依赖](https://img.shields.io/badge/依赖-0-8e8e93) ![License](https://img.shields.io/badge/license-MIT-lightgrey)

<img src="docs/schulte.png" width="820" alt="舒尔特方格，浅色主题">

</div>

## 这是什么

练枪之前花十分钟做的一组认知训练。每个训练开始前有 3 秒倒计时（可关），随时能停止、重来，结果存在本机，并用统计方法告诉你是真的在进步，还是只是波动。

它不评估“脑年龄”，不给百分位排名，也不声称训练效果能迁移到别的事情上。它只如实记录你在这几个任务上的成绩。

## 八个训练，五类

| 分类 | 训练 | 练什么 | 怎么做 |
| --- | --- | --- | --- |
| 注意 | **舒尔特方格** | 视觉搜索、注意广度 | 按 1、2、3… 的顺序点完所有数字。3×3 到 7×7；点对后的格子可以保持、变暗或消失 |
| 注意 | **持续注意**（SART） | 不走神 | 数字连续出现，每个都按，只有 3 不按。共 60 个 |
| 抑制 | **斯特鲁普** | 抑制干扰 | 选出字的颜色，忽略字的意思。共 30 题 |
| 抑制 | **Go/No-Go** | 反应抑制 | 看到“做”的信号就按，看到“停”的信号忍住 |
| 抑制 | **反向眼跳** | 压住本能反应 | 圆点在哪一侧闪现，就点相反的一侧。共 30 次 |
| 灵活 | **任务切换** | 换规则 | 按提示判断奇偶或大小，规则随机更换。共 40 题，另算切换代价 |
| 记忆 | **N-back** | 工作记忆 | 当前字母和 N 个之前的相同就按。1-back 到 3-back |
| 速度 | **反应速度** | 简单反应时 | 等颜色变化，然后立刻点击。抢按算犯规 |

这类训练练哪项，哪项成绩会提高；迁移到日常生活的证据很弱。把它当作做事前的 3 分钟热身更合适。

<div align="center">
<img src="docs/countdown-phone.png" width="260" alt="开始前的倒计时"> &nbsp; <img src="docs/stroop-phone.png" width="260" alt="手机上的斯特鲁普"> &nbsp; <img src="docs/schulte-phone.png" width="260" alt="手机上的舒尔特方格">
</div>

## 每次训练之后

<div align="center">
<img src="docs/result.png" width="820" alt="一次训练的结果">

<sub>截图里是测试脚本生成的示例数据，不是真实成绩。</sub>
</div>

成绩下面的那条线是你自己此前的全部成绩，蓝色标记是这一次落在哪里。

## 记录与统计

<div align="center">
<img src="docs/stats.png" width="820" alt="记录与统计，深色主题">

<sub>截图里是测试脚本生成的示例数据，不是真实成绩。</sub>
</div>

- 平均值、标准差、中位数、变异系数
- 均值的 95% 置信区间（自助法）
- 趋势：Theil–Sen 斜率加 Mann–Kendall 显著性检验
- 近期和早期成绩的置换检验
- Go/No-Go 和 N-back 给出 d′
- 不同难度（方格尺寸、N、舒尔特标记方式）的成绩不可比，分开统计
- 趋势图可以悬停或按住拖动，查看任意一次的成绩
- 近 26 周的训练日历

趋势不显著时，它会直说“目前还不能确认是在进步还是退步”，不会硬给结论。

## 计时

- 刺激出现的时刻，取它画到屏幕上之后那一帧的时间戳。
- 你的反应，取输入事件自带的时间戳。
- 刺激不做入场动画，颜色和内容在一帧内切换。
- 100 毫秒以内的按键算作预判，不计入成绩。
- 倒计时结束后训练才开始计时，倒计时本身不计入成绩。

浏览器、显示器刷新率和输入设备都会带来延迟，所以数值适合和自己比，不适合和别人比。

## 安装

打开 <https://michaelzhao9.github.io/reflex-lab/>，第一次加载后就能离线使用。

- **电脑（Chrome / Edge）**：地址栏右侧的“安装”图标。
- **iPhone / iPad（Safari）**：分享 → 添加到主屏幕。
- **Android（Chrome）**：菜单 → 安装应用 / 添加到主屏幕。

发布新版本后，应用会在下次打开时提示“有新版本”，点“刷新”即可。训练进行中不会弹出。

手机上可以左右滑动切换训练项目；训练进行中滑动无效。

不想安装也可以：下载 [`index.html`](index.html)，双击打开。从磁盘打开时一切照常，只是没有“安装”这一项。

## 快捷键

| 键 | 作用 |
| --- | --- |
| `R` | 开始 / 重新开始当前训练（先倒计时 3 秒，可在设置里关闭） |
| `Delete` `Backspace` `Esc` | 停止（这一次不记录） |
| `Space` | 主要反应键 |
| `1` `2` `3` `4` | 斯特鲁普的四个颜色 |

快捷键可以在设置里改。

## 你的数据

- 记录保存在浏览器的 IndexedDB 里，不会离开你的设备。应用不发任何网络请求，除了加载它自己。
- 数据按“浏览器 + 网址”隔开：在线版、本地打开的文件、另一台设备，各有各的记录。
- 要搬数据：设置 → 导出，得到一个 JSON 文件；在另一边 设置 → 导入。重复导入不会产生重复记录。
- 清除浏览数据或使用无痕模式会丢记录，记得定期导出。

## 主题

跟随系统、浅色、深色、黑金、黑白、青蓝、橙炭。

<div align="center">
<img src="docs/theme-gold.png" width="820" alt="黑金主题">
</div>

## 本地运行

没有构建步骤，没有依赖。

```bash
git clone https://github.com/Michaelzhao9/reflex-lab.git
```

然后直接打开 `index.html`。想在本地试 PWA 和离线，需要通过 HTTP 访问：

```bash
python3 -m http.server 8000
```

### 文件

```
index.html            整个应用：结构、样式、逻辑
sw.js                 Service Worker，离线缓存
manifest.webmanifest  PWA 清单
icons/                应用图标
test/                 无头 Chrome 测试
PRODUCT.md DESIGN.md  产品和设计上的约定
```

### 测试

需要 Node 22 以上和 macOS 上的 Google Chrome（路径写在 `test/cdp.mjs` 里，其他系统改一下即可）。

```bash
node test/run.mjs
```

```bash
node test/offline.mjs
```

`run.mjs` 把八个训练完整跑一遍，检查倒计时、记录、快捷键、导入导出和统计函数，大约五分钟。`offline.mjs` 模拟发布一个新版本，确认先出现刷新提示、刷新后是新版，然后关掉服务器，确认应用还能打开。

## 许可

[MIT](LICENSE)
