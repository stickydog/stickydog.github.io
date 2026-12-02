# `stickydog.github.io` Agent 自动运营操作手册

> 本手册面向日常电脑 + 平板高频学习与网站维护场景，覆盖从一次性初始化到日常 5 大高频操作、PR 人工确认与排障的全流程。
> 配套规范与动态记忆见 [AGENTS.md](../AGENTS.md)、[backlog.md](../.agents/memory/backlog.md)、[open-questions.md](../.agents/memory/open-questions.md) 与 [ops-log.md](../.agents/memory/ops-log.md)。

## 目录

- [第 0 部分：一次性初始化 (只需做 1 次，约 3 分钟)](#第-0-部分一次性初始化-只需做-1-次约-3-分钟)
- [第 1 部分：日常 5 大高频操作 SOP](#第-1-部分日常-5-大高频操作-sop)
- [第 2 部分：如何验收结果 & 处理安全降级 PR](#第-2-部分如何验收结果--处理安全降级-pr)
- [第 3 部分：防踩坑 4 条红线 & 常见排障](#第-3-部分防踩坑-4-条红线--常见排障)
- [第 4 部分：所有关键入口速查表](#第-4-部分所有关键入口速查表)

---

## 第 0 部分：一次性初始化 (只需做 1 次，约 3 分钟)

完成下面 5 步后，整套自动运营系统即进入长期无人值守状态：

### 0.1 绑定 Antigravity 项目工作区
1. 打开 Antigravity 桌面应用，在**左侧边栏**点击 **Projects**。
2. 点击添加 / 打开本地项目，选中目录：
   `C:\Users\Administrator\.gemini\antigravity\scratch\stickydog.github.io`
3. 绑定后，以后只要在该项目下新开对话或触发后台任务，系统都会自动读取 [AGENTS.md](../AGENTS.md) 与 `.agents/skills/`。

### 0.2 开启后台常驻与任务通知
1. 在 Antigravity **左侧边栏底部**点击 **Settings**。
2. 找到 **App Settings** 区域：
   - 打开 **Run in background** 开关 (点窗口右上角 `×` 关掉界面后，Antigravity 会缩进系统托盘继续巡航)；
   - 如希望长时间挂机不中断，可按需打开 **Keep computer awake**。
3. 找到 **Notifications** 区域，打开任务完成系统通知开关 (以后 Agent 自动上线或发 PR 时，桌面右下角会弹出提示)。

### 0.3 启用后台轻量监听哨兵 (巡检与体检已改为手动执行)
1. 打开 Antigravity **Scheduled Tasks / Automations** 管理面板 (可在对话中通过 `sidecar://dashboard` 跳转，或在左侧边栏直接点击 **Automations**)。
2. 找到 **`Study Notes Inbox & Issue Watcher`** (90 秒轻量监听，空转零消耗，平时不会新建对话或弹窗通知)：
   - 点击对应的 **Enable (启用)** 开关；
   - 如果界面提示绑定工作区，选择 `C:\Users\Administrator\.gemini\antigravity\scratch\stickydog.github.io`。
3. **Google Drive `_inbox` 巡检与全站体检**：已改为按需手动执行，不再每日 21:00 定时新建对话；需要巡检或体检时，在对话中运行 `/patrol-and-audit` 或直接告知 Agent 即可。

### 0.4 在 GitHub 仓库创建 `agent-todo` 标签
1. 浏览器打开 [GitHub Labels 页面](https://github.com/stickydog/stickydog.github.io/labels)。
2. 点击页面右上角绿色按钮 **New label**。
3. 在 **Label name** 输入框填写：`agent-todo` (严格小写、中间连字符，不要多打空格)。
4. 任选一个显眼颜色，点击绿色按钮 **Create label**。

### 0.5 固定两个常用投递入口 (强烈建议)
- **电脑端投递箱 (固定到快速访问)**：
  1. 打开 Windows 文件资源管理器，在顶部地址栏粘贴并回车：
     `C:\Users\Administrator\.gemini\antigravity\scratch\stickydog.github.io\_inbox`
  2. 退回上一级目录，右键点击 `_inbox` 文件夹 → 点击 **固定到快速访问 (Pin to Quick access)**。以后下完课件直接在左侧栏一秒拖入。
- **平板 / 手机端投递箱 (星标或收藏)**：
  - 打开 Google Drive [`_inbox` 文件夹](https://drive.google.com/drive/folders/19i3qgru-TLcOMlPzVWzZkjEgQwWitajV) → 点击顶部文件夹名右侧的 **⋮ / 星标** 加星标，方便 iPad GoodNotes 导出时直接选到。

---

## 第 1 部分：日常 5 大高频操作 SOP

### 场景 1：电脑刚下载了新课件 PDF / 习题解答 / 代码 (最高频)

**适用情况**：只需登记到网站下载，或顺便整理进课程笔记 / 习题页。

1. 打开资源管理器，点击左侧快速访问里的 **`_inbox`**，双击进入对应课程子目录 (`aerodynamics`、`flight-dynamics`、`mechanics`、`structure-material`、`introduction-to-aeronautics`)。
2. 把新下载的文件**直接拖进该课程子目录**。
3. **决定是否新建 `todo.txt`** (关键)：
   - **情况 A：只需要上传并登记到课程目录页** → **什么都不用写**，拖完文件关掉窗口即可。
   - **情况 B：需要把课件内容整理进笔记 / 习题页** → **等所有文件都拷贝完毕后**，在同目录右键 → **新建 → 文本文档** → 命名为 `todo.txt`，双击打开写 1–2 句话后按 `Ctrl + S` 保存，例如：
     ```text
     把刚拖进来的 lecture-09.pdf 整理成笔记对应章节，PDF 上传到 Google Drive 课件区，核对符号与术语表。
     ```
4. **之后你无需任何操作**：
   - 监听哨兵每 90 秒扫一次 `_inbox`；检测到新文件且连续 10 秒大小稳定后，自动唤醒后台 Agent。
   - Agent 自动将大附件 (PDF / PPTX / ZIP) 上传到 Google Drive `courses/<课程>/` 并登记到 [drive-manifest.json](../.agents/memory/drive-manifest.json)、把小代码留在 Git、按需写笔记并预渲染 KaTeX、更新目录页与首页计数、跑完 `node scripts/check-site.mjs --check-builds` 全绿后直接 `git push origin main`，并清理 `_inbox` 中已处理的文件。
   - 约 2–5 分钟后系统弹出完成通知，再过约 1 分钟在 [stickydog.github.io](https://stickydog.github.io/) 刷新即可看到更新。

### 场景 2：在 iPad (如 GoodNotes) 导出手写笔记

1. 在 GoodNotes 打开对应课程笔记本，点击右上角 **分享图标 (↑)** → 点击 **全部导出 (Export All)**。
2. 格式选择 **PDF** → 点击 **导出 (Export)** → 在共享面板中选择 **Google Drive (云端硬盘)**。
3. 点击底部目标位置，依次选择 **`我的云端硬盘` → `stickydog-study-notes` → `_inbox`** (若想指定课程，可点右上角新建文件夹图标，直接建同名课程文件夹如 `aerodynamics`)。
4. 点击右上角 **上传 (Upload)**。
5. **触发时机 (按需手动或 Issue 唤醒)**：
   - **手动巡检**：在 Antigravity 对话中调用 `/patrol-and-audit` 或直接让 Agent 扫描 Google Drive `_inbox`，即可按流程归档进 `courses/` 并更新网站；
   - **远程/随时唤醒**：在手机或电脑打开 GitHub 发一条带 `agent-todo` 标签的 Issue (写一句 "处理 Google Drive `_inbox` 里刚传的空气动力学手写笔记")，1–2 分钟内即会唤醒处理。

### 场景 3：复习看网站时发现公式笔误 / 术语错 / 想加勘误

1. 浏览器打开 [GitHub Issues 页面](https://github.com/stickydog/stickydog.github.io/issues)。
2. 点击页面右上角绿色按钮 **New issue**。
3. 填写内容：
   - **Title**：写清课程 + 位置 + 问题，例如：`飞行力学 §4.2 俯仰力矩正负号勘误`
   - **Add a description**：写清要怎么改，可直接粘贴截图 (`Ctrl + V`)。
4. 在页面**右侧栏**点击 **Labels** (或旁边的齿轮图标) → 勾选 **`agent-todo`** → 点击空白处收起菜单。
5. 点击右下角绿色按钮 **Create**。
6. **后续自动闭环**：1–2 分钟内后台自动开工，改完过质检直接推上线，并在该 Issue 下方留言汇报改动内容。

**常用 Issue 模板 (直接套用)**：

```text
位置：structure-material/exercises.html#t4
修改：补充说明此处屈曲系数查 HSB 表格第 X 页，原课件漏写系数 2。
```

```text
位置：mechanics/index.html
修改：把 Lecture 9 补齐后更新首页卡片简介，去掉 "缺 Lecture 9" 的提示。
```

### 场景 4：新学期开一门全新课程 (自动启用模块化脚手架)

**方式 A (推荐，有首批课件)**：
1. 打开资源管理器里的 **`_inbox`**。
2. 右键 → **新建 → 文件夹**，用**全小写英文 + 连字符**命名课程目录 (例如 `propulsion`、`orbital-mechanics`)。
3. 把首批课件全部拖进这个新文件夹。
4. 等文件拷完，最后在同目录新建 **`todo.txt`**，按如下 3 行写清信息并保存：
   ```text
   新增课程：Propulsion 推进原理
   首页排序：放在 Introduction to Aeronautics 之后
   需求：用模块化脚手架初始化课程目录与第 1–2 章笔记，原始 PDF 全部托管至 Google Drive。
   ```

**方式 B (仅想先搭空壳，稍后补资料)**：
- 直接发一条带 **`agent-todo`** 标签的 GitHub Issue，写明英文目录名、英文全称、中文名与首页排序，点 **Create** 即可。

### 场景 5：要做重型创意页面 (如新做一个交互动画 / 大改版)

这类需要边看效果边调细节的任务，不走收件箱，直接对话最顺手：
1. 打开 Antigravity，确认当前项目处于 **`stickydog.github.io`**。
2. 点击左侧边栏顶部的 **New Conversation**。
3. 直接提需求 (无需重讲网站规范，Agent 会自动读 [AGENTS.md](../AGENTS.md) 与记忆文件)，例如：
   > "帮我在飞行力学下新建一个纵向短周期模态的交互动画演示页，风格参考 `structure-material/truss-stiffness-animation.html`。"

---

## 第 2 部分：如何验收结果 & 处理安全降级 PR

### 2.1 日常怎么看 Agent 干了什么？
- **查运营流水账**：打开 [ops-log.md](../.agents/memory/ops-log.md)，最顶部就是最近一次执行的完整摘要。
- **查线上构建状态**：打开 [GitHub Actions](https://github.com/stickydog/stickydog.github.io/actions)，每次推送都有自动运行的 **`Verify Site`**，绿色对勾表示全站链接、排版、公式与构建一致性全部通过。

### 2.2 什么情况下会自动刹车提 PR？你该点哪些按钮？
遇到以下任一情况，Agent **不会直推 `main`**，而是推到新分支提 PR 并记录到 [open-questions.md](../.agents/memory/open-questions.md)：
- 需要删除或重命名你原有的文件；
- 课件公式或结论疑似有错、需要你人工确认；
- 质检脚本未通过或出现异常。

**你的确认步骤 (约 30 秒)**：
1. 浏览器打开 [GitHub Pull requests](https://github.com/stickydog/stickydog.github.io/pulls)，点击对应的 PR 标题进入。
2. 查看 **Conversation** 标签页里 Agent 留下的说明与待确认问题；如需细看改动，点击顶部 **Files changed** 标签页。
3. 决定去留：
   - **确认没问题，同意上线** → 切回 **Conversation** 标签页，拉到底部点击绿色按钮 **Merge pull request** → 点击 **Confirm merge** (约 1 分钟后线上生效)。
   - **需要调整** → 在底部评论框写明意见，点击 **Comment**，再给对应 Issue 补上 `agent-todo` 标签 (或在 Antigravity 提一句) 让它继续改。
   - **放弃这次改动** → 点击底部灰色按钮 **Close pull request**。

---

## 第 3 部分：防踩坑 4 条红线 & 常见排障

### 4 条日常红线 (务必遵守)
1. **不要自己手改本地仓库一半扔着不提交**：若偶尔需要手动改仓库里的 HTML / CSS，**先**到 Antigravity **Automations** 面板暂时关闭 **`Study Notes Inbox & Issue Watcher`** → 改完立刻 `git commit & push` → 再重新打开开关，避免和后台任务发生 Git 冲突。
2. **批量丢文件时，最后再保存 `todo.txt`**：一次要传 5–10 个课件时，先全部拖进 `_inbox/<课程>/`，最后一步再创建或保存 `todo.txt`，确保被合并成同一次完整任务。
3. **不要手动改名或删除 Google Drive 里 `stickydog-study-notes/` 的目录名与已有文件**：[drive-manifest.json](../.agents/memory/drive-manifest.json) 与网站外链绑定了这些目录和 File ID；如需替换旧 PDF，交给 Agent 用 `gdrive mutate update` 原位更新即可保留原链接不失效。
4. **不要往 `courses/` 里放隐私个人文档**：Google Drive 的 `courses/` 设为 "知道链接的人只读" 供网站链接使用；私密待处理文件只放 `_inbox/` 或 `_archive/`。

### 常见异常速查表

| 现象 | 原因 | 解决办法 |
|---|---|---|
| 往 `_inbox` 丢了文件，过 3 分钟还没动静 | ① Antigravity 已彻底退出；② 监听开关未开；③ 距上次触发不足 10 分钟防并发冷却期 | ① 打开 Antigravity 并确认 **Run in background** 已开；② 去 **Automations** 面板看开关是否启用；③ 查看日志 `C:\Users\Administrator\.gemini\antigravity\sidecar_data\stickydog-ops-watcher\logs\` |
| 刚推送完刷新网页还是旧内容 | GitHub Pages 构建有约 1 分钟延迟，或浏览器本地缓存 | 等待 60 秒后按 **`Ctrl + Shift + R`** 强制刷新 |
| 某次自动上线改错 / 不满意，想立刻撤回 | 需回滚最近一次提交 | 发一条 `agent-todo` Issue 写 "回滚最新一次提交"，或直接在 Antigravity 对话里说 "回滚最近一次 Commit 并推送" 即可恢复 |
| 电脑关机 / 休眠了一整天，期间在手机发了 Issue | 电脑未开机时本机哨兵暂停 | 下次开机打开 Antigravity 后，90 秒内哨兵会自动补扫并开始处理，不会漏单 |

---

## 第 4 部分：所有关键入口速查表

| 用途 | 入口 / 路径 |
|---|---|
| **线上学习网站** | https://stickydog.github.io/ |
| **GitHub 仓库主页** | https://github.com/stickydog/stickydog.github.io |
| **GitHub 提任务 (Issues)** | https://github.com/stickydog/stickydog.github.io/issues |
| **GitHub 标签管理 (建 `agent-todo`)** | https://github.com/stickydog/stickydog.github.io/labels |
| **GitHub 自动质检记录 (Actions)** | https://github.com/stickydog/stickydog.github.io/actions |
| **Antigravity 自动化控制面板** | Antigravity 左侧边栏 **Automations** (`sidecar://dashboard`) |
| **电脑端本地投递箱** | `C:\Users\Administrator\.gemini\antigravity\scratch\stickydog.github.io\_inbox` |
| **Google Drive 根目录 (`stickydog-study-notes`)** | https://drive.google.com/drive/folders/13kHiBGwKC-iTv1dTSAoNCCaeLWoZVnSp |
| **Google Drive 手机 / iPad 投递箱 (`_inbox`)** | https://drive.google.com/drive/folders/19i3qgru-TLcOMlPzVWzZkjEgQwWitajV |
| **Google Drive 公开附件库 (`courses`)** | https://drive.google.com/drive/folders/1Tom0VNFTCO68OA7rRtGyhb5gl7sfUkMg |
| **Google Drive 已处理归档 (`_archive`)** | https://drive.google.com/drive/folders/1mEQHFVbCmVrz58tYT-5y0vHkK6rvTG0Y |
| **运营日志 / 待办 / 规范** | [ops-log.md](../.agents/memory/ops-log.md) · [backlog.md](../.agents/memory/backlog.md) · [AGENTS.md](../AGENTS.md) |
