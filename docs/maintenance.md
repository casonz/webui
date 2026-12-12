# 维护说明

面向规范维护者与项目接入者。设计师使用入口见 [使用说明](../README.md)。

## 本地查看

需要 Node.js 22+ 和 Python 3。首次运行或锁文件变化后先执行 `npm ci`。

```sh
npm run dev
```

打开终端打印的本地地址。`npm run build` 生成静态站点；`npm run check` 检查 Token、对比度、资源引用和 Skill 本地链接。文字对比度低于 4.5:1 时仅提示，不阻止检查或部署；焦点对比度及其他检查仍会拦截错误。

## 新增规范

1. 在 `skills/` 下新建一个目录，例如 `studio-notes`。目录名也是永久链接中的 ID，用小写英文字母、数字和单连字符，最多 64 字符。
2. 写一份 `DESIGN.md`，用一级标题命名规范，二级标题组织规则。支持 Markdown 表格、列表和代码块。正文不嵌入原始 HTML。可在同目录放置 16∶9 的 `cover.png`、`cover.webp` 或 `cover.jpg` 作为封面。
3. 默认分类为单页，版本为 0.1.0。需要自定义时加上下面的 `spec.json`。只保留实际提供的字段和文件。

```json
{
  "name": "工作室汇报",
  "version": "0.1.0",
  "types": ["ppt"],
  "description": "适用于工作室的项目回顾。",
  "tags": ["复盘", "项目"],
  "design": "DESIGN.md",
  "cover": "cover.png",
  "examples": [{"name":"季度回顾","path":"examples/index.html"}],
  "template": "assets/template.potx"
}
```

类型可组合 `website`、`webpage` 和 `ppt`。资源路径相对规范目录。示例 HTML 应有一个一级标题，并使用包内相对路径。先检查源码与素材的发布权限，目录内所有公开文件都会随站点和 ZIP 分发。只接入已审查的可信内容，不能放密钥、符号链接、外部仓库或未经审查的脚本。

提供 `SKILL.md` 时保留原文，其中的 name 要与目录名一致。省略时自动生成基础指令，只写入构建产物。已有 Skill 可用 design 字段指向实际规则正文。规范有专用工作流时应自行提供完整指令。

运行 `npm run dev` 检查封面、正文、示例与复制地址。运行 `npm run check` 校验链接和压缩包。更新同一套规范时保留目录名，调整版本并同步更新示例和截图。构建会重新生成目录、AI 入口和当前版本下载包，历史版本在 Git 中维护。

## Aha Web Design 的接入

网站构建同时发布 `ai-guide.md`、`llms.txt` 与完整的 `skills/aha-web-design/`。Aha 详情页链接到 AI 使用说明，临时使用不再要求访问 Git；用户明确要求长期安装时，仍从 Git 获取完整目录并记录来源提交。文档使用相对链接，以兼容 `/webui/` 部署前缀。`system/` 保留供现有预览使用，两份发布路径均由同一份资产生成并检查同步。

### 用户级安装（默认）

从 Git 获取完整 `skills/aha-web-design/`，按当前工具支持的用户级目录或导入方式安装。完整保留入口、规则、资产和许可证；已有副本先比较差异。记录仓库地址、版本与完整来源提交 SHA 到安装记录中，不为此修改项目的 `AGENTS.md` 或 Skill 执行规则。验证工具能够发现 Skill，告知安装位置与调用方式。

