# 网站运营与变更日志 (ops-log.md)

> 每次 Agent 完成资料入库、课程新增、故障修复或全站巡检后，在此文件顶部追加一条简洁记录。

## 2026-12-17 · 空气动力学：对齐 Tutorial 1–4 练习页格式、KaTeX 预渲染与构建流程

- **模板与样式对齐**：新增 `aerodynamics/_build/tutorials/` (`package.json`、`build.js`、`template.html`、`src/01-tutorial-1.html`–`04-tutorial-4.html`)，复用全站统一的 `--bg`/`--accent`/`--serif` 设计变量、固定顶栏与侧栏目录、深色模式、`details.sol` 折叠卡片、`.q` / `.note` / `.erratum` / `.tbl` 组件与 `course-notes.html` 锚点 (`#ch1-7`–`#ch15-1`)，保留全部 21 道题的原有 `id`、数值结论与 `"简答速背"` / `"原稿核对"` 内容。
- **KaTeX 预渲染升级**：将全部 279 个公式从裸 MathML 转为标准 LaTeX 源码并基于 `katex@0.16.47` (`build.js`) 预渲染为含 base64 `woff2` 字体的单文件 `aerodynamics/tutorials.html` (自动复用 `aerodynamics/_build/exercises/` 或 `_templates/course-notes/` 依赖)。
- **入口、质检与文档同步**：将 `aerodynamics/index.html` 的 Tutorial 1–4 条目升级为 `div.card` + `.links` 双链接卡片 (`网页版：逐题练习与解答` + `手写原稿 PDF`)，更新 `aerodynamics/index.html` 与 `index.html` 页脚日期及描述；扩展 `scripts/check-site.mjs` (`--check-builds`) 校验 `_build/tutorials/` 构建一致性，同步更新 `AGENTS.md` 与 `README.md`。

## 2026-12-17 · 空气动力学 Tutorial 逐题练习

- 新增四份手写 Tutorial 的逐题练习页，在课程目录的习题解答区提供入口。按 41 页原稿顺序收录 18 道编号题和 3 道例题，每题附页码、题干和可展开的解答。
- 标明环量方向、风洞力矩数据和面元计算中的原稿差异。预排公式，并在 390 px 和 1200 px 宽度检查了公式、锚点与答案开关。

## 2026-12-14 · 空气动力学考试复习

- 根据用户提供的 Moodle 说明，新增 30 分钟概念题与 60 分钟计算题的复习页、原创模拟卷、双面 A4 手抄参考与术语索引。链接站内笔记、Anderson 习题、Tutorial 和项目，按实验说明的 0.17 m 弦长复算 NACA 0021 数据。
- 新增 `aerodynamics/_build/revision/` 源码和 `aerodynamics/exam-revision.html`，同步首页、课程目录及 README。原始资料和个人脚本保留原样。
- 本地检查包括 `node scripts/check-site.mjs --check-builds`、复习页重建比对与桌面及窄屏阅读测试。按用户后续要求发布至 main。

## 2026-12-13 · 空气动力学：将数学预习笔记整合为课程笔记第 0 章 (`#ch0`)

- **用户收敛指令执行**：按用户要求取消独立页面与独立卡片，删除临时新建的 `aerodynamics/math-preview.html`，移除首页与 `aerodynamics/index.html` 中的单独卡片，并将归档自 `_inbox/aerodynamics/Aerodynamics_数学预习笔记.md` 的全部内容以 **第 0 章 · 数学预习 (`#ch0`、`0.1`–`0.8`)** 直接整合至 `aerodynamics/course-notes.html` 顶部 (第 1–15 章及附录 A–C 编号与外部锚点保持不变)。
- **内容与规范对齐**：完整保留 Anderson 第 6/7 版页码对照、直角/极/柱坐标与偏导数链式法则、矢量代数、Del 算子 (含直角/柱坐标/二维极坐标 $\nabla$ 形式与基向量随 $\theta$ 变化求导提醒)、Laplace 方程与势流、Taylor 展开与物质导数、向量积分、建议阅读顺序、参考资料与最后自测；基于 `katex@0.16.47` 预渲染 KaTeX 公式 (含 hero 卡片 1 个)，同步修正半角括号、直引号与全站统一术语 (`矢量场`、`环量积分`)，并建立至正文章节 `§1.2`/`§1.5`/`§1.6`/`§2.1`/`§2.3`/`§3.1`/`§3.6` 的 `.xref` 交叉引用。
- **入口与文档同步**：更新 `aerodynamics/index.html`、`index.html` (卡片标签统一为 `第 0–15 章`) 与 `README.md`。
- **质检与验收**：运行 `node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)，并专项校验 `#part0`/`#ch0`/`#ch0-1`–`#ch0-8` 唯一存在、无行内 `style=`、无 `katex-error`；本地浏览器实测桌面端 (`1280×800`) 与移动端 (`375×812`) 均 `0` 控制台报错、无横向溢出，侧栏目录展开/跳转、本页搜索 (`Laplace` / `Taylor`) 及 `.eq` / `.table-wrap` 容器滚动均正常，已直接推送 `origin/main`。

