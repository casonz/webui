# 小组网站设计规范 · 0.2.0

浅青色主题、苹方优先、明暗双模式。面向独立 HTML 与 Web 项目的设计资产。当前为试用版，示例中的项目、人员与进度均为演示数据。

## 本地查看

需要 Node.js 22+ 和 Python 3。无需安装 npm 依赖。

```sh
npm run dev
```

打开终端打印的本地地址。`npm run build` 生成静态站点与两个可下载包；`npm run check` 检查 Token、对比度、资源引用和打包完整性。

## 给 AI 使用

将 `skills/team-web-design/` 整个目录复制到目标项目的 `.agents/skills/team-web-design/`。也可以从站点下载 Skill ZIP，解压后复制其中的 `team-web-design` 文件夹。Skill 自带规则和资产，无需访问此仓库、联网或运行 MCP。

在目标项目的 AGENTS.md 中加入：

```md
网站界面使用 .agents/skills/team-web-design/SKILL.md 中的小组规范。
规范版本固定为 0.2.0；以项目中的副本为准，升级时审查差异。
```

然后对 AI 说：“用小组网站规范，把这份规划做成独立 HTML。”不同 Agent 的自动发现方式可能不同；无法发现时，直接提供 SKILL.md 路径。

## 资产在哪里

- `skills/team-web-design/assets/tokens.json`：颜色、字体、间距、圆角的唯一手写数值源。
- `skills/team-web-design/assets/tokens.css`：由 build 从 JSON 生成，勿单独修改。
- `skills/team-web-design/assets/web.css`、`web.js`：跨页面的原生样式与对话框行为。
- `skills/team-web-design/assets/icons/phosphor/`：Phosphor Regular 常用 SVG 与 MIT 许可证，供离线内联。
- `skills/team-web-design/assets/components.html`：可复制的语义化 HTML 片段。
- `skills/team-web-design/assets/react/`：使用项目已有 shadcn/ui 的组合组件与 Token 适配。
- `skills/team-web-design/references/`：风格、页面模式与交付检查。
- `site/`：展示站；`examples/`：三个真实可运行的示例；它们直接引用同一份资产。

独立 HTML 默认复制必要 CSS 到页面的 style 中。交互按需内联 web.js；纯文档无需脚本。字体使用系统字体，不依赖远程 CDN。

React 示例依赖目标项目已配置好的 React、shadcn/ui 及 `@/components/ui/*` 别名。本仓库不假装包含可运行的 React 工程，详见 React 接入文档。

## 更新与分发

修改 Token JSON 后运行 build 和 check。复查站点与三个示例，再同步 package.json、lock 文件和 Skill 中的版本。构建包随版本命名；项目安装的是完整本地副本，不静默追随主分支。

Git 仓库：https://git.woa.com/casonzhang/webui.git 。当前未部署，构建生成物保存在本地。
