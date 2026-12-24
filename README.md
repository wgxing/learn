# 博弈论学习笔记（交互版）

把语雀上的博弈论学习笔记做成**可交互的本地网页**：公式与模型不再只是静态图片，而是可以拖动参数、观察曲线移动、逐步播放的动态沙盘。

所有页面都是零外部依赖的单文件 HTML（不引 CDN、不联网也能看），既可以直接双击打开，也可以托管到 GitHub Pages 在手机上阅读。

## 已完成内容

- **第 5 课：古诺的双头垄断模型（1.2.A）** → [`lessons/lesson-05-cournot.html`](lessons/lesson-05-cournot.html)
  - 7 个交互沙盘：
    1. 产量沙盘（q₁、q₂ 堆叠出总产量 Q，在需求曲线上定出价格 P，面积即利润）
    2. 利润抛物线与切线（直观看到边际利润 = 斜率，拖动 q₂ 看顶点左移）
    3. 反应曲线实验室（图上直接拖动产量点、最优反应箭头、轮流最佳反应收敛演示、参数 a/c 可调）
    4. 合谋偏离模拟器（守约 vs 偷偷多产 vs 滑向古诺的收益对比）
    5. n 家企业数量滑块（从 n=1 垄断平滑过渡到 n→∞ 完全竞争）
    6. 重复剔除严格劣战略步进动画（两家 vs 三家区间收敛对比）
    7. 非对称成本反应曲线（练习 2 可视化，含角点解情形）
  - 8 张教材配图本地化（`assets/figs/`），在原图对照折叠块中可随时展开
  - 练习答案默认折叠、检查清单勾选进度本地保存、速查表一键复制、支持打印/导出 PDF（打印时自动展开折叠内容）

## 目录结构

```text
game-theory-notes/
├── index.html                     # 课程导航首页（GitHub Pages 入口）
├── lessons/
│   └── lesson-05-cournot.html     # 生成的第 5 课成品网页（请勿直接手改）
├── assets/figs/                   # 课程配图（本地 PNG）
├── src/
│   └── lesson-05-cournot.md       # 第 5 课源 Markdown（改内容改这里）
├── scripts/
│   ├── build_lesson5.py           # 构建脚本：Markdown → 交互网页
│   └── lesson5/                   # 页面模板、样式与交互 JS
└── README.md
```

## 本地预览

直接双击 `index.html` 或 `lessons/lesson-05-cournot.html` 即可在浏览器打开。

## 修改与重新构建

1. 编辑 `src/lesson-05-cournot.md`（正文文字、表格、公式）。
2. 在仓库根目录运行：

   ```bash
   python scripts/build_lesson5.py
   ```

   页面模板、CSS、交互逻辑分别在 `scripts/lesson5/shell.html`、`style.css`、`lesson5.js` 中，修改后同样运行上面这条命令重新生成。

## 上传到 GitHub

本仓库已在本地执行 `git init` 并完成首次提交。等你配置好 Git 账号和远端仓库后：

```bash
# 1. 关联你在 GitHub（或 Gitee 等）新建的空仓库（不要带 README 初始化）
git remote add origin https://github.com/<你的用户名>/<仓库名>.git

# 2. 推送到 main 分支
git push -u origin main
```

如果远端已经初始化过 README，先拉取合并再推：

```bash
git pull origin main --rebase
git push -u origin main
```

## 用手机看：开启 GitHub Pages（可选）

推送完成后，在 GitHub 仓库页面：

1. 进入 **Settings → Pages**
2. **Build and deployment** 选 **Deploy from a branch**
3. Branch 选 **main**，文件夹选 **/ (root)**，保存

等 1–2 分钟部署完成后，用手机浏览器访问 `https://<你的用户名>.github.io/<仓库名>/` 就能打开课程目录和第 5 课交互页面。

## 后续迁移其他课

参照第 5 课的模式：把源 Markdown 放进 `src/`，复用 `scripts/lesson5/` 的样式与页面外壳，把每课定制的交互模块写进对应 JS，再写一个小构建脚本生成到 `lessons/`，并在根目录 `index.html` 加上入口卡片即可。