## 2026-12-13 · 空气动力学新增数学预习笔记网页 (math-preview.html)

- **三方待办巡检**：处理本地 `_inbox/aerodynamics/` (`Aerodynamics_数学预习笔记.md`、`todo.txt`)，顺带检查 Google Drive `_inbox` (空) 与 GitHub `agent-todo` Issues (0 个开放)。
- **内容整理与预渲染构建**：复用 `_templates/course-notes/` 样式与脚本体系，基于 `katex@0.16.47` 将 `Aerodynamics_数学预习笔记.md` 整理并预渲染为离线单文件 [aerodynamics/math-preview.html](aerodynamics/math-preview.html) (共 114 个 KaTeX 公式、8 个正文小节与参考资料，约 717 KB)，涵盖先修主题与 Anderson 第 6/7 版页码对照、直角/极/柱坐标转换与链式法则偏导推导、矢量代数与矢量场、Del 算子 (梯度/散度/旋度/Laplacian)、Laplace 方程与势流、Taylor 展开与物质导数、向量积分 (Gauss 散度定理与 Stokes 定理) 及阅读顺序自测；同步按 `AGENTS.md` 规范修正半角括号、直引号与术语 (`矢量场`、`环量`)。
- **全站登记与归档**：更新 `aerodynamics/index.html`、`index.html` 与 `README.md`；将已处理的 `_inbox/aerodynamics/` 文件归档至 `.agents/runtime/inbox-archive/2026-12-13-aerodynamics/`。
- **质检与验收**：运行 `node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)，并额外校验 `math-preview.html` 无 `katex-error`、未渲染公式与 JS 语法错误；内置浏览器因当前会话未在 Hub 窗口打开而未能执行在线截屏，已直接提交并推送 `origin/main`。

## 2026-12-12 · 新增课程 Project Management Principles 项目管理原理并入库 46 份资料

- **三方待办巡检**：检查本地 `_inbox/project-management-principal/` (46 份课程资料 + `todo.txt`)、Google Drive `_inbox` (空) 与 GitHub `agent-todo` Issues (0 个开放)。按讲义首页正式课程名规范化目录 slug 为 `project-management-principles`。
- **Google Drive 分流托管**：在 `stickydog-study-notes/courses/project-management-principles/` 下创建 `lectures/`、`tasks/`、`readings/` 子目录，将全部 46 份 PDF / DOCX / XLSX 资料规范化重命名为小写连字符格式后上传 (继承 `anyoneWithLink` 只读权限)，并登记至 `.agents/memory/drive-manifest.json` (全站累计 24 个目录、141 份文件)。
- **课程脚手架与笔记构建**：通过 `scripts/new-course.mjs` 初始化 `project-management-principles/`，从 Lecture 1–7 裁剪 20 幅核心图解至 `project-management-principles/_build/notes/images/`，编写 `01-ch1.html`–`07-ch7.html` 及附录 `90-appA.html`–`92-appC.html` (含价值交付系统、12 项原则、8 大绩效域、NPV/IRR/ROI 算例、WBS/PDM/CPM/PERT、质量与风险工具、合同类型、Tuckman 模型、EVM S 曲线与 4 阶段软件项目计算、ROAM 分析及 MCA / Spotify 延伸阅读，并随文标注第 6 讲 p. 13–14 `"EMV"` 与 p. 18 `"SV = 0"` / `"CV > 1"` 课件笔误)，经 `node scripts/build-notes.mjs project-management-principles` 生成单文件 `project-management-principles/course-notes.html` (186 个 KaTeX 公式，0 错误)。
- **全站登记与验收**：更新 `project-management-principles/index.html`、`index.html`、`AGENTS.md`、`README.md` 与 `.agents/memory/backlog.md`；浏览器实地验收桌面端 (`1280×800`) 与移动端 (`375×812`) 布局及交互 (修复第 3 章例 3.1 行间公式缺少 `.eq` 包裹导致的移动端横向溢出后复测通过，0 控制台报错)；将 `_inbox/project-management-principal/` 归档至 `.agents/runtime/inbox-archive/`。
- **质检门禁**：运行 `node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)。

