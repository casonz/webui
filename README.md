# 设计规范库

首页按网站、单页和 PPT 展示规范。选中一套，点击「复制给 AI」，将复制的内容附在任务后面。AI 需要能访问该地址。离线使用可下载并解压完整 Skill。

本地首次运行需要 Node.js 22+ 和 Python 3，执行 `npm ci`、`npm run dev`。新增规范见 [维护说明](docs/maintenance.md)。发布前运行 `npm run build` 和 `npm run check`。

## Aha Web Design

亮蓝主色、苹方优先、明暗双模式。用于独立 HTML 和 Web 页面。

## 直接使用

给能访问内网的 AI 一句需求即可：

> 做一个留言板，设计参考 https://some.woa.com/webui/specs/aha-web-design/

网站提供 [AI 使用说明](https://some.woa.com/webui/ai-guide.md) 和完整规范、组件与资产。默认仅用于本次任务，不安装 Skill，也不修改目标项目的 AGENTS.md。AI 无法访问或读取不完整时应明确说明。

## 长期使用

需要经常使用时，复制下面的话给 WorkBuddy、CodeBuddy 等 AI 工具，按用户级安装一次，供不同项目复用：

> 从 https://git.woa.com/llcp-design/webui.git 获取Aha-web-design Skill（skills/aha-web-design/），按当前工具支持的方式安装为用户级 Skill，供不同项目复用，无需逐项目安装。先确认当前工具的技能目录或导入方式，完整保留 SKILL.md、references/ 和 assets/；已有副本先比较差异，保留配置与定制，不直接覆盖。记录版本与完整来源提交 SHA，验证工具能够发现该 Skill，并告知安装位置和调用方式。后续相关界面任务优先使用它，遵循用户明确要求与项目约束。不修改当前项目的 AGENTS.md，不自动追随远程更新。若只能手动导入，请生成完整技能包并说明导入步骤；无法访问、安装或验证时如实说明。

安装后使用本地副本，无需每次提供网址，不自动追随线上更新。“一次”指当前工具与安装环境；换工具或设备时需确认是否已安装。Skill 的自动调用取决于工具和任务，必要时直接说“用Aha-web-design”。

## 为什么 AI 可以通过一个链接使用规范

这套规范把使用入口、执行规则和可复用代码连在一起。用户提供网址后，AI 可以从首页找到使用说明，读取完整 Skill，再获取任务所需的 Token、组件和脚本，用于实际页面实现。

```text
用户需求 + 规范网址
  → 首页的 AI 使用说明
  → SKILL.md + 任务相关规则
  → Token、组件模板、样式与交互脚本
  → 在目标项目中实现并验证
```

网址用于发现规范；Skill 说明如何应用；资产提供实际实现。这个流程不需要专用 MCP 服务，但需要所用 AI 具备网页或文件读取能力，并能访问相应内网资源。

### 明确入口，按需读取

Aha 详情页通过普通链接提供 [AI 使用说明](site/ai-guide.md)，其中列出规范、页面模式、组件与资产的读取路径。[llms.txt](site/llms.txt) 提供补充导航，不假设所有 AI 都会自动发现或遵循它。

[SKILL.md](skills/aha-web-design/SKILL.md) 组织读取顺序：先读视觉规范，再按页面任务选择模式；已有 React 项目再读 React 接入说明。这样不用在每次提示词里重复整套规则，也避免每个小任务都加载所有资料。

### 规则和资产一起交付

规则描述如何选择布局、颜色、字体、组件与交互；资产让 AI 能直接复用已确定的实现，减少自行猜测数值和重新编写组件。

| 内容 | 来源 | 作用 |
| --- | --- | --- |
| 执行入口 | [SKILL.md](skills/aha-web-design/SKILL.md) | 组织规则、资产选择和交付流程 |
| 视觉与布局判断 | [视觉规范](skills/aha-web-design/references/design.md)、[页面模式](skills/aha-web-design/references/patterns.md) | 说明如何把规范用于不同内容 |
| 设计数值 | [tokens.json](skills/aha-web-design/assets/tokens.json) | 统一颜色、字号、间距与圆角 |
| 原生实现 | [web.css](skills/aha-web-design/assets/web.css)、[web.js](skills/aha-web-design/assets/web.js) | 复用样式及交互行为 |
| 组件模板 | [components.html](skills/aha-web-design/assets/components.html) | 提供可读取源码、可预览、可复制的组件 |
| React 接入 | [react.md](skills/aha-web-design/references/react.md) | 复用目标项目已有组件与主题体系 |
| 验证要求 | [review.md](skills/aha-web-design/references/review.md) | 指导实际页面的内容、视觉与交互检查 |

### 展示、复制与实现共用来源

`tokens.json` 是设计数值来源，`tokens.css` 由构建生成。组件演示只维护 `components.html` 中的模板：构建用它生成首页预览，复制按钮读取同一份初始模板内容。修改预览中的状态不会污染复制结果。

网站构建同时发布完整 `skills/aha-web-design/`，其中保留文档、资产、图标与许可证的相对路径。现有预览使用的 `system/` 也从同一份资产生成。两条发布路径不分别维护，检查器会逐文件比对源文件和生成物。

这让展示站与 AI 使用的代码保持同步。维护时修改源文件并重新构建，不直接修改生成的 CSS 或 `dist/`。

## 两种使用方式如何衔接

**临时使用**：AI 从网站读取规范和必要资产，完成当前页面任务；默认不安装 Skill，不修改目标项目的 `AGENTS.md`。需要的资产保存在目标项目中，单文件 HTML 按约定内联，不让交付页面依赖规范网站在线运行。文档相对链接保留 `/webui/` 等部署前缀。

**长期使用**：用户明确要求“安装规范”或“以后默认使用”后，AI 从 Git 获取完整 Skill，按当前工具支持的方式安装到用户级范围，记录版本与完整来源提交 SHA，并验证可发现和调用。默认不修改项目 `AGENTS.md`。只有需要团队共享、固定项目版本或项目定制时，才按项目安装并记录入口和来源。后续按本地副本执行；升级前比较来源提交差异，保留已有定制，不静默追随线上更新。

两种方式均复用目标项目已有架构、依赖和组件。规范接入不要求更换框架，也不授予提交、推送或部署权限。

## 如何维护这套方法

1. **先修具体页面**：通过预览、截图或明确反馈让 AI 修正布局与交互。只有多个场景都需要同一规则时，再调整共享规范，避免把每个局部例外写成全局要求。
2. **修改对应来源**：数值改 Token，组件改模板，使用判断改规则；导航文档链接到正式来源，不另复制一份视觉规则。
3. **构建并检查**：运行 `npm run build` 和 `npm run check`；修改检查器时再运行 `npm run test:design`。检查覆盖生成物同步、发布文档链接、部署路径边界、设计约束和 HTML 引用等。
4. **验证真实使用**：检查受影响的预览与复制内容，以及必要的明暗主题、移动布局和交互。目标业务项目仍使用自身构建与检查流程，安装 Skill 不会自动接入本仓库检查器。
5. **按版本分发**：规范当前版本为 **0.2.0 / pilot**。安装记录保留版本与来源提交，升级才有可比较、可追踪的依据。

## 能力与验证边界

提供链接不保证所有 AI 都会完整读取、正确应用规范。内网权限、工具读取能力和上下文限制都会影响结果；读取失败时应明确说明，不能假装已经遵循。不同 Agent 的 Skill 自动发现方式也可能不同，必要时直接给出本地 `SKILL.md` 路径。

自动检查不能替代实际页面验证。当前指定的品牌蓝配白字组合存在低于 WCAG AA 参考值的情况，检查器会如实提示；检查通过不代表页面整体符合 WCAG AA。当前验证记录见 [验证说明](docs/verification.md)。

本文描述仓库已实现的接入方式；线上网站需部署对应构建后才具备这些入口和资源。

[维护说明](docs/maintenance.md) · [视觉规范](skills/aha-web-design/references/design.md)
