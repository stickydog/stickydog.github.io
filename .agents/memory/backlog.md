# 网站长期运营待办与路线图 (backlog.md)

> 记录分阶段建设计划、已知内容缺口与仓库体积基线；每次运营任务开工前先查阅，完成后更新状态。

## 一、Agent 长期运营三阶段路线图

- [x] **阶段 1：记忆与质检地基** (2026-12-01 完成)
  - 建立 `.agents/memory/` 持久化动态记忆与 `.agents/skills/` 专属 SOP
  - 升级 `AGENTS.md` 运营闭环与发布闸门规范
  - 上线 `scripts/check-site.mjs` 自动质检脚本与 GitHub Actions CI
- [x] **阶段 2：Google Drive 大附件托管打通 + 线上小瑕疵修复** (2026-12-01 完成)
  - 在 Google Drive 创建根目录 `stickydog-study-notes/` (`_inbox/`、`courses/`、`_archive/`)
  - 将全部 89 个 PDF / PPTX / ZIP 附件 (共 235.59 MB) 迁移至 Google Drive 并更新 101 处页面链接，登记于 `.agents/memory/drive-manifest.json`
  - 修复 Notebook 03 静态内嵌图、Notebook 01–03 返回导航、笔记页 `"搜索本页…"` 文案与抽屉重叠、桁架动画窄屏溢出
- [x] **阶段 3：新课程模块化脚手架 + 后台无人值守巡航上线** (2026-12-01 完成)
  - 建立新课程通用源码模板与 KaTeX 预渲染构建脚本 (`_templates/course-notes/`、`scripts/build-notes.mjs`、`scripts/new-course.mjs`)
  - 配置本地 `_inbox/`、轻量监听哨兵 Sidecar (`Study Notes Inbox & Issue Watcher`) 与每日晚间/周度巡检自动化任务 (`Study Notes Drive Inbox & Weekly Audit`) (2026-12-02 已停用每日定时任务，改为手动技能 `/patrol-and-audit`)

---

## 二、仓库体积与大文件基线 (2026-12-01 阶段 2 迁移后)

- **迁移前工作区体积**：约 286 MB (含 89 个 PDF / PPTX / ZIP 附件)
- **迁移后工作区体积**：`98.86 MB` (`172` 个 Git 跟踪文件；全部 PDF / PPTX / ZIP 已迁入 Google Drive `stickydog-study-notes/courses/`，清单见 `.agents/memory/drive-manifest.json`)
- **注**：大于 5 MB 的 HTML / `.ipynb` 网页正文 (`course-notes.html`、`01`/`02` 导出页) 属于网站核心页面，保留在 GitHub 仓库内。

---

## 三、现有课程资料已知缺口

- `aerodynamics/handwritten/`：手写笔记扫描 PDF (待添加)
- `mechanics/lectures/`：Lecture 1–17 中缺 Lecture 9、Lecture 12–14
- `mechanics/exercises/`：Central Exercise 缺 W1–W2、W7 (W3–W6、W8–W11 均已有手写解答并已整理至 `mechanics/exercises.html`)
- `mechanics/exam/`：Test Exam 原卷 PDF 无官方解答 (完整自解与验算已整理至 `mechanics/exercises.html#ex`)
- `structure-material/tutorials/`：缺 Tutorial 5 PDF (习题页包含 Tutorial 1–4、6)
- `flight-dynamics/handwritten/`：缺 Exercise 12 手写笔记 (已有 Exercise 1–11)
- `project-management-principles/`：2026-12-12 已完成全套入库 (Lecture 1–7、15 组课堂任务与 2 篇延伸阅读共 46 个附件托管于 Google Drive；已构建第 1–7 章 + 附录 A–C 课程笔记)