## 2026-12-08 · 工程力学：交叉比对 Lecture 1–17 补全课程笔记缺失推导、例题与小测

- **逐页核查与勘误**：逐页比对全部 13 份讲义 (`lecture_1`–`8, 10, 11, 15, 16, 17.pdf`) 与 `mechanics/course-notes.html`，修正第 11 章 §11.1 将"承受竖直向下均布载荷 $q$ 的左侧水平悬臂段 3"误述为"带水平线载荷立柱"的错误，并随文勘误 Lecture 10 p. 11 与 Lecture 15 p. 20 原课件印刷笔误。
- **全书 14 处讲义内容补全**：
  - 第 1 章补入 Leonardo da Vinci 与 Newton 贡献细节；第 5 章补入极点准则正式表述、Box 5.10–5.11 基础判例及 Lecture 5 全部 6 道概念是非小测；第 6 章补全叠加原理两工况解析式 (Box 5.15)、非线性 $F$–$\Delta L$ 曲线说明 (Box 5.16) 及三铰刚架分体 6 方程与中间铰反力 $G_H, G_V$ (Box 5.17–5.18)；
  - 第 7 章补全 Box 6.6 27 杆起重机桁架 7 根零力杆解答、节点 $b$ 方程 (Box 6.8) 及完整 $10\times 10$ 系数矩阵表 ($\mathbf K\vec U + \vec L = \vec 0$)；第 8 章补入 Box 7.1 盛水斜梁对比、Box 7.6–7.7 积分推导及分布力矩合力矩/微分关系；
  - 第 10 章补入 Box 7.19 四类载荷对照表、例 1 过渡条件、例 2 关键值及第 11 讲实用作图法全三段完整截面解析与突变校核 (Box 7.29–7.33)；第 11 章补全 Box 8.1–8.4 刚架支反力、4 区段 $N/Q/M$ 全表及分叉节点闭合校核；
  - 第 12–14 章补全三自由度虚功展开 (Box 10.8/10.10)、$45^\circ$ 剪式升降机 ($B_V = \tfrac{7}{2}F$)、转动铰求弯矩 $M(x)$、法向力铰 vs 剪力铰极点图例 (Box 10.16–10.17)、弹性势能功积分推导、单质量振子 (Box 10.22)、随遇平衡高阶导数条件与 Euler–Eytelwein 双向滑动公式。
- **附录与质量门禁**：附录 A 增至 44 条公式、附录 B 增至 101 个术语 (保持原有 95 张 `<figure>` 编号零变动)；`node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)，并校验 0 个 KaTeX 错误、0 个未渲染公式及 0 处全角标点违规。

## 2026-12-07 · 工程力学：补全 W3/W9/W11 题图条件并修复 9 张配图裁切瑕疵

- **问题排查与修复**：对照全部手写板/filled 版与原版课件逐图核查后，更新 `make_figures.py` 重绘并替换 `mechanics/exercises/` 中 9 张配图：将 `w3-ex1` 至 `w3-ex4` 改从包含完整编号、力、角度与尺寸的 `EM1_CE_W3_slides _new.pdf` 裁剪；将 `w11-ex3.png` 扩大裁切范围至完整右端 `l` 标注与底部重力箭头 `G`，并补绘手写板 `EM1_CE_W11_slides-filled.pdf` p. 13 顶部的活动铰支座 `A` 与固定铰支座 `B` (同步更新 `08-w11.html` 图注)；扩大 `w9-ex2.png` 上边界以完整保留右上角 `a/2` (并遮白左上角页面标题)；微调 `w4-ex3`、`w4-ex4` 与 `w8-ex4-cut3` 裁切边界以去除边缘红框/红点杂色。
- **构建与校验**：重编 `mechanics/_build/exercises` 后执行 `node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)，并提交推送至 `origin/main`。

