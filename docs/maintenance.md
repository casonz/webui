# 维护说明

面向规范维护者与项目接入者。设计师使用入口见 [使用说明](../README.md)。

## 本地查看

需要 Node.js 22+ 和 Python 3。无需安装 npm 依赖。

```sh
npm run dev
```

打开终端打印的本地地址。`npm run build` 生成静态站点；`npm run check` 检查 Token、对比度、资源引用和 Skill 本地链接。文字对比度低于 4.5:1 时仅提示，不阻止检查或部署；焦点对比度及其他检查仍会拦截错误。

## 给 AI 使用

网站构建同时发布 `ai-guide.md`、`llms.txt` 与完整的 `skills/team-web-design/`。首页链接到 AI 使用说明，临时使用不再要求访问 Git；用户明确要求长期安装时，仍从 Git 获取完整目录并记录来源提交。文档使用相对链接，以兼容 `/webui/` 部署前缀。`system/` 保留供现有预览使用，两份发布路径均由同一份资产生成并检查同步。

从 Git 获取规范，需要仓库访问权限。在目标项目根目录运行以下命令；如果已有 Skill 副本，先比较差异，不直接覆盖。

```sh
skill_source=$(mktemp -d)
git clone --depth 1 --branch main https://git.woa.com/casonzhang/webui.git "$skill_source/webui" &&
  test ! -e .agents/skills/team-web-design &&
  mkdir -p .agents/skills &&
  cp -R "$skill_source/webui/skills/team-web-design" .agents/skills/team-web-design &&
  git -C "$skill_source/webui" rev-parse HEAD
```

记录输出的提交 SHA。Skill 自带规则和资产，安装后使用本地副本，无需联网或运行 MCP。

在目标项目的 AGENTS.md 中加入：

```md
网站界面使用 .agents/skills/team-web-design/SKILL.md 中的小组规范。
规范版本固定为 0.2.0；来源 https://git.woa.com/casonzhang/webui.git 。
来源提交：<填写安装时记录的完整 SHA>。以项目中的副本为准，升级时审查差异。
```

也可以直接交给 AI 安装：

> 从 https://git.woa.com/casonzhang/webui.git 获取 main 分支，将 skills/team-web-design/ 完整安装到当前项目的 .agents/skills/team-web-design/，保留已有副本并先比较差异。在 AGENTS.md 中记录使用的 Skill 路径、版本和来源提交 SHA。读取该目录的 SKILL.md，再按规范完成页面。若无法访问仓库，明确说明，不要假装已加载规范。

安装后对 AI 说：“用小组网站规范，把这份规划做成独立 HTML。”不同 Agent 的自动发现方式可能不同；无法发现时，直接提供 SKILL.md 路径。

## 资产在哪里

- `skills/team-web-design/assets/tokens.json`：颜色、字体、间距、圆角的唯一手写数值源。
- `skills/team-web-design/assets/tokens.css`：由 build 从 JSON 生成，勿单独修改。
- `skills/team-web-design/assets/web.css`、`web.js`：跨页面的原生样式与对话框行为。
- `skills/team-web-design/assets/icons/phosphor/`：Phosphor Regular 常用 SVG 与 MIT 许可证，供离线内联。
- `skills/team-web-design/assets/components.html`：按钮、表单、表格的唯一演示模板来源。构建嵌入规范站，复制按钮读取同一份初始内容；使用时复制所选 template 的内容。
- `skills/team-web-design/assets/react/`：使用项目已有 shadcn/ui 的组合组件与 Token 适配。
- `skills/team-web-design/references/`：风格、页面模式与交付检查。
- `site/`：展示站；`examples/`：三个真实可运行的示例；它们直接引用同一份资产。

独立 HTML 默认复制必要 CSS 到页面的 style 中。交互按需内联 web.js；纯文档无需脚本。字体使用系统字体，不依赖远程 CDN。

React 示例依赖目标项目已配置好的 React、shadcn/ui 及 `@/components/ui/*` 别名。本仓库不假装包含可运行的 React 工程，详见 React 接入文档。

## 更新与分发

本仓库的 Agent 默认入口是根目录 `AGENTS.md`。先读 Skill，再按任务读取规则；组件复用现有资产，避免为每个页面重新定义样式。

修改组件只改 `assets/components.html` 中的模板，不在 `site/index.html` 或 `site/app.js` 中另写一份示例。原生交互示例共用 `web.js`；复制后同时引入 tokens.css、web.css 与 web.js，重复使用时同步修改 ID 及其引用。

每次修改后运行 `npm run build` 和 `npm run check`。检查覆盖规范入口、源文件与生成物同步、组件模板同步、颜色 Token、黑白灰基础色、禁用描边、青白渐变、对比度及 HTML 引用。修改检查器时运行 `npm run test:design`，用违规样例验证拦截能力。检查覆盖当前仓库的 CSS、HTML、SVG 和常见 JS / TSX 样式写法，不能替代浏览器或目标 React 工程验证。

这些命令属于规范源码仓库。其他项目安装 Skill 后仍需使用自身构建、检查与浏览器流程；安装 Skill 不代表已自动接入此仓库的检查脚本。团队升级通过版本与来源提交 SHA 追踪，不能静默覆盖业务项目。

修改 Token JSON 后运行 build 和 check。复查站点与三个示例，再同步 package.json、lock 文件和 Skill 中的版本。项目安装的是完整本地副本，不静默追随主分支。升级时在来源仓库比较已记录 SHA 与目标提交的差异，合并项目定制后更新完整 Skill 目录，并同步 AGENTS.md 中的版本和来源提交。

Git 仓库：https://git.woa.com/casonzhang/webui.git 。当前未部署，构建生成物保存在本地。
