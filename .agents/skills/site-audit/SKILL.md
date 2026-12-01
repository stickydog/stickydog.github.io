---
name: site-audit
description: Run deterministic site checks (scripts/check-site.mjs --check-builds), verify visual rendering and link integrity on modified pages, and enforce the direct-push vs PR-fallback release gate.
---

# 全站质检与验收 SOP (site-audit)

## 1. 自动质检脚本 (必跑)
在仓库根目录运行：
```bash
node scripts/check-site.mjs --check-builds
```
脚本会自动核对：
- `.nojekyll` 与 `robots.txt` (`Disallow: /`)；
- 仓库单文件体积 (`> 50 MB` 警告、`> 100 MB` 报错)；
- 所有受管 HTML 页面的 `<head>` 元信息 (`lang="zh-CN"`、`noindex, nofollow`、`viewport`、favicon、`<title>`)；
- 公式与模板残留 (`katex-error`、`{{ }}`、未渲染 `$` / `\(` / `\[`)；
- 排版与禁用术语 (全角括号 `（）`、弯引号 `“”`、`AGENTS.md` 第二节禁用词)；
- 站内全部相对路径链接与 `#id` 锚点有效性；
- `structure-material/_build/exercises/` 与 `flight-dynamics/_build/exercises/` 的构建产物与已提交 `exercises.html` 字节一致。

## 2. 浏览器视觉验收 (改动页面或周度巡检时执行)
- 对本次新增或修改的 HTML 页面进行本地静态预览 (或推送后访问线上页面)，检查：
  - 桌面端与移动端 (`375×812`) 无横向溢出或遮挡重叠；
  - KaTeX 公式、图片、折叠解答 `<details>`、侧栏目录与站内搜索交互正常；
  - 外部 Google Drive 附件链接可正常访问打开。

## 3. 发布闸门 (直推 vs PR 降级)
- **允许直接 `git push origin main`**：
  1. `node scripts/check-site.mjs --check-builds` 返回码为 `0`；
  2. 未删除或重命名已有用户文件 (除非用户在当次指令/Issue 中明确要求)；
  3. 本次变更不含未解决的 "待确认" 内容疑点。
- **必须降级为分支 + PR (禁止直推 `main`)**：
  1. 任意质检错误未修复，或习题/笔记构建与提交产物不一致；
  2. 涉及删除/重命名旧文件或大面积跨文件改动；
  3. 发现原课件/题目存在疑点需用户拍板 (同时将疑点写入 `.agents/memory/open-questions.md`)。

## 4. 收尾记录
- 每次提交前确认 `git status` 不含 `node_modules/`、`_inbox/`、`.agents/runtime/` 或临时文件；
- 提交信息使用简洁中文 (`课程名：改动摘要`)；
- 在 `.agents/memory/ops-log.md` 顶部追加本次验收与推送记录。
