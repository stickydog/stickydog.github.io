# 待确认事项 (open-questions.md)

> 遵循 `AGENTS.md` 第十节铁律："拿不准处标注待确认，在回复中列出，不擅自改动。"
> 未经用户拍板前，Agent 不得擅自修改下列条目涉及的原有内容或规则。

## 当前待确认事项

*(暂无未决事项)*

---

## 已解决事项 (2026-12-01 用户确认并在阶段 2 执行)

1. **`aerodynamics/notebooks/03-potential-flow-elements.html` 缺少 `./jupyter-matplotlib.js` (HTTP 404)**
   - **已确认方案**：从 `.ipynb` 重新导出静态内嵌图版替换原 HTML，同时保留原 `.ipynb` 供本地交互运行。
2. **课程笔记顶栏搜索占位符文案与实际范围不一致**
   - **已确认方案**：五门课 `course-notes.html` 统一改为 `"搜索本页…  按 / 聚焦"` 与 `aria-label="搜索本页"`。
3. **浏览器巡检发现的轻微交互与导航瑕疵**
   - **已确认方案**：阶段 2 一并修复 (为 Notebook 01–03 补充 `.site-crumb` 返回导航；目录抽屉与搜索结果框互斥关闭；修复 `truss-stiffness-animation.html` 在约 `526 px` 窄屏横向溢出)。
4. **历史大附件迁移至 Google Drive 的范围**
   - **已确认方案**：**全部迁移**——将仓库内全部 89 个 PDF / PPTX / ZIP 迁入 Google Drive `stickydog-study-notes/courses/`，保留 HTML、CSS/JS、页内 `<img>` 与 `.m`/`.ipynb` 在 GitHub。