## 2026-12-07 · 工程力学：新增 Central Exercise W3–W11 与 Test Exam 习题网页并整合重点至课程笔记

- **新建习题集源码与构建**：新增 `mechanics/_build/exercises/` (`package.json` 锁定 `katex@0.16.47`、`build.js`、`template.html`、`src/01-w3.html` 至 `src/09-exam.html`)，预渲染生成离线单文件 `mechanics/exercises.html` (1254 个 KaTeX 公式，0 错误，约 2.22 MB)。从高清 PDF 裁剪 37 张原题与官方示意图，并用 Python/Matplotlib 精绘 17 张极点图、N/Q/M 内力图、势能曲线与力法基本体系图至 `mechanics/exercises/` (共 54 张，约 4.14 MB)。
- **SymPy 交叉验算与原件勘误**：逐题符号与数值验证全部 33 道题/子问 (含 W10 与 Test Exam Q4 的虚功 vs 平衡双法互证、Test Exam Q6 的力法 vs 刚度法互证)，以橙色 `.erratum` 框显式标注 W3-4、W4-2、W6-1/W6-2、W9-2、W11-1 手写稿及 Test Exam Q2 (`F_2 = 4l`) 印刷笔误；同步更正站点旧文中 "W3–W4 无手写解答" 的描述。
- **精炼整合进课程笔记**：更新 `mechanics/course-notes.html` (修正第 6 章沿袭的 W3-4 符号笔误，在第 5–14 章补充极点判据对照表、零力杆红线、W9 考试作图 6 项评分表、3D 拐角转换、虚功四步与双面摩擦要点；在附录 A/B/C 补充力法公式、2 个术语及 Test Exam Q6 力法四步速记，并建立与 `exercises.html#...` 双向锚点)。
- **站点、CI 与质检同步**：更新 `mechanics/index.html`、`index.html`、`.github/workflows/verify.yml`、`AGENTS.md`、`README.md` 与 `.agents/memory/backlog.md`；`node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)，并完成本地浏览器桌面端与移动端视觉及交互验收后推送 `main`。

## 2026-12-07 · 新增航空概论 Exercise 1–6 习题与解答网页及原 PDF 归档

- **新建习题集源码与构建**：新增 `introduction-to-aeronautics/_build/exercises/` (`package.json` 锁定 `katex@0.16.47`、`build.js`、`template.html`、`src/01-*.html` 至 `src/07-*.html`)，预渲染生成离线单文件 `introduction-to-aeronautics/exercises.html` (909 个 KaTeX 公式，0 错误，约 1.62 MB)，并裁剪 10 张课件原图及绘制 2 张对比曲线图 (`ex3-payload-range-compare.png`、`ex5-rcce-compare.png`) 至 `introduction-to-aeronautics/exercises/`。
- **内容编排与跨讲核验**：按 Exercise 1–6 + 终章总对比与考试速查编排，完整覆盖 United 777-200 示例与 Team 787 / A350 / A380 三组任务 (支持顶栏 "仅看 777 + 787" 筛选与全部展开/收起)，全部数值经 Python 复算并与下游基准及 Slide 58 总表对齐；对原课件 6 处笔误与缺省假设以橙色 `.erratum` 框显式标注。
- **隐私脱敏与 Drive 分流托管**：网页版剔除 Exercise 1 Slide 13 同学名单；对 `exercise-01.pdf` 删除第 13 页 (保留 18 页) 后连同 `exercise-02.pdf`–`exercise-06-solved.pdf` 一并上传至 Google Drive `stickydog-study-notes/courses/introduction-to-aeronautics/exercises/` 并登记于 `.agents/memory/drive-manifest.json`。
- **站点与 CI 同步**：更新 `introduction-to-aeronautics/index.html`、`index.html`、`.github/workflows/verify.yml`、`AGENTS.md` 与 `README.md`；本地执行 `node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)，并完成本地浏览器视觉与交互验收 (仅本地提交，待用户确认后推送)。

## 2026-12-04 · 修复 Verify Site CI 缺少 aerodynamics 构建依赖

