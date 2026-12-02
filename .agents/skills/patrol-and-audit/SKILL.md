---
name: patrol-and-audit
description: Manually patrol Google Drive _inbox, local _inbox/, and GitHub open agent-todo Issues, process pending materials/courses, and optionally run a full site-audit with summary logging.
---

# 手动巡检与全站体检 SOP (patrol-and-audit)

> 用于替代原每日 21:00 自动定时任务。当需要检查 Google Drive `_inbox`、本地 `_inbox/`、GitHub `agent-todo` Issues 或执行全站体检时，手动调用本技能即可。

## 1. 读取规范与当前记忆
1. 阅读根目录 `AGENTS.md` 与 `.agents/memory/` (`backlog.md`、`open-questions.md`、`drive-manifest.json`、`ops-log.md` 最近条目)。

## 2. 巡检三方待办入口
1. **Google Drive `_inbox`**：运行 `gdrive readonly ls 19i3qgru-TLcOMlPzVWzZkjEgQwWitajV --json` 检查是否有新上传文件。
2. **本地 `_inbox/`**：检查 `_inbox/` 下各子目录是否有新文件 (忽略 `README.txt` 与 `.gitkeep`)。
3. **GitHub `agent-todo` Issues**：查询 `https://api.github.com/repos/stickydog/stickydog.github.io/issues?state=open&labels=agent-todo`，确认是否有待处理任务。

## 3. 处理新增资料或课程
1. 若发现新资料或待办任务，按 `.agents/skills/add-material` 与 `.agents/skills/add-course` 流程处理：
   - PDF / PPTX / ZIP 及大于 5 MB 的附件上传至 Google Drive `stickydog-study-notes/courses/<course>/`，设为 "知道链接的人可查看" 只读权限，并登记到 `.agents/memory/drive-manifest.json`。
   - 轻量代码与网页资源 (`.m`、`.ipynb`、页内 `<img>`、HTML/CSS/JS) 留在 Git 仓库内；Windows PowerShell 下运行 npm 使用 `npm.cmd`。
2. 已处理的 Google Drive `_inbox` 文件移动至 `_archive` (`1mEQHFVbCmVrz58tYT-5y0vHkK6rvTG0Y`)，本地 `_inbox/` 已处理文件按规清理或归档，避免重复触发。

## 4. 全站体检与日志记录
1. 按 `.agents/skills/site-audit` 流程运行 `node scripts/check-site.mjs --check-builds`，确认返回码为 `0` 且无错误。
2. 执行完整全站体检时，同步抽检线上或本地预览页面的渲染效果、公式显示、交互抽屉与外部 Drive 链接，并在 `.agents/memory/ops-log.md` 顶部追加本次巡检/体检摘要。
3. 若本次仅执行巡检且无任何待办任务、也未要求全站体检，保持仓库干净即可，不做无效提交。

## 5. 发布闸门 (AGENTS.md 第十一节)
- 满足直推条件 (`check-site.mjs --check-builds` 全绿、未删除或重命名已有用户文件、无未解决 "待确认" 疑点) 时，直接提交并 `git push origin main` (若 HTTP/2 推送异常，可回退 `git -c http.version=HTTP/1.1 push origin main`)。
- 若存在删除/重命名旧文件、疑似原课件错误需用户确认、大范围重构或校验异常，推送到新分支并创建 PR，同时将待确认事项写入 `.agents/memory/open-questions.md`。
