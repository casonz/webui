# React / shadcn/ui 接入

提供主题适配和组合示例，不包含独立 React 工程。先检查目标项目的 package.json、components.json、已有组件与路径别名，不覆盖已有同名文件。

1. 导入 assets/tokens.css，再导入 assets/react/shadcn-theme.css。此适配使用完整 CSS 色值，适用于 Tailwind v4 或相同颜色消费方式；旧的 hsl(var(--background)) 配置需按项目方式调整。
2. 主题容器使用 data-theme="light" 或 data-theme="dark"。复用项目已有主题 Provider，把系统偏好与用户选择解析后写入此属性，并同步 shadcn 所需的 dark class。SSR 项目在首次绘制前初始化模式。不要在 React 中加载原生 web.js。
3. 主操作映射为品牌蓝与白字（--action / --on-action），品牌标记同样使用 --theme-accent / --on-accent；悬停与按下只改变品牌蓝背景透明度，次操作映射为反色强调。muted / accent 是 shadcn 保留名称；使用 --text-secondary / --theme-accent / --theme-tint 别名避免覆盖冲突。自定义组件不要用 --muted 当文字色。
4. 按需复用 TeamSection、TeamEmptyState 和 TeamFilter，并调整 @/components/ui/* 到项目真实路径。对话框、下拉菜单等复杂交互继续复用项目已有无障碍组件。

主题样式以色面替代边框；输入框使用弱色面，聚焦、输入和已有值时保持原底色、正文色与占位符色，不整块反色。输入控件和关联的可见 Label 必须作为 `.field` 的直接子级；焦点实色填充应用在 Label 上，不使用 ring 或 outline。搜索框、只读框、Select 和可编辑区域沿用此规则；自定义控件按实际焦点节点适配，不能直接套用全局背景覆盖。状态色使用 success / warning / danger / info 及对应 soft Token，不覆盖中性背景。

## 图标

使用官方 `@phosphor-icons/react`。先检查目标项目依赖，按其包管理器安装并锁定版本。默认 Regular 字重、20px，紧凑场景 16px，颜色继承 currentColor。

```tsx
import { DownloadSimpleIcon, XIcon } from "@phosphor-icons/react";

<Button>
  <DownloadSimpleIcon size={20} weight="regular" aria-hidden="true" />
  下载资料
</Button>
<Button variant="ghost" size="icon" aria-label="关闭">
  <XIcon size={20} weight="regular" aria-hidden="true" />
</Button>
```

按目标项目 Button API 调整，纯图标按钮操作区域至少 44px。SSR / React Server Components 从 `@phosphor-icons/react/ssr` 导入。也可按现有 SVG 管线复用本地资源，保留路径、viewBox 与 MIT 许可证，参见 [图标说明](../assets/icons/phosphor/README.md)。

官方文档：https://github.com/phosphor-icons/react

接入目标项目后运行其类型检查和明暗模式浏览器检查。本仓库没有 React 运行工程，不能把源码审阅当作运行验证。
