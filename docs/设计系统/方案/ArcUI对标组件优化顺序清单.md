# Arc UI 对标组件优化顺序清单

本清单基于 Vision Design System 全库 **55 个导出组件** 的真实源码依赖关系（拓扑验证 `0` 违例）与实现复杂度排序，用于逐个组件对标本地 `AI Design System/designsystem`（Arc UI）吸收其编码、A11y、UI 细节与交互动效优点。

## 排序原则

1. **拓扑依赖优先**：任何被其他组件引用的基础组件，严格排在引用它的复合组件之前，避免上层组件改造后因底层变更反复返工。
2. **高复用原子优先**：同层级内，被引用次数越多（如 `icons` 被 37 个组件引用、`button` 被 21 个组件引用）、职责越单一的原子组件越靠前。
3. **由简到繁推进**：全库划分为 **6 个阶段（阶段 0 → 阶段 5）**，从零依赖基础原子逐步过渡到浮层、选择器、树形控件及表格/菜单/AI 套件。

## 已完成的基础能力专项

- [x] **焦点环交互规范**：三态焦点环收敛（通用控件外扩 `2px` 轮廓、表单输入框纯 `1px` 语义边框、禁用态与暗色适配），见 [焦点环交互规范](../设计规范/焦点环交互规范.md)
- [x] **字体与排版体系**：全面切换跨平台系统字体栈、收敛字重（400/500/600，禁用 700）、`tabular-nums` 与移动端 `16px` 输入防放大，见 [设计基础](../设计规范/设计基础.md)
- [x] **图标组件（#1 `icons`）**：合并业务扩展 SVG、24px→2px 等比缩放与 `<12px` 固定 `1px` 线宽、原生 `<svg focusable="false">` 直出、`currentColor` 归一化、全量 `iconRegistry` 拆分子路径
- [x] **折叠面板（#22 `accordion`）**：自适应全宽、`inert` 与完整 WAI-ARIA + 方向键导航、双线消除与表面色修正、`ChevronDown` 提亮、非对称动效与 `multiple` / `size="lg"` / 插槽上下文组合

---

## 阶段 0：零依赖基础原子（13 个）

不依赖库内其他组件，优先统一底层令牌、状态机、无障碍与微动效标准。

| 顺序 | 状态 | 组件 | 前置依赖 | 被引用数 | Arc UI 对标组件 | 重点吸收与检查项 |
| :---: | :---: | :--- | :--- | :---: | :--- | :--- |
| 01 | [x] | [icons](../../../projects/design-system/src/components/icons) | 无 | 37 | `lucide-react`、`*-marks.tsx`、`icon-morph` | 已完成原生 `<svg>` 直出、线宽规则与注册表拆分（后续按需评估 `icon-morph` 双态形变） |
| 02 | [ ] | [config-provider](../../../projects/design-system/src/components/config-provider) | 无 | 4 | 主题 tokens、`theme-switch` | 主题/密度上下文透传、暗色四层表面衔接与 `prefers-reduced-motion` 联动 |
| 03 | [ ] | [divider](../../../projects/design-system/src/components/divider) | 无 | 3 | `design.md` 边界规范 | 1px 细线语义令牌、水平/垂直间距、带文字分割线排版与 `role="separator"` |
| 04 | [ ] | [scroll-shadow](../../../projects/design-system/src/components/scroll-shadow) | 无 | 3 | `scroll-area` | 滚动条细化、顶部/底部渐变遮罩时机、容器尺寸监听与性能开销 |
| 05 | [ ] | [file-icon](../../../projects/design-system/src/components/file-icon) | 无 | 1 | `*-marks.tsx` | 原生 `focusable="false"`、统一 `a11y(label)` 模式、暗色背景可读性 |
| 06 | [ ] | [checkbox](../../../projects/design-system/src/components/checkbox) | 无 | 5 | `checkbox` | 勾选路径描边过渡、半选态清晰度、按压微缩放反馈、键盘与组合无障碍 |
| 07 | [ ] | [radio](../../../projects/design-system/src/components/radio) | 无 | 1 | `radio-group`、`radio-cards` | 选中圆点缩放弹簧、方向键组内漫游、卡片态/说明文字扩展性 |
| 08 | [ ] | [progress-bar](../../../projects/design-system/src/components/progress-bar) | 无 | 0 | `progress`、`usage-meter` | 无过冲平滑进度过渡、`tabular-nums` 数值展示、`role="progressbar"` 语义 |
| 09 | [ ] | [progress-circle](../../../projects/design-system/src/components/progress-circle) | 无 | 1 | `activity-rings`、`gauge` | 环形描边平滑过渡、小尺寸线宽清晰度与无障碍数值播报 |
| 10 | [ ] | [slider](../../../projects/design-system/src/components/slider) | 无 | 0 | `slider`、`elastic-slider`、`ruler-slider` | 拖拽手感与刻度吸附、悬浮数值反馈、全键盘步进（方向键/Home/End/PageUp/Down） |
| 11 | [ ] | [rate](../../../projects/design-system/src/components/rate) | 无 | 1 | `rating` | 悬停预览过渡、点选轻弹性反馈、半星与键盘方向键/读屏支持 |
| 12 | [ ] | [input-textarea](../../../projects/design-system/src/components/input-textarea) | 无 | 0 | `textarea` | 字数统计 `tabular-nums`、自动增高体验、`1px` 焦点边框与只读/错误态 |
| 13 | [ ] | [button-split](../../../projects/design-system/src/components/button-split) | 无 | 0 | `split-button`、`button-group` | 主/副按钮视觉一体化、中间分割线与焦点环层级（z-index）、触摸目标尺寸 |

