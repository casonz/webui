---
name: aha-web-design
description: 按统一的亮蓝主色、苹方与明暗主题风格，创建或修改独立 HTML、展示网站与 Web 工具。用于用户要求Aha-web-design或项目已接入此规范的界面工作。
---

# Aha-web-design

版本 **0.2.0 / pilot**。所有路径相对本 Skill 文件夹；资源随 Skill 一起分发。已安装的本地副本决定版本，不自动拉取远程资产。

来源仓库：[llcp-design/webui](https://git.woa.com/llcp-design/webui)，Git 地址 `https://git.woa.com/llcp-design/webui.git`，仓库目录 `skills/aha-web-design/`。安装或升级时获取完整目录并记录来源提交 SHA；升级前比较差异，保留已有定制。日常使用读取本地副本，无需联网。

先读 [视觉规范](references/design.md)，再根据任务读 [页面模式](references/patterns.md)。保留真实内容和已有项目架构；局部修改只调整受影响的区域。

## 按输出选择资产

- **独立 HTML**：读取 `assets/tokens.css` 和 `assets/web.css`，按需要复制 `assets/components.html` 中的片段。交付单文件时将 CSS 内联；需要对话框时内联 `assets/web.js`。原生 HTML、系统字体、无运行时外网请求是默认方式。
- `assets/components.html` 的 `template[data-component]` 是可复用演示来源；复制所需模板内容，不复制 template 外壳。交互演示同时使用 web.js，重复使用前同步修改 ID、标签与 ARIA 引用。规范站预览和复制内容由同一模板产生。
- **已有 Web 项目**：先确认技术栈、别名和已装组件。复用已有资产；使用本包语义变量定制，不为小幅视觉修改更换框架或组件库。
- **React + shadcn/ui**：再读 [React 接入](references/react.md)。使用 `assets/react/shadcn-theme.css` 映射颜色，用 `AhaSection.tsx` 和 `AhaEmptyState.tsx` 作为组合示例。缺少 shadcn 配置时，先确认项目依赖与任务范围，再决定是否接入。

## 生成时的具体判断

- 按阅读、展示或操作选择布局；不要把汇报页的巨型字号、80px 间距套在工具表单中。
- 样式数值来自 `assets/tokens.json` / 生成的 CSS。颜色使用语义变量；增加必要尺寸时先看现有尺度是否适用。
- 正文默认 16px、长文 18px、辅助信息和变量名 14px；控件默认 16px。引用语义字号 Token，移动端调整布局，不压小阅读和操作文字。12px 仅用于非必要元信息。
- 内容分区靠标题、留白与色面。只有独立对象、独立操作或需要突出的一组内容才用卡片。
- 不使用边框、描边或分隔线，以留白和色面分组；按钮、链接等非编辑控件的键盘焦点使用清晰的实色填充反馈；文本输入、选择框和可编辑区域保持原底色与文字色，以关联标签的实色色块提示焦点；正文、次要内容、说明分别用 ink / muted / faint。能用透明色适应背景时优先使用透明色，不降低整个容器的 opacity；按实际背景检查文字对比度。
- 文案默认直接命名内容和功能，减少不必要说明；不主动编写口号、广告语、价值宣言或装饰性副标题。页面首先展示实际内容。具体边界见视觉规范的“文案与内容”。
- 对比色成对使用。中性黑白灰用于界面表面，品牌和主操作统一使用 #26d0ff 与白字；选中态使用配对的主色浅底和文字，延展色仅用于少量局部内容色面；装饰配色不表达成功或失败。
- 图标统一使用 Phosphor Regular，默认 20px，紧凑场景 16px、currentColor。HTML 按需内联 `assets/icons/phosphor/` 并保留 MIT LICENSE；React 参见接入说明。纯图标按钮必须有可访问名称。
- 始终适配明暗两套主题，首次跟随系统；切换控件与目录按任务需要添加，无需复制展示站所有功能。
- 不将文档中的示例人员、进度或指标当成真实业务事实；缺少事实时保留用户内容或明确标记演示。

交付前按 [检查规则](references/review.md) 查看实际页面。只报告已运行的验证；没有浏览器时说明限制。规范使用不授予发布、部署、提交或外发权限。

品牌使用 --accent / --on-accent；主操作使用 --action / --on-action，均为 #26d0ff 配白字。悬停与按下分别使用品牌蓝 85% / 70% 透明背景，不新增其他蓝色色值。局部主色浅底使用品牌蓝 12% 透明背景 --brand-soft / --on-brand-soft；链接使用中性 --link / --link-hover。品牌蓝白字组合按用户指定保留；文字对比度以 4.5:1 为审计参考，低于参考值时如实提示，不阻止检查或部署。焦点对比度检查继续生效。延展色（如 --highlight-soft / --on-highlight-soft）按需少量使用，不作为全站背景或状态色。

标签与状态色使用语义 Token：信息亮蓝、成功青绿、警告琥珀、错误珊瑚；中性标签保持灰阶。渐变仅允许 #26d0ff 与白色，不混入灰色或透明端点。