- **根因定位**：`.github/workflows/verify.yml` 未包含 `aerodynamics/_build/exercises` 的 `npm ci` 步骤，导致 GitHub Actions 在干净的 Ubuntu Runner 上运行 `node scripts/check-site.mjs --check-builds` 时缺少 `katex` 依赖而失败。
- **修复与验证**：在 `.github/workflows/verify.yml` 补充 `Install build dependencies (aerodynamics)` (`npm ci`) 步骤；在本地 `aerodynamics/_build/exercises` 执行 `npm ci` 并重新运行 `node scripts/check-site.mjs --check-builds` 通过 (`0` 错误)。

## 2026-12-04 · 新增空气动力学 Anderson 习题与解答网页

- **新建习题集源码与构建**：新增 `aerodynamics/_build/exercises/` (`package.json` 锁定 `katex@0.16.47`、`build.js`、`template.html`、`src/01-*.html` 至 `src/09-*.html`)，预渲染生成单文件 `aerodynamics/exercises.html` (2725 个 KaTeX 公式，0 错误，约 5.26 MB)，并从 Anderson & Cadou 第 7 版教材裁剪 11 张附图至 `aerodynamics/exercises/`。
- **内容编排与功能**：按 `aerodynamics/course-notes.html` 五大部分与九大专题收录第 1–15 章共 103 道习题 (核心必做 54 题、巩固练习 49 题)，每题均附英文原题、逐步推导与数值验算、课程笔记 `#chX-Y` 锚点及补充说明，支持顶栏 "仅看核心必做" 筛选与全部展开/收起。
- **站点整合与校验**：更新 `aerodynamics/index.html`、`index.html` (保留原有 Tutorial 1–4 链接) 与 `AGENTS.md` 第 1 节页面表；`node scripts/check-site.mjs --check-builds` 全部通过 (`0` 错误)。

## 2026-12-02 · 每日巡检定时任务改为手动执行

- **停用每日定时新建对话任务**：移除 `~/.gemini/config/sidecars/stickydog-weekly-audit/sidecar.json` (`Study Notes Drive Inbox & Weekly Audit`)，消除每日 21:00 自动新建对话与弹窗通知；保留轻量事件监听哨兵 `Study Notes Inbox & Issue Watcher` (仅本地 `_inbox/` 或 `agent-todo` Issue 触发)。
- **新增手动技能**：新建 `.agents/skills/patrol-and-audit/SKILL.md`，支持按需通过 `/patrol-and-audit` 或对话指令手动巡检 Google Drive `_inbox`、本地 `_inbox/`、GitHub `agent-todo` Issues 及执行全站体检。
- **文档同步**：更新 `docs/ops-manual.md`、`docs/ops-manual.html`、`index.html` 页脚日期及 `.agents/memory/backlog.md`。

## 2026-12-01 · 新增自动运营操作手册 (Markdown 与离线 HTML)

- 新增 `docs/ops-manual.md` 与零外部依赖的单文件离线版 `docs/ops-manual.html` (含一次初始化、五大高频日常 SOP、PR 人工确认流程、四条红线与排障速查表)。
- 同步更新 `README.md` 目录说明与 `scripts/check-site.mjs` (`docs/*.md` 纳入排版与术语门禁)。
- 在首页 `index.html` 新增 `Operations 站点运营` 入口卡片链接至 `docs/ops-manual.html`。

## 2026-12-01 · 阶段 3：新课程模块化构建脚手架与无人值守巡航上线

- **新课程构建脚手架**：
  - 新建 `_templates/course-notes/` (`package.json` 锁定 `katex@0.16.47`、`base.css`、`base.js`、`template.html`、`index.template.html`)；
  - 新增 `scripts/build-notes.mjs` (KaTeX 预渲染、图片 base64 内嵌、侧栏目录与 hero 卡片自动生成) 与 `scripts/new-course.mjs` (一键脚手架)，并在外部临时目录端到端验证生成单文件 `course-notes.html` 通过；
  - 升级 `scripts/check-site.mjs` (`--check-builds` 自动覆盖 `*/_build/notes/`) 与 `.github/workflows/verify.yml`，同步更新 `.agents/skills/add-course/SKILL.md` 与 `README.md`。
