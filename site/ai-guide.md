# 给 AI 的使用说明

本网站提供小组网站设计规范 0.2.0。用户说“设计参考本网站”时，先读取下方 Skill 入口，再按任务读取规则和资产；不要只模仿首页外观。用户明确要求和目标项目约束优先。无法读取必要内容时如实说明，不宣称已加载规范。

## 本次使用

默认仅用于当前页面任务，不安装 Skill，不修改目标项目的 AGENTS.md。

1. 读取 [SKILL.md](./skills/team-web-design/SKILL.md) 和 [视觉规范](./skills/team-web-design/references/design.md)。
2. 根据任务读取 [页面模式](./skills/team-web-design/references/patterns.md)；已有 React 项目再读 [React 接入](./skills/team-web-design/references/react.md)。复用目标项目的架构、依赖和组件。
3. 按需获取 [Tokens](./skills/team-web-design/assets/tokens.json)、[主题 CSS](./skills/team-web-design/assets/tokens.css)、[基础样式](./skills/team-web-design/assets/web.css)、[组件模板源码](./skills/team-web-design/assets/components.html) 和 [交互脚本](./skills/team-web-design/assets/web.js)。组件文件是模板源码，请读取源文本；页面预览见 [首页组件区](./index.html#components)。图标及许可证路径见 Skill。
4. 按 [交付检查](./skills/team-web-design/references/review.md) 验证。将所需资产保存到目标项目；单文件 HTML 按 Skill 内联，不让交付页面依赖本规范网站在线运行。

以上链接均相对本说明地址解析。Skill 内的相对链接继续相对各文件自身地址解析，保留网站部署前缀（例如 /webui/）。文档、Token 与组件均来自同一份仓库文件，不另维护规则副本。

## 长期使用

只有用户明确要求“安装规范”或“以后默认使用”时，才安装完整 Skill 并配置目标项目。

从 [来源仓库](https://git.woa.com/casonzhang/webui) 获取完整 skills/team-web-design/，安装到目标项目 .agents/skills/team-web-design/，在 AGENTS.md 中记录入口路径、版本与完整来源提交 SHA。保留已有配置和定制；已有副本先比较差异，不直接覆盖。安装步骤见 [维护说明](./maintenance.md)。无法访问仓库或确认来源提交时如实说明，不编造 SHA；网站文档仍可用于本次任务。

安装后按本地副本执行，不自动追随网站更新。规范使用不授予提交、推送、部署或外发权限。