---

## 阶段 1：单依赖核心基础组件（12 个）

仅依赖阶段 0（主要是 `icons` 或 `config-provider`），完成本阶段后即可解锁全库核心交互层。

| 顺序 | 状态 | 组件 | 前置依赖 | 被引用数 | Arc UI 对标组件 | 重点吸收与检查项 |
| :---: | :---: | :--- | :--- | :---: | :--- | :--- |
| 14 | [ ] | [loading](../../../projects/design-system/src/components/loading) | `icons` | 6 | `morph-loader`、`text-shimmer`、`skeleton` | 加载动效节奏、`text-shimmer` 流光细腻度、`prefers-reduced-motion` 降级与 `role="status"` |
| 15 | [ ] | [badge](../../../projects/design-system/src/components/badge) | `icons` | 6 | `badge` | 语义色对比度（明/暗）、圆点与数字紧凑比例、`tabular-nums` |
| 16 | [ ] | [featured-icon](../../../projects/design-system/src/components/featured-icon) | `icons` | 6 | `design.md` 容器规范、`empty-state` | 强语义与克制视觉边界、明暗主题底色层次与图标居中对齐 |
| 17 | [ ] | [tooltip](../../../projects/design-system/src/components/tooltip) | `config-provider` | 3 | `tooltip` | 展开/关闭延迟与成组快速切换（warmup）、出入微位移、键盘聚焦与 `Escape` 关闭 |
| 18 | [ ] | [link](../../../projects/design-system/src/components/link) | `icons` | 0 | `button`、`link-unfurl` | 下划线过渡、外链标识与 `rel="noopener noreferrer"`、禁用态语义处理 |
| 19 | [ ] | [toggle-button](../../../projects/design-system/src/components/toggle-button) | `icons` | 1 | `toggle-group`、`action-swap` | `aria-pressed` 语义、选中态切换与图标微过渡、按压轻缩放 |
| 20 | [ ] | [segmented](../../../projects/design-system/src/components/segmented) | `icons` | 1 | `segmented-control` | **高收益**：选中态滑块平滑位移（参考 `layoutId` 滑块过渡）、方向键切换与等宽/自适应布局 |
| 21 | [ ] | [breadcrumb](../../../projects/design-system/src/components/breadcrumb) | `icons` | 1 | `breadcrumb` | 当前页 `aria-current="page"`、长路径省略与截断体验、分隔符对齐 |
| 22 | [x] | [accordion](../../../projects/design-system/src/components/accordion) | `icons` | 0 | `accordion` | 已完成全量重构（P0 布局/A11y/边线 + P1 视觉/非对称动效 + P2 多选/尺寸/上下文） |
| 23 | [ ] | [input](../../../projects/design-system/src/components/input) | `icons` | 1 | `input`、`password-field` | 前后缀/清空按钮显隐过渡、错误抖动或清晰状态切换、`--font-field-size` 窄屏适配 |
| 24 | [ ] | [input-number](../../../projects/design-system/src/components/input-number) | `icons` | 0 | `number-field`、`scrub-input` | 步进按钮长按/键盘上下微调、`tabular-nums`、边界值禁用反馈与精度处理 |
| 25 | [ ] | [input-search-box](../../../projects/design-system/src/components/input-search-box) | `icons` | 2 | `search-field`、`expanding-search` | 搜索清空按钮过渡、快捷键提示 `kbd` 扩展、筛选按钮状态与无障碍标签 |

