---
name: add-material
description: Ingest new course files from local _inbox/ or Google Drive _inbox/, route large attachments to Google Drive, update course index and homepage counts, run check-site.mjs, and log the change. Use when adding PDFs, handwritten notes, MATLAB code, lab files, or new notes to an existing course.
---

# 新增课程资料 SOP (add-material)

## 1. 开工前准备
1. 读取仓库根目录 `AGENTS.md`、`.agents/memory/backlog.md` 与 `.agents/memory/open-questions.md`。
2. 确认目标课程目录名 (`aerodynamics`、`structure-material`、`flight-dynamics`、`mechanics`、`introduction-to-aeronautics` 或已新建课程)。
3. 若收件箱中有 `todo.txt` 或关联 GitHub Issue，先完整读取要求；若存在内容歧义或疑似原课件错误，禁止猜测，立即降级为提 PR 并记录到 `open-questions.md`。

## 2. 命名与分流存储
1. 检查文件名是否符合 `AGENTS.md` 第八节：只用小写英文、数字和连字符 (`week05-boundary-layer.pdf`)；MATLAB 代码及其读取的数据文件保留原名。
2. **分流托管策略**：
   - **大附件 (PDF、ZIP、PPTX 或大于 5 MB 的资料文件)**：
     - 使用 `gdrive` CLI 上传至 Google Drive `stickydog-study-notes/courses/<course>/` (按需建子目录)；
     - 设为仅知道链接的人可查看 (`anyone` read-only)，获取共享 URL；
     - 在对应 `<course>/index.html` 中登记该链接，并在 `.tag` 中按规范标明来源、页数与文件大小 (例如 `46 页 · 66 MB`)；
     - 切勿将大附件提交进 Git 仓库。
   - **轻量代码与网页资源 (`.m`、`.ipynb`、页内 `<img>`、HTML/CSS/JS)**：
     - 放入对应课程子目录 (`code/`、`lab/`、`notebooks/`、`exercises/` 等) 并留在 Git 仓库内。
3. 若来自收件箱，处理成功后将原文件移入 Google Drive `_archive/` 或从本地 `_inbox/` 清理归档，避免下次重复处理。

## 3. 页面同步更新
1. 在 `<course>/index.html` 对应分区加入条目 (单文件用 `a`，多文件用 `div.card` + `.links`)。
2. 若需要把资料整理进 `course-notes.html` 或 `_build/exercises/src/*.html`：
   - 严格遵守 `AGENTS.md` 第二至五节 (术语、标点空格、半角括号、直引号、KaTeX 预渲染、图号连续)；
   - 若修改了习题页源文件，必须在对应 `_build/exercises/` 运行 `npm run build` 生成 `exercises.html`。
3. 更新 `<course>/index.html` 页脚日期为当天；若首页卡片数量变化，同步更新根目录 `index.html` 的 `.tag` / `.d` 与页脚日期。
4. 若某项资料填补了 `.agents/memory/backlog.md` 中的缺口，同步更新 `backlog.md`。

## 4. 验收与发布
1. 运行 `node scripts/check-site.mjs --check-builds`，确认 `0` 错误。
2. 对照 `site-audit` 技能检查改动页面渲染效果。
3. 若全部校验通过且未删除/重命名旧文件、无待确认事项：直接提交并 `git push origin main`，在 `.agents/memory/ops-log.md` 顶部追加记录。
4. 若存在待确认疑点或校验异常：推送到新分支并创建 PR，不要直接推送 `main`。
