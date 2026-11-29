<div align="center">

<img src="assets/logo/logo.png" alt="JUST WORK — FUA Studio" width="240" />

<br/>

**JUST WORK** 是一个桌面工作助手：一个对话框 + 120 个技能。把要做的事说一句话，它给你一版能直接用的结果。

<br/>

<img src="https://img.shields.io/badge/version-1.0.4-blue.svg" alt="version"/>
<img src="https://img.shields.io/badge/license-GPLv3-blue.svg" alt="license"/>
<img src="https://img.shields.io/badge/Electron-31-blueviolet.svg" alt="electron"/>
<img src="https://img.shields.io/badge/skills-120-orange.svg" alt="skills"/>

<br/>

<img src="https://img.shields.io/github/issues/FUA-Studio/JUST-WORK?style=flat" alt="issues"/>

</div>

---

## 界面

| Just Working | Agent | Urgent |
|---|---|---|
| <img src="docs/screenshots/just-working.png" width="360"/> | <img src="docs/screenshots/agent.png" width="360"/> | <img src="docs/screenshots/urgent.png" width="360"/> |

| 技能库 | 用量管理（每日 token 柱状图 + 限额） |
|---|---|
| <img src="docs/screenshots/library.png" width="480"/> | <img src="docs/screenshots/usage.png" width="480"/> |

## 下载

Windows x64，两个都是单文件 exe，不用解压：

- 安装包：`JUST-WORK-1.0.4-x64.exe`（双击安装，向导式，**可自选安装目录**）
- 便携版：`JUST-WORK-1.0.4-portable.exe`（双击直接跑，不写注册表）

到 [Releases](https://github.com/FUA-Studio/JUST-WORK/releases) 下载。

## 用量管理

侧栏「用量」打开用量面板：

- 记录每天真实消耗的 token（输入 / 输出 / 合计），只存本机。
- 柱状图查看近 7 日 / 近 30 日 / 近 60 日 / 全部。
- 可设每日限额；到限额当天自动暂停模型调用（Urgent 纯计算工具不受影响），次日重置。

## 它怎么干活

就两条路，没有第三种：

1. **接了模型**：填了 Base URL + API Key，技能就转成提示词真的发给模型，模型回什么显示什么。
2. **没接模型**：Urgent 的纯计算工具（CSV→JSON、Base64、UUID 等）本地真算，出真实结果；其余技能只会提示去配模型，**不拿模板 / 草稿冒充结果**。

模型接口走 OpenAI 兼容的 `/chat/completions`，在主进程发请求，绕开 CORS，Key 只存本机 `localStorage`，不上传、不进安装包。

## 三种模式

| 模式 | 干什么的 | 预置技能 |
|---|---|---|
| Just Working（默认） | 文档、PPT、邮件、报表、简历 | 55 |
| Agent | 算法、后端、数据库、DevOps、安全 | 40 |
| Urgent | 文本、编码、时间、随机、数据转换 | 25 |

Urgent 跟 Agent 用右上角开关互切。

## 配模型

右下角模型按钮 → 选一个预置或「添加模型」。预置只帮你填好模型 ID 和 Base URL，**API Key 要自己填**，填了才真的发请求：

- AGNES ×4：`agnes-3.0-flash` / `agnes-3.0-pro` / `agnes-2.5-flash` / `agnes-2.5-pro`
- GPT 5.5 → 6.2：`gpt-5.5`、`gpt-5.6-sol`、`gpt-6-sol`、`gpt-6.1-sol`、`gpt-6.2-sol`、`gpt-6.2-astra`（旗舰）
- Claude 四系：`claude-fable-5-1`（最强）、`claude-opus-5-5`（默认款）、`claude-sonnet-5-5`（均衡）、`claude-haiku-5-5`（轻量）
- DeepSeek ×2：`deepseek-v4-pro`（旗舰）、`deepseek-flash`（当前即 V4.1-Flash，最新）

模型 ID 按 2026-11 各家官方源核对；各家会持续发新版，失效了直接在配置框改 ID 就行。DeepSeek、OpenAI 的兼容层和多数中转网关可直接用；**Anthropic 原生接口不是 OpenAI 格式**，得走兼容网关（Base URL 相应改成网关地址）。

## 加技能

- **导入 SKILL.md**：技能库右上角，一个 markdown 文件就是一个技能（frontmatter 的 name / description + 正文当任务说明）。
- **新建技能**：填名称、分类、模板，模板里 `{{input}}` 是你输入的原话、`{{date}}` 是今天。
- 导入的和新建的都存本机，能删。

## 自己跑

```
npm install
npm start        # 起应用
npm run dist:win # 出安装包 + 便携 exe
```

打包用 electron-builder。没装 git 的话，`scripts/upload.js` 走 GitHub API 推代码、`scripts/publish-release.js` 发 Release。

## 更新日志

- **v1.0.4**
  - 修复：打开「用量」等面板关闭后，全屏虚化（遮罩）残留不撤除的 bug。
  - 安装包改为向导式，**可自选安装目录**（原为一键安装、固定路径）。
  - 像素 logo 按像素块渲染（`image-rendering: pixelated`），侧栏不再发糊。
- **v1.0.3**
  - 新增用量管理：每日真实 token 用量（输入 / 输出 / 合计）+ 柱状图（近 7 / 30 / 60 日、全部）+ 每日限额，到限自动暂停模型调用。
  - 模型预置扩充：GPT 5.5→6.2（旗舰 `gpt-6.2-astra`）、Claude 四系（fable / opus / sonnet / haiku）、DeepSeek 两档；模型 ID 按各家官方源核对。
  - 内置技能改为真实 SKILL.md（frontmatter + 指令正文），可一键复制导出；`systemFor` 直接以正文喂模型。
  - 入场画面重做：大字 hero（工作=黄 / 开发=终端绿+光标 / 闪速=蓝），对话框居中下方，页面充实。
  - urgent 开关放大并常驻可见；去掉 chatbot 化呈现与营销文案。
  - 全新像素风 logo（整图使用，不裁切）。
- **v1.0.2**：模型预置与无 Key 行为修正（未配置时不输出模板内容）；技能模板 `{{date}}` 注入修复。
- **v1.0.1**：三模式 120 技能、SKILL.md 导入、模型配置（OpenAI 兼容）。
- **v1.0.0**：首个发布。

## 许可

GPL-3.0，见 [LICENSE](LICENSE)。