---

## 阶段 2：核心高频控件与基础展示组件（10 个）

`button` 被 21 个组件引用、`avatar` 被 8 个组件引用、`tag` 被 5 个组件引用，本阶段是全库视觉与手感的定型关键。

| 顺序 | 状态 | 组件 | 前置依赖 | 被引用数 | Arc UI 对标组件 | 重点吸收与检查项 |
| :---: | :---: | :--- | :--- | :---: | :--- | :--- |
| 26 | [ ] | [button](../../../projects/design-system/src/components/button) | `icons`、`loading` | 21 | `button`、`action-button`、`copy-button` | **最高优先级核心**：按压轻缩放（排除浮层锚点）、图标/加载态切换平滑过渡、纯图标按钮对象化 `label` 约束 |
| 27 | [ ] | [toggle](../../../projects/design-system/src/components/toggle) | `icons`、`loading` | 0 | `switch`、`billing-toggle` | 滑块无过冲阻尼、按压微拉伸（active thumb）、加载态衔接与键盘空格反馈 |
| 28 | [ ] | [avatar](../../../projects/design-system/src/components/avatar) | `badge`、`icons` | 8 | `avatar`、`avatar-group`、`presence-stack` | 图片加载失败兜底、头像组叠层描边与悬停微散开、状态徽标精确定位 |
| 29 | [ ] | [tag](../../../projects/design-system/src/components/tag) | `badge`、`checkbox`、`icons` | 5 | `badge`、`chip-group`、`tag-input` | 可关闭标签移除过渡、可选中标签反馈、紧凑排布与颜色对比度 |
| 30 | [ ] | [card](../../../projects/design-system/src/components/card) | `button` | 0 | `card`、`expandable-card`、`metric-card` | 可点击卡片交互反馈、表面层级与阴影克制度、头部/底部插槽间距规范 |
| 31 | [ ] | [alert](../../../projects/design-system/src/components/alert) | `button`、`icons` | 1 | `alert`、`announcement-bar` | 关闭退场平滑收起、语义色文字/背景对比度、`role="alert"` / `role="status"` 区分 |
| 32 | [ ] | [code-block](../../../projects/design-system/src/components/code-block) | `button`、`scroll-shadow` | 1 | `code-block`、`install-snippet`、`copy-button` | 复制按钮图标平滑切换（复制→对勾 `ActionSwap`）、等宽禁连字与横向滚动阴影 |
| 33 | [ ] | [tabs](../../../projects/design-system/src/components/tabs) | `badge`、`button`、`icons` | 1 | `tabs` | **高收益**：选中指示条平滑滑动、WAI-ARIA `tablist`/`tabpanel` 与方向键切换、溢出滚动 |
| 34 | [ ] | [pagination](../../../projects/design-system/src/components/pagination) | `button`、`icons` | 0 | `pagination` | `tabular-nums` 等宽页码防跳动、极简模式与跳转输入校验、无障碍当前页 `aria-current` |
| 35 | [ ] | [code-experience](../../../projects/design-system/src/components/code-experience) | `avatar`、`icons` | 0 | `code-block`、`code-suggestion`、`timeline` | 代码行高密度对齐、行内评论按钮聚焦显隐、Blame 条信息密度与暗色可读性 |

---

## 阶段 3：反馈浮层与轻复合组件（11 个）

涵盖浮层进退场动效、焦点陷阱/焦点还原、遮罩层级与表单时间类复合控件。