- **本地投递与后台守护配置**：
  - 建立本地 `_inbox/` (已忽略于 `.gitignore`) 及五门课子目录与 `README.txt`；
  - 在 `~/.gemini/config/sidecars/` 创建 `Study Notes Inbox & Issue Watcher` (`stickydog-ops-watcher`，每 90 秒零模型消耗轮询本地 `_inbox/` 与 GitHub `agent-todo` Issues) 与 `Study Notes Drive Inbox & Weekly Audit` (`stickydog-weekly-audit`，每日 21:00 `Asia/Shanghai` 扫 Drive `_inbox` 并在周日执行全站巡检)。

## 2026-12-01 · 阶段 2：全量附件迁移至 Google Drive 与线上瑕疵修复

- **Google Drive 托管落地**：
  - 在 Google Drive 创建 `stickydog-study-notes/` (`_inbox`、`courses`、`_archive`)，并将 `courses/` 设为仅知道链接的人只读 (`anyone` / `reader`)。
  - 迁移全部 89 个 PDF / PPTX / ZIP 附件 (共 235.59 MB) 至 Drive，清单记录于 `.agents/memory/drive-manifest.json`。
  - 替换 5 门课目录页及 `structure-material/_build/exercises/src/60-hw.html` 共 101 处链接为 Drive 外链 (`target="_blank" rel="noopener"`)，重建 `structure-material/exercises.html`，并从 Git 移除全部 89 个二进制附件 (工作区体积降至 `98.86 MB`)。
- **线上体验修复**：
  - 从 `03-potential-flow-elements.ipynb` 重新执行导出 `03-potential-flow-elements.html` 为内嵌静态 PNG 图版 (消除 `./jupyter-matplotlib.js` 404 断图，保留原 `.ipynb`)；
  - 为 `aerodynamics/notebooks/01–03` 补充 `<meta name="robots" content="noindex, nofollow">`、favicon 与顶部 `.site-crumb` 返回导航；
  - 五门课 `course-notes.html` 统一改用 `"搜索本页… 按 / 聚焦"`，并实现目录抽屉与搜索结果框互斥关闭；
  - 修复 `structure-material/truss-stiffness-animation.html` 在窄屏 (`max-width:900px`) 下的 CSS Grid `1fr` 横向溢出；
  - 同步更新首页、5 个课程目录页与 5 个课程笔记页页脚日期为 `2026-12-01`，更新 `AGENTS.md` 与 `scripts/check-site.mjs` (增加 Drive ID 清单校验)。

## 2026-12-01 · 阶段 1：建立记忆闭环、专属技能与自动质检门禁

- **执行范围**：全站浏览器实地巡检 + 仓库初始化 + 阶段 1 基础设施落地 (未改动现有五门课网页正文及历史附件)。
- **线上巡检摘要**：
  - 实测 `https://stickydog.github.io/` 共 18 个 HTML 页面与约 164 条资料链接；整体排版、KaTeX 公式、深色模式及桌面/移动端基础布局良好。
  - 发现 4 项待确认问题 (`open-questions.md`)：`03-potential-flow-elements.html` 缺 `jupyter-matplotlib.js` (404)、笔记页 `"搜索全站…"` 文案歧义、Notebook 缺返回导航、抽屉与搜索框重叠/`526 px` 横向滚动条。
- **阶段 1 交付产物**：
  - 配置 `.gitignore` 忽略 `_inbox/` 与 `.agents/runtime/`；
  - 新建 `.agents/memory/` (`backlog.md`、`open-questions.md`、`ops-log.md`)；
  - 新建 `.agents/skills/` (`add-material`、`add-course`、`site-audit`)；
  - 升级 `AGENTS.md` (增加第十一节运营闭环与发布闸门) 与 `README.md` 目录说明；
  - 新增 `scripts/check-site.mjs` 自动质检脚本与 `.github/workflows/verify.yml` CI 工作流。
- **校验结果**：`node scripts/check-site.mjs --check-builds` 通过 (`0` 个错误)；两个 `_build/exercises/` 构建产物与已提交的 `exercises.html` 完全一致。
- **本机环境备忘**：
  - Windows PowerShell 下执行 npm 需使用 `npm.cmd` (执行策略限制 `.ps1`)；
  - 仓库 `.git/config` 已显式配置空 `helper =` + `helper = manager` 屏蔽系统 `helper-selector` 弹窗，避免后台自动推送挂起。
