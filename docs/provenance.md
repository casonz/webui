# 来源与取舍

2026-11-11，0.2.0。依据用户要求更新Aha-web-design。

视觉方向：灰阶层级、语义化明暗颜色、5px 基准间距、分层圆角、连续内容与宽松排版、柔和渐变，图标按用户选择采用 Phosphor Regular。

自行适配：依据最新要求，主 UI 画布、内容面、弱色面与中性文字改为纯黑白灰，去除暖色倾向；链接默认及悬停均不加下划线。品牌色改为浅青色 #b0ecf5；中英文以苹方 PingFang SC 为主，中文正文行高 1.7、标题行高 1.18–1.3；调整内容密度与移动端布局。交互和组件样式由本项目实现。

图标按用户要求恢复为 [Phosphor](https://phosphoricons.com/) Regular。本地资源来自官方 `@phosphor-icons/core@2.1.1` 的 Regular SVG 子集，保留原始路径与 MIT 许可证；页面仅添加尺寸与无障碍属性。React 按需使用官方 `@phosphor-icons/react`。

React 继续复用目标项目已有的 shadcn/ui，以本地语义变量适配，不新增运行时依赖。规范站、三个示例、React 适配共用同一份 Token。

旧版 doc-to-html.zip / Zirui HTML 仅是 0.1.0 的历史来源，不再定义当前配色、间距、圆角或图标规则。本仓库自身尚未选定开源许可证。