| 顺序 | 状态 | 组件 | 前置依赖 | 被引用数 | Arc UI 对标组件 | 重点吸收与检查项 |
| :---: | :---: | :--- | :--- | :---: | :--- | :--- |
| 36 | [ ] | [message](../../../projects/design-system/src/components/message) | `featured-icon`、`icons`、`loading` | 0 | `toast`、`toast-stack`、`undo-toast` | 多条堆叠平滑位移、悬停暂停倒计时、退出快于进入、支持撤回/操作槽位 |
| 37 | [ ] | [notification](../../../projects/design-system/src/components/notification) | `avatar`、`button`、`featured-icon`、`icons` | 0 | `toast-stack`、`notification-center` | 通知卡片堆叠与展开动效、长内容排版、关闭焦点处理与 `aria-live` 礼貌播报 |
| 38 | [ ] | [popover](../../../projects/design-system/src/components/popover) | `button`、`featured-icon`、`icons` | 0 | `popover`、`confirm-popover`、`hover-card` | 锚点方向感知出入动效、`Escape`/点击外部关闭与焦点回退、确认气泡简洁排版 |
| 39 | [ ] | [modal](../../../projects/design-system/src/components/modal) | `button`、`featured-icon`、`icons` | 1 | `dialog`、`confirm-morph` | 遮罩与弹窗缩放淡入节奏、严格焦点陷阱（Tab 循环）与关闭还原焦点、滚动锁 |
| 40 | [ ] | [drawer](../../../projects/design-system/src/components/drawer) | `button`、`icons`、`modal` | 0 | `drawer`、`sheet-stack` | 侧边滑入无过冲曲线、多层抽屉叠加层次、头部/底部吸顶滚动阴影与焦点管理 |
| 41 | [ ] | [form](../../../projects/design-system/src/components/form) | `button`、`icons`、`tooltip` | 0 | `accessibility.md`、`multi-step-form` | 校验错误平滑展开（避免突然撑跳）、`aria-describedby` 错误绑定、必填/选填视觉克制 |
| 42 | [ ] | [upload](../../../projects/design-system/src/components/upload) | `button`、`icons`、`loading` | 0 | `file-upload`、`file-dropzone` | 拖拽悬停高亮反馈、上传进度平滑过渡、失败重试行内反馈与键盘可触发 |
| 43 | [ ] | [description](../../../projects/design-system/src/components/description) | `alert`、`icons`、`tag` | 0 | `card`、`metric-card` | 折叠标题动效对齐 `Accordion`、长字段换行/截断保护、多列响应式对齐 |
| 44 | [ ] | [markdown](../../../projects/design-system/src/components/markdown) | `code-block` | 0 | `realtime-stream`、`text-reveal` | 流式输出尾部光标/淡入平滑度、排版间距与代码块/表格宽内容溢出治理 |
| 45 | [ ] | [time-picker](../../../projects/design-system/src/components/time-picker) | `button`、`divider`、`icons` | 0 | `time-picker`、`time-dial` | 滚轮列吸附手感、`tabular-nums` 居中对齐、键盘 spinbutton 无障碍与面板出入动效 |
| 46 | [ ] | [date-picker](../../../projects/design-system/src/components/date-picker) | `button`、`icons` | 1 | `date-picker`、`date-range-picker`、`calendar` | 日历切月过渡、区间选区视觉连续性、方向键跨日/跨周导航与快捷选项体验 |

---

## 阶段 4：导航、选择与树形复合组件（4 个）

强依赖阶段 2–3 的按钮、头像、标签与浮层规范。

