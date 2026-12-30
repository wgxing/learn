# 博弈论学习笔记（交互版）

把语雀上的博弈论学习笔记做成**可交互的网页**：矩阵可以亲手点删、收益可以改数字、曲线可以拖参数、定理前提可以「弄坏」看反例。

所有页面都是零外部依赖的 HTML（不引 CDN、断网也能用），可以直接双击打开，也可以托管到 GitHub Pages 在手机上阅读。

## 已完成课程

| 课程 | 网页 | 交互亮点 |
|---|---|---|
| 第 1 课：标准式与重复剔除劣战略 | [`lessons/lesson-01-normal-form.html`](lessons/lesson-01-normal-form.html) | 4 个交互沙盘：博弈 vs 决策判别小测、矩阵左右数读数训练（带遮住对方收益）、可编辑数字的严格占优检验器（实时柱状图）、**防错重复剔除实验室**（亲手点表头试删，删错给出反例格；支持撤销、逐步比较、自动播放）。作业题 A、题 B 均附逐步比较折叠答案（原稿未附答案，已推导补齐并核对）。 |
| 第 4 课：均衡的存在性（1.3.B） | [`lessons/lesson-04-existence.html`](lessons/lesson-04-existence.html) | 7 个交互沙盘：猜硬币 4 格找茬器、期望收益线 + Monte Carlo 随机模拟实测、两条最优反应阶梯线实验室（全跳 / 固定 λ 极限环 / 虚拟行动 1/(k+1) 收敛对比）、不动点 45° 线实验（**一键破坏连续性或封闭性看交点消失**、蛛网迭代）、凸性混合掉空隙实验、竞价「再加一点」永动机、一图三态切换（含精确协调博弈矩阵算出 3 个均衡）。 |
| 第 5 课：古诺的双头垄断模型（1.2.A） | [`lessons/lesson-05-cournot.html`](lessons/lesson-05-cournot.html) | 7 个交互沙盘：产量沙盘（可直接在图上拖动改产量）、利润抛物线与切线斜率、反应曲线实验室（鼠标拖点 + 最佳反应收敛演示 + 参数 a/c 可调）、合谋偏离模拟器、n 家企业推广（垄断 → 完全竞争）、重复剔除区间动画（两家 vs 三家）、非对称成本（含角点解）。 |

通用功能：每课检查清单勾选进度自动保存在浏览器本地、教材原图本地对照折叠块、练习答案默认折叠、支持打印/导出 PDF（打印时自动展开折叠内容）、手机窄屏自适应、**变量与函数术语虚线下划线 + 悬停详情弹窗**（含含义、代入数字例子、易错提醒；手机点按弹出；侧栏可开关下划线，打印自动隐藏）。词库维护在 `scripts/glossary_data.py`，弹窗引擎在 `scripts/glossary_js.py`，三课共用。

## 勘误与补充说明

- **第 4 课原稿两处笔误已勘误**（原稿按「左数=我、右数=对方」矩阵推导时文字把左右写反，而本地 PNG 曲线本身画对了）：
  1. 期望收益一节：对方选「猜左」期望收益是 `1 − 2p`（蓝线），当 `p < 0.5` 时**蓝线在上，对方应选「猜左」**（原稿写成了橙线/猜右）；`p > 0.5` 时**橙线（猜右）在上**。已用 `scripts/make_figs_l4.py` 重新生成标注正确的图 4-1、图 4-2 PNG，原稿中对应的错误文字标注也已一并修正。
  2. 最优反应一节：`q < 0.5`（对方多猜右）时，我同向才赢、应选「右」，故**我猜左的概率 `p = 0`**；`q > 0.5` 时 `p = 1`（原稿把 p=0 / p=1 写反，已在源稿和页面注释中同步修正）。
- **第 1 课作业答案**：原稿未写答案。题 A 答案为双方严格占优均为「背叛」；题 B 的纯战略严格劣剔除顺序为「先删 B 行（劣于 T）→ 再删 C 列（剩 T、M 后劣于 R）」，最终停在 2×2（T/M × L/R），完整推导见网页折叠答案。

## 目录结构

```text
game-theory-notes/
├── index.html                       # 课程导航首页（GitHub Pages 入口）
├── lessons/
│   ├── lesson-01-normal-form.html   # 第 1 课交互网页
│   ├── lesson-04-existence.html     # 第 4 课交互网页
│   └── lesson-05-cournot.html       # 第 5 课交互网页
├── assets/figs/                     # 各课本地配图 PNG
├── src/                             # 各课源 Markdown（改正文改这里）
├── scripts/
│   ├── common_md.py                 # 公共 Markdown / 矩阵 / 伪表格转 HTML 工具
│   ├── common_js.py                 # 公共 JS 辅助函数与目录/清单/打印骨架
│   ├── make_figs_l4.py              # 生成标注勘误后的第 4 课图 4-1、4-2 PNG
│   ├── build_lesson1.py             # 第 1 课构建脚本
│   ├── build_lesson4.py             # 第 4 课构建脚本
│   ├── build_lesson5.py             # 第 5 课构建脚本
│   ├── lesson1/                     # 第 1 课 widgets / JS
│   ├── lesson4/                     # 第 4 课 widgets / JS
│   └── lesson5/                     # 第 5 课 widgets / JS / 公共页面外壳与 CSS
└── README.md
```

## 本地预览

两种方式任选：

1. **直接用 `file://` 打开（最简单，不依赖任何服务）**：直接双击 `index.html`（或 `lessons/` 下任一 HTML）即可离线打开；图片使用相对路径 `../assets/figs/`，拷贝时请连同 `assets/` 一起保留目录结构。
2. **用 `http://127.0.0.1:8791/` 访问**：双击根目录的 `启动本地服务.bat`（已在运行则直接打开浏览器，不会重复起服务），或在仓库根目录运行 `python scripts/serve_local.py`。关闭弹出的最小化命令行窗口即停止服务。

## 修改与重新构建

编辑 `src/` 下对应的 Markdown 后，在仓库根目录运行相应命令（Windows 终端输出中文如显示乱码不影响文件内容）：

```bash
python scripts/build_lesson1.py
python scripts/build_lesson4.py
python scripts/build_lesson5.py
```

生成的 `lessons/*.html` 由脚本自动写出，请勿直接手改成品 HTML。

## 在线阅读（GitHub Pages）

仓库已推送到 GitHub。若要在手机上通过网页访问：

1. 打开仓库 **Settings → Pages**
2. **Build and deployment** 选 **Deploy from a branch**
3. Branch 选 **main**、文件夹选 **/ (root)**，保存

部署完成后访问 `https://wgxing.github.io/learn/` 即可看到课程目录首页。

## 本仓库的 Git 代理说明

`http.proxy` 只配置在本地仓库配置里（指向本机代理端口，当前为 v2rayN 的 `http://127.0.0.1:10808`；若换代理软件请同步用 `git config http.proxy http://127.0.0.1:<端口>` 修改），不会随代码推送到 GitHub，也不影响本机其他仓库或公司内网 Git 仓库。
