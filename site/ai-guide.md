# 给 AI 的使用说明

本网站提供Aha-web-design 0.2.0。用户说“设计参考本网站”时，先读取下方 Skill 入口，再按任务读取规则和资产；不要只模仿首页外观。用户明确要求和目标项目约束优先。无法读取必要内容时如实说明，不宣称已加载规范。

## 本次使用

默认仅用于当前页面任务，不安装 Skill，不修改目标项目的 AGENTS.md。

1. 读取 [SKILL.md](./skills/aha-web-design/SKILL.md) 和 [视觉规范](./skills/aha-web-design/references/design.md)。
2. 根据任务读取 [页面模式](./skills/aha-web-design/references/patterns.md)；已有 React 项目再读 [React 接入](./skills/aha-web-design/references/react.md)。复用目标项目的架构、依赖和组件。
3. 按需获取 [Tokens](./skills/aha-web-design/assets/tokens.json)、[主题 CSS](./skills/aha-web-design/assets/tokens.css)、[基础样式](./skills/aha-web-design/assets/web.css)、[组件模板源码](./skills/aha-web-design/assets/components.html) 和 [交互脚本](./skills/aha-web-design/assets/web.js)。组件文件是模板源码，请读取源文本；页面预览见 [组件区](./specs/aha-web-design/index.html#components)。图标及许可证路径见 Skill。
4. 按 [交付检查](./skills/aha-web-design/references/review.md) 验证。将所需资产保存到目标项目；单文件 HTML 按 Skill 内联，不让交付页面依赖本规范网站在线运行。

以上链接均相对本说明地址解析。Skill 内的相对链接继续相对各文件自身地址解析，保留网站部署前缀（例如 /webui/）。文档、Token 与组件均来自同一份仓库文件，不另维护规则副本。

## 长期使用

只有用户明确要求“安装规范”或“以后默认使用”时，才安装完整 Skill；默认按当前工具支持的方式安装为用户级 Skill，供不同项目复用。

从 [来源仓库](https://git.woa.com/llcp-design/webui) 获取完整 skills/aha-web-design/。先确认当前工具支持的用户级技能目录或导入方式，不假设所有工具都使用 .agents/skills/。完整保留 SKILL.md、references/ 和 assets/，记录版本与完整来源提交 SHA。保留已有配置和定制；已有副本先比较差异，不直接覆盖。验证工具能发现该 Skill，告知安装位置和调用方式；后续相关界面任务优先使用它，遵循用户明确要求与项目约束。若只能手动导入，生成完整技能包并说明导入步骤，未完成导入前不得声称已安装。

默认不修改目标项目的 AGENTS.md；只有用户需要团队共享、固定项目版本或项目定制时，才按项目安装并记录入口、版本和来源。安装步骤见 [维护说明](./maintenance.md)。无法访问仓库、安装、验证或确认来源提交时如实说明，不编造 SHA；网站文档仍可用于本次任务。

安装后按本地副本执行，不自动追随网站更新。规范使用不授予提交、推送、部署或外发权限。