| 顺序 | 状态 | 组件 | 前置依赖 | 被引用数 | Arc UI 对标组件 | 重点吸收与检查项 |
| :---: | :---: | :--- | :--- | :---: | :--- | :--- |
| 47 | [ ] | [dropdown](../../../projects/design-system/src/components/dropdown) | `avatar`、`button`、`checkbox`、`divider`、`icons` | 3 | `dropdown-menu`、`context-menu`、`user-menu` | 子菜单悬停安全区、菜单项高亮丝滑过渡、搜索框与方向键焦点管理 |
| 48 | [ ] | [select](../../../projects/design-system/src/components/select) | `avatar`、`dropdown`、`icons`、`loading`、`tag` | 1 | `select`、`multi-select`、`combobox`、`morph-select` | 多选标签自适应排版、远程搜索加载与空态、`combobox` ARIA 完整支持 |
| 49 | [ ] | [tree-view](../../../projects/design-system/src/components/tree-view) | `button`、`checkbox`、`icons`、`tag` | 0 | `tree-view` | 节点展开收起平滑动效、WAI-ARIA `tree`/`treeitem` 与左右上下方向键漫游、缩进引导线 |
| 50 | [ ] | [page-header](../../../projects/design-system/src/components/page-header) | `breadcrumb`、`button`、`featured-icon`、`icons`、`tabs`、`tag` | 0 | `breadcrumb`、`tabs`、`screen-shell` | 信息层级收敛（标题/元信息/操作区比例）、窄屏折行适配与返回交互 |

---

## 阶段 5：高复杂度复合容器与业务 / AI 套件（5 个）

库内依赖最多、交互状态最复杂的顶层组件，放在所有底层组件稳定后统一收官。

| 顺序 | 状态 | 组件 | 前置依赖 | 被引用数 | Arc UI 对标组件 | 重点吸收与检查项 |
| :---: | :---: | :--- | :--- | :---: | :--- | :--- |
| 51 | [ ] | [condition-group](../../../projects/design-system/src/components/condition-group) | `avatar`、`button`、`date-picker`、`divider`、`input`、`select` | 1 | `filter-toolbar`、`combobox` | 条件行增删过渡、逻辑连接线（AND/OR）清晰度、键盘操作流与复杂嵌套可读性 |
| 52 | [ ] | [filter](../../../projects/design-system/src/components/filter) | `avatar`、`badge`、`button`、`checkbox`、`condition-group`、`config-provider`、`icons`、`input-search-box`、`segmented` | 0 | `filter-toolbar` | 筛选胶囊激活/清空反馈、弹窗定位与快速切换、多条件溢出折叠展示 |
| 53 | [ ] | [menu](../../../projects/design-system/src/components/menu) | `avatar`、`badge`、`button`、`config-provider`、`dropdown`、`featured-icon`、`icons`、`input-search-box`、`scroll-shadow` | 0 | `morph-nav`、`team-switcher`、`user-menu` | 折叠/展开侧栏平滑宽度过渡、悬浮子菜单安全区、当前选中态强调与项目切换体验 |
| 54 | [ ] | [table](../../../projects/design-system/src/components/table) | `avatar`、`badge`、`button`、`checkbox`、`config-provider`、`icons`、`radio`、`rate`、`tag`、`tooltip` | 0 | `sortable-data-table`、`data-grid`、`tree-table` | 排序/筛选状态反馈、固定列阴影、行选中与密度（default/compact）切换、`tabular-nums` 对齐 |
| 55 | [ ] | [ai](../../../projects/design-system/src/components/ai) | `button`、`dropdown`、`file-icon`、`icons`、`loading`、`progress-circle`、`scroll-shadow`、`toggle-button`、`tooltip` | 0 | `chat-thread`、`reasoning-block`、`starter-prompts`、`response-feedback`、`tool-call`、`ai-command` | 思考过程折叠流式质感、回答操作栏（复制/赞踩微动效）、输入框发送/停止切换、附件状态反馈 |

---

## 单组件对标改造标准流程（Checklist）

后续每推进一个组件，统一按以下 4 步闭环：

1. **横向诊断（只读对比）**：读取本地组件源码 + 对应 Arc UI 源码与 `design.md` / `accessibility.md` / `motion.md`，从 **编码与 API / A11y / UI 细节 / 交互动效** 列出 P0–P2 差异清单。
2. **代码与样式重构**：落地商定的 P0–P2 改进，遵循系统字体、焦点环规范、暗色四层表面、非对称出入动效及 `prefers-reduced-motion`。
3. **同步演示页、文档与单测**：更新 `projects/design-system/src/demos/components/` 对应 Demo、`App.vue` API 表，并为关键状态机或键盘逻辑补充单元测试。
4. **全量回归与打卡**：运行单元测试、`npm run lint:states`、`npm run typecheck`、`npm run build`，全部通过后在本清单对应行勾选 `[x]`。
