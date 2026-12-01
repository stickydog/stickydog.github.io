# 网站长期运营待办与路线图 (backlog.md)

> 记录分阶段建设计划、已知内容缺口与仓库体积基线；每次运营任务开工前先查阅，完成后更新状态。

## 一、Agent 长期运营三阶段路线图

- [x] **阶段 1：记忆与质检地基** (2026-12-01 完成)
  - 建立 `.agents/memory/` 持久化动态记忆与 `.agents/skills/` 专属 SOP
  - 升级 `AGENTS.md` 运营闭环与发布闸门规范
  - 上线 `scripts/check-site.mjs` 自动质检脚本与 GitHub Actions CI
- [ ] **阶段 2：Google Drive 大附件托管打通 + 线上小瑕疵修复**
  - 在 Google Drive 创建根目录 `stickydog-study-notes/` (`_inbox/`、`courses/<course>/`、`_archive/`)
  - 按用户确认的迁移范围将大 PDF / PPTX / ZIP 迁至 Google Drive 并更新课程目录页链接
  - 按 `open-questions.md` 确认结果修复线上巡检发现的小瑕疵 (Notebook 03 断图、搜索提示文案等)
- [ ] **阶段 3：新课程模块化脚手架 + 后台无人值守巡航上线**
  - 建立新课程通用源码模板与 KaTeX 预渲染构建脚本 (`_build/course-notes/` 脚手架)
  - 配置本地轻量监听哨兵 Sidecar + 周度巡检自动化任务 (`sidecar.json`) 并完成端到端验收

---

## 二、仓库体积与大文件基线 (2026-12-01 巡检)

- **仓库总大小**：约 286 MB (GitHub 建议控制在 1 GB 以内)
- **大于 5 MB 的大附件清单 (待阶段 2 按确认范围迁移至 Google Drive)**：
  - `66.19 MB` · `structure-material/handwritten/structure-material-handwritten-notes.pdf`
  - `25.14 MB` · `aerodynamics/lab/aerodynamics-lab.pptx`
  - `7.29 MB` · `introduction-to-aeronautics/lectures/lecture-07.pdf`
  - `6.21 MB` · `mechanics/exercises/ce-w11-slides-filled.pdf`
  - `6.01 MB` · `mechanics/exercises/ce-w10-slides-filled.pdf`
  - `5.76 MB` · `introduction-to-aeronautics/lectures/lecture-05.pdf`
  - `5.48 MB` · `mechanics/exercises/ce-w06-slides-filled.pdf`
  - `5.10 MB` · `introduction-to-aeronautics/lectures/lecture-06.pdf`
- **注**：大于 5 MB 的 HTML / `.ipynb` 网页正文 (`course-notes.html`、`01`/`02` 导出页) 属于网站核心页面，保留在 GitHub 仓库内。

---

## 三、现有课程资料已知缺口

- `aerodynamics/handwritten/`：手写笔记扫描 PDF (待添加)
- `mechanics/lectures/`：Lecture 1–17 中缺 Lecture 9、Lecture 12–14
- `mechanics/exercises/`：Central Exercise 缺 W1–W2、W7；W3–W4 无手写解答
- `mechanics/exam/`：Test Exam 暂无解答
- `structure-material/tutorials/`：缺 Tutorial 5 PDF (习题页包含 Tutorial 1–4、6)
- `flight-dynamics/handwritten/`：缺 Exercise 12 手写笔记 (已有 Exercise 1–11)