- CodeBuddy Code 官方支持用户级目录 `~/.codebuddy/skills/`；参见 [技能系统](https://www.codebuddy.ai/docs/cli/skills)。其他产品形态和版本先确认各自支持方式。
- WorkBuddy 先确认当前版本的技能安装能力；官方提供“添加技能 → 上传技能”导入本地技能包的入口，参见 [技能说明](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)。若无法直接安装，生成完整技能包，交由用户导入后再验证，不把准备好文件当成安装成功。

用户级安装用于当前工具与安装环境，不能保证其他工具或设备已安装。自动调用取决于工具和任务，必要时直接提供 Skill 名称或入口路径；不通过改写全局规则来强制加载每个任务。

可直接复制规范站“使用方式”中的安装提示词。

### 项目级安装（按需）

需要团队共享、固定项目版本或项目定制时使用。先确认目标工具支持的项目技能目录；下面以支持 `.agents/skills/` 的工具为例，CodeBuddy 项目级目录为 `.codebuddy/skills/`，不要照搬路径。

从 Git 获取规范，需要仓库访问权限。在目标项目根目录运行以下命令；如果已有 Skill 副本，先比较差异，不直接覆盖。

```sh
skill_source=$(mktemp -d)
git clone --depth 1 --branch main https://git.woa.com/llcp-design/webui.git "$skill_source/webui" &&
  test ! -e .agents/skills/aha-web-design &&
  mkdir -p .agents/skills &&
  cp -R "$skill_source/webui/skills/aha-web-design" .agents/skills/aha-web-design &&
  git -C "$skill_source/webui" rev-parse HEAD
```

记录输出的提交 SHA。Skill 自带规则和资产，安装后使用本地副本，无需联网或运行 MCP。

在目标项目的 AGENTS.md 中加入：

```md
网站界面使用 .agents/skills/aha-web-design/SKILL.md 中的Aha-web-design 规范。
规范版本固定为 0.2.0；来源 https://git.woa.com/llcp-design/webui.git 。
来源提交：<填写安装时记录的完整 SHA>。以项目中的副本为准，升级时审查差异。
```

安装后对 AI 说：“用Aha-web-design，把这份规划做成独立 HTML。”不同 Agent 的自动发现方式可能不同；无法发现时，直接提供 SKILL.md 路径。

## 资产在哪里

- `skills/aha-web-design/assets/tokens.json`：颜色、字体、间距、圆角的唯一手写数值源。
- `skills/aha-web-design/assets/tokens.css`：由 build 从 JSON 生成，勿单独修改。
- `skills/aha-web-design/assets/web.css`、`web.js`：跨页面的原生样式与对话框行为。
- `skills/aha-web-design/assets/icons/phosphor/`：Phosphor Regular 常用 SVG 与 MIT 许可证，供离线内联。
- `skills/aha-web-design/assets/components.html`：按钮、表单、表格的唯一演示模板来源。构建嵌入规范站，复制按钮读取同一份初始内容；使用时复制所选 template 的内容。
- `skills/aha-web-design/assets/react/`：使用项目已有 shadcn/ui 的组合组件与 Token 适配。
- `skills/aha-web-design/references/`：风格、页面模式与交付检查。
- `site/`：展示站；`examples/`：三个真实可运行的示例；它们直接引用同一份资产。

独立 HTML 默认复制必要 CSS 到页面的 style 中。交互按需内联 web.js；纯文档无需脚本。字体使用系统字体，不依赖远程 CDN。

React 示例依赖目标项目已配置好的 React、shadcn/ui 及 `@/components/ui/*` 别名。本仓库不假装包含可运行的 React 工程，详见 React 接入文档。

## 更新与分发

本仓库的 Agent 默认入口是根目录 `AGENTS.md`。先读 Skill，再按任务读取规则；组件复用现有资产，避免为每个页面重新定义样式。

修改组件只改 `assets/components.html` 中的模板，不在 `site/aha.html` 或 `site/app.js` 中另写一份示例。原生交互示例共用 `web.js`；复制后同时引入 tokens.css、web.css 与 web.js，重复使用时同步修改 ID 及其引用。

每次修改后运行 `npm run build` 和 `npm run check`。检查覆盖规范入口、源文件与生成物同步、组件模板同步、颜色 Token、黑白灰基础色、禁用描边、青白渐变、对比度及 HTML 引用。修改检查器时运行 `npm run test:design`，用违规样例验证拦截能力。检查覆盖当前仓库的 CSS、HTML、SVG 和常见 JS / TSX 样式写法，不能替代浏览器或目标 React 工程验证。

这些命令属于规范源码仓库。其他项目安装 Skill 后仍需使用自身构建、检查与浏览器流程；安装 Skill 不代表已自动接入此仓库的检查脚本。升级通过版本与来源提交 SHA 追踪，不能静默覆盖已有副本。

修改 Token JSON 后运行 build 和 check。复查站点与三个示例，再同步 package.json、lock 文件和 Skill 中的版本。用户级与项目级安装都使用完整本地副本，不静默追随主分支。升级时在来源仓库比较已记录 SHA 与目标提交的差异，合并已有定制后更新完整 Skill 目录，并同步安装记录；项目级安装同时更新对应项目指令文件中的版本和来源提交。

Git 仓库：https://git.woa.com/llcp-design/webui.git 。网站：https://some.woa.com/webui/ 。构建生成物保存在 `dist/`，通过 `deploy.sh` 发布。
