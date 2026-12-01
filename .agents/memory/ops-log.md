# 网站运营与变更日志 (ops-log.md)

> 每次 Agent 完成资料入库、课程新增、故障修复或全站巡检后，在此文件顶部追加一条简洁记录。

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
