---
name: add-course
description: Create and register a brand-new course section in stickydog.github.io following AGENTS.md Section 8, setting up its directory, course index, course notes, homepage card, Google Drive folder, and memory registry.
---

# 新增课程 SOP (add-course)

## 1. 前置检查
1. 读取 `AGENTS.md` 第六节 (页面结构)、第八节 ("添加新课程") 与 `.agents/memory/backlog.md`。
2. 确认新课程的三个关键信息：
   - 英文目录名 (`kebab-case`，全小写英文与连字符) 与英文全称；
   - 中文课程名称；
   - 首页展示顺序与首期包含的资料/章节。

## 2. 一键初始化课程脚手架与托管目录
1. 优先使用模块化脚手架命令生成新课程目录、`<course>/index.html` 与 `<course>/_build/notes/`：
   ```bash
   node scripts/new-course.mjs --slug <course> --en "<English Name>" --zh "<中文名>"
   ```
   按需在 `<course>/` 下补充空子目录 (`code/`、`notebooks/` 等，仅放留在 Git 的代码与页内图)。
2. 使用 `gdrive` CLI 在 Google Drive `stickydog-study-notes/courses/` 下创建同名目录 `<course>/`，用于存放后续课程 PDF / PPTX / ZIP 大附件。

## 3. 编写与构建课程内容
1. **课程目录页 `<course>/index.html`**：
   - 脚手架已按 `mechanics/index.html` 骨架生成；补充 `<title>`、`h1`、`.sub`、各资料分区与页脚日期；
   - 确认所有资源与返回首页链接均为相对路径 (`../favicon.svg`、`../assets/site.css`、`../`)。
2. **课程笔记 `<course>/course-notes.html`**：
   - 遵循 `AGENTS.md` 第六节第 5 条骨架与第七节设计变量；
   - 编辑 `<course>/_build/notes/course.json`、`src/*.html` (内嵌图放在 `images/` 并用 `src="images/xxx.png"` 引用) 与可选 `extra.css`，然后运行：
     ```bash
     node scripts/build-notes.mjs <course>
     ```
     自动完成 KaTeX 预渲染、图片 base64 内嵌、侧栏目录与 hero 卡片同步生成。
   - 新出现的专业术语先检索全站附录 B；全站都没有时采用规范译名并记入 `.agents/memory/open-questions.md` 建议补进 `AGENTS.md`。

## 4. 全站登记与自检
1. 在根目录 `index.html` 的 `<main>` 中按顺序新增课程 `<section>` (含课程笔记卡片 + 资料目录卡片)，同步更新 `<meta name="description">` 与页脚日期。
2. 更新 `README.md` 目录树、更新 `AGENTS.md` 第一节课程列表、更新 `.agents/memory/backlog.md`。
3. 运行 `node scripts/check-site.mjs --check-builds`，确认所有内部链接、锚点、KaTeX 公式和排版规则全绿。
4. 完成后写入 `.agents/memory/ops-log.md`；如无待确认项且质检全绿，直接 `git push origin main`。
