# 待确认事项 (open-questions.md)

> 遵循 `AGENTS.md` 第十节铁律："拿不准处标注待确认，在回复中列出，不擅自改动。"
> 未经用户拍板前，Agent 不得擅自修改下列条目涉及的原有内容或规则。

## 待用户确认清单 (2026-12-01 全站巡检)

1. **`aerodynamics/notebooks/03-potential-flow-elements.html` 缺少 `./jupyter-matplotlib.js` (HTTP 404)**
   - **现象**：线上访问时请求 `./jupyter-matplotlib.js` 返回 404，导致交互式 `ipympl` 图表无法渲染。
   - **待确认**：因 `AGENTS.md` 第一节规定 Jupyter 导出页 "不改正文，只允许改 `<head>` 元信息"，请确认修复方案——是由用户重新导出为静态图片/嵌入资源版，还是授权 Agent 从 `.ipynb` 重新导出并替换？

2. **课程笔记顶栏搜索占位符文案与实际范围不一致**
   - **现象**：五门课 `course-notes.html` 顶栏输入框占位符均为 `"搜索全站… 按 / 聚焦"`，但实测仅搜索当前单页内容；且用户已明确长期运营不做全站搜索。
   - **待确认**：是否将五门课 `course-notes.html` 的搜索占位符统一改为 `"搜索本页… 按 / 聚焦"`？

3. **浏览器巡检发现的轻微交互与导航瑕疵**
   - **现象**：
     - `aerodynamics/notebooks/01–03` 缺少返回首页 / 课程页导航链接；
     - `course-notes.html` 同时展开搜索结果列表与左侧目录抽屉时存在视觉重叠；
     - `structure-material/truss-stiffness-animation.html` 在约 `526 px` 窄屏宽度下出现轻微横向滚动条 (在 `1280×800` 和 `375×812` 下正常)。
   - **待确认**：是否在阶段 2 一并修复这三处体验问题？

4. **历史大附件迁移至 Google Drive 的范围**
   - **现象**：仓库当前总体积约 `286 MB`，其中最大单文件为 `66.19 MB` 的手写笔记 PDF；所有 PDF / ZIP / PPTX 合计占仓库绝大部分体积。
   - **待确认**：阶段 2 迁移历史大附件时，是仅迁移 **大于 5 MB** 的大文件 (约 8 个文件，释放约 127 MB)，还是将 **全部已有 PDF / PPTX / ZIP** 统一迁入 Google Drive (同时保留 Git 仓库内的网页与代码文件)？
