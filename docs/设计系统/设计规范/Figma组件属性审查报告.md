# Figma 组件 Properties 审查报告（Leoht-Design-System）

本报告基于 Figma 设计文件 [Leoht-Design-System（node-id=1286-1598）](https://www.figma.com/design/d0vIC3wCiA92k4sDXLwjrG/Leoht-Design-System?node-id=1286-1598) 的全部组件页面只读扫描结果整理，结合 [组件状态统一规范与优化方案.md](./组件状态统一规范与优化方案.md) 对照梳理组件 Property（`VARIANT` / `BOOLEAN` / `TEXT` / `INSTANCE_SWAP` / `SLOT`）的拼写错误、占位残余、废变体、建模缺陷与命名分裂问题。

> **修复执行状态（2026-12-08 第三轮收口更新）**
> - **Figma 侧已落地修复（`Leoht-Design-System` 累计全量覆盖）**：
>   1. 第一轮完成：第二章 **13 处拼写错误**、第三章 **`Property 1` / 默认变体占位 / 核心 `Slot` 与 `Instance` 具名**、第四章 **7 处单值废变体**、`table_trend_icon` / `ScrollShadow` / `Table` 外观字段、`Popover` / `Tooltip` / `ButtonSplit` 枚举统一等；
>   2. 第二轮完成：`Progress_Bar 进度条` & `Progress Circle` 拆分 `Percent` + `Status`；`Button` / `ToggleButton` / `Toggle` / `Dropdown_item` / `Rate` / `AI-sender-action` / `AI-prompts` / `_pagination_page` / `Filter_cell` 从 `State` 独立拆出 `Disabled` / `Loading` / `Active` / `Selected`；`_upload_file` 合并 `Loading`+`Danger` → `Status`；`AI-attachment` `Uploading` → `Status`；`Badge` 合并 `Dot_only` / `Icon_only` → 单一 `Type`；`Divider` 拆 `Orientation` + `Label`；`Notification` 拆 `Leading` + `Tone`；`Pagination` 家族 `Smaller` → `Size=["md","sm"]`；`InputNumber` 消重 `Prefix` / `Suffix`；`Input_Password` / `Card` / `Popover` 默认关闭多余附带项；`Coding Icon` 清理含空格值（`yii` / `jb_intellij_idea`）；`Dropdown_item` / `Dropdown_header` / `Link 链接` / `AI-prompts.One_line` / `AI-chat-content.Wide_screen` 命名归一化；
>   3. 第三轮完成：本地共享焦点环样式 `Focus-ring/brand` 与 `Focus-ring/danger` 同步调整为单层 `2px` `DROP_SHADOW`（去白色隔离层，保留颜色变量绑定）。
> - **代码侧已落地修复（向后兼容 + 状态收口 + 巡检门禁）**：彻底移除 `VisAiSkill` 中历史 `'acarlet'` 兼容字面量与分支；`VisDivider` 升级为 `orientation` + `label` 正交模型（兼容 `type`）；`VisBadge` 支持 `type="dot-only" | "icon-only"`（兼容 `dotOnly`/`iconOnly`）；`VisNotification` 新增 `leading` + `tone` 正交 Props（兼容 `type`）；`VisFormItem` 新增互斥 `requirement` 并强化 `isRequired` / `isOptional` 互斥；全库 `<slot>` 全部具名语义化，无无语义插槽；`VisMenu` 项目切换下拉补齐键盘方向键导航与焦点归还；`VisAiThinking` / `VisAiSender` / `VisMarkdown` 接入 `VisAiStatus`；`VisMenu` / `VisCodeBlock` / `VisDescription` / `VisFilter` 补齐正向 `data-state` / `aria-expanded`；全库（含文档站 `App.vue`）裸 `:hover` 全部收拢进 `@media (hover: hover) and (pointer: fine)`；新增 `npm run lint:states` 静态巡检并更新文档站 API 表与规范文档断链。
> - **明确确认保留不改项**：
>   1. **不将 Figma `VARIANT` 转换为原生 `BOOLEAN`**：避免组件库图层过多引起 Figma 页面严重卡顿；
>   2. **Figma 端保留无语义 `Slot` / `Slot 2` / `Slot 3` / `Slot2` / `_description`**：方便设计同学快速出图，代码侧所有插槽均已保持清晰语义化命名；
>   3. **`Form_Item 表单项` 不拆扩变体画板**：保留原有 `Required`/`Optional` `BOOLEAN` 开关避免扩增 56 个变体画板，由代码侧 `VisFormItem` 保障严格互斥；
>   4. **`CheckBox 复选框` `Label` 默认值 & `Form.Rows` 排序**：`CheckBox` 默认值受 Figma 最左上角画板坐标规则约束，暂不挪动画板手排布局；`Form.Rows` 在不改变节点相对位置与结构的前提下按业务顺序重排了图层，Figma API 历史索引顺序暂维持现状。

---

## 一、问题总览（按优先级分级）

| 优先级 | 问题类别 | 发现数量 | 典型表现与影响 |
| :---: | --- | ---: | --- |
| **P0** | **明确拼写错误** | **13 处** | `Collpsed`、`Seperator`、`Fliter`、`Fliterable`、`Actived`、`diabled`、`shpouw_more`、`iindependent-collapsed`、`acarlet`、`Expaned`、`unknow`、`typesctipt`、`BottonGroup`，部分甚至已透传进代码类型（如 `VisAiSkillColor` 里的 `'acarlet'`） |
| **P0** | **Figma 默认未命名属性与占位变体值** | **14+ 处** | `Property 1`、`Variant2`、`Variant10`、`State3`、`State4`、`Slot 2`、`Instance`，设计交付与 AI 读图无法理解属性语义 |
| **P1** | **单值废变体（Dead Variant）** | **7 处** | 只有一个可选项的 `VARIANT`（如 `accordion_item.Borderless = ["false"]`、`Radio.RadioButton = ["false"]`） |
| **P1** | **状态与属性建模不合理** | **5 类** | `Percent` 混入 `success/danger`；互斥项拆成双布尔（`up` + `down`）；多正交轴混进 `State`；开关用 `VARIANT` 替代 `BOOLEAN` 导致变体组合爆炸 |
| **P2** | **命名风格、大小写与枚举口径分裂** | **4 类** | 同页同义不同名（`Appearance` / `Type` / `Align`）；4 套分隔符风格并存；大小写与尺寸尺度不统一 |

---

## 二、明确拼写错误清单（13 处，建议优先全量更正）

| 所属页面 | 组件集 / 组件 | 当前属性名或选项值 | 正确拼写建议 | 备注 |
| --- | --- | --- | --- | --- |
| **Accordion** | `accordion_item` | 属性名 **`Collpsed`** | **`Collapsed`**（推荐收敛为正向词 `Open` / `Expanded`） | 少字母 `a` |
| **Breadcrumb** | `_seperator` / `Breadcrumb 面包屑` | 组件名 `_seperator`、属性名 **`Seperator`** | **`_separator`** / **`Separator`** | `er` 误拼（注：当前代码 Prop 已写成 `separator`） |
| **Form** | `Form 表单` | Slot 属性 **`BottonGroup 按钮组`** | **`ButtonGroup 按钮组`** | `Button` 误拼为 `Botton` |
| **Input** | `Input_SearchBox 搜索框` | 布尔属性 **`Fliter`** | **`Filter`** | 字母 `i`/`l` 换位 |
| **Select** | `Select 选择器` | 变体属性 **`Fliterable`** | **`Filterable`** | 字母 `i`/`l` 换位 |
| **Segmented** | `_segmented_item` | 变体属性 **`Actived`** | **`Active`** | 非标准过去分词拼写 |
| **ToggleButton** | `ToggleButton` | `State` 选项 **`diabled`** | **`disabled`**（应从 `State` 独立为 `Disabled` 布尔） | 漏字母 `s` |
| **CodeBlock** | `Code_block 代码块` | `Type` 选项 **`shpouw_more`** | **`show_more`** | 拼写错误 |
| **Chat 对话** | `AI-chat` | `Type` 选项 **`iindependent-collapsed`** | **`independent-collapsed`** | 首字母双写 `ii` |
| **Chat 对话** | `AI-skills` | `Color` 选项 **`acarlet`** | **`scarlet`** | 首字母误打 `a`（已污染源码 `VisAiSkillColor`） |
| **Chat 对话** | `AI-thinking` | 变体属性 **`Expaned`** | **`Expanded`** | 漏字母 `d` |
| **Featured Icon** | `File Icon` | `Type` 选项 **`unknow`** | **`unknown`** | 漏尾字母 `n` |
| **Featured Icon** | `Coding Icon` | `Property 1` 选项 **`typesctipt`** | **`typescript`** | 字母 `r` 误作 `t`；另同组存在 `jb_IntelliJ IDEA`、`yii 1` 含空格 |

---

## 三、未命名的默认属性与占位值清单（14+ 处）

### 3.1 残留系统默认名 `Property 1`（9 处）

| 所属页面 | 组件集 | 现有属性名及取值 | 建议重命名 |
| --- | --- | --- | --- |
| **Loading** | `Loading Text` | `Property 1 = ["first", "last"]` | `Frame` 或 `Phase` |
| **ProgressBar** | `Progress_bar_loading` | `Property 1 = ["Default", "Variant2"]` | 移除无意义占位变体或改为业务阶段名 |
| **Chat 对话** | `AI-attachment-closebutton` | `Property 1 = ["default", "hover"]` | `State` |
| **Markdown** | `_inline_link` | `Property 1 = ["default", "hover"]` | `State` |
| **Markdown** | `Markdown_elements` | `Property 1 = ["h1", ..., "Variant10", "link"]` | `Element`（或 `Type`），同时将 **`Variant10`** 改回实际元素名（如 `code` / `quote`） |
| **Filter** | `filter_closebutton` | `Property 1 = ["default", "hover"]` | `State` |
| **Featured Icon** | `Issue Icon` | `Property 1 = ["deficiency", "epic", ...]` | `Type` |
| **Featured Icon** | `Coding Icon` | `Property 1 = ["adobe_dreamweaver", ...]` | `Tech` 或 `Type` |
| **Featured Icon** | `Project icon` | `Property 1 = ["logo_001"..."logo_004"]` | `Variant` 或 `Logo` |

### 3.2 残留无语义默认变体值与 Slot / Instance 名

- **默认变体值**：
  - `ProgressBar / Progress_bar_loading`：`Variant2`
  - `Chat 对话 / AI-bubble`：`State = ["default", "hover", "State3", "State4"]`（`State3` / `State4` 含义不明，应按真实状态命名或清理）
  - `Markdown / Markdown_elements`：`Variant10`
  - `ProgressBar / Progress_Bar_multiple`：`Number = ["1", "Number2", "Number3", "Number4", "Number5", "Number6", "Number7"]`（与其他组件统一用纯数字 `"1" ~ "7"`）
- **无语义 Slot / Instance 名**：
  - `Modal`：`Slot` / `Slot 2`（应命名为 `Content` / `Menu` 等）
  - `Dropdown / Dropdown 下拉菜单`、`Divider`、`Popover`、`PageHeader`、`Table`（`Slot`/`Slot 2`/`Slot 3`/`Slot 4`）、`AI-sender`（`Slot`/`Slot 2`）
  - `PageHeader`：`_description`（保留内部下划线前缀在对外属性面板不规范）
  - `ToggleButton`：`Instance`（应具名为 `Icon` 或 `Prefix_icon`）

---

## 四、单值废变体属性（Dead Variant，7 处）

以下组件集的 `VARIANT` 属性仅定义了 **1 个唯一选项**，不构成变体维度，应补全缺失分支或直接删除该冗余属性：

1. `Accordion / accordion_item`：`Borderless = ["false"]`（主组件 `Accordion` 有 `["false", "true"]`，子项缺少 `"true"`）
2. `DatePicker / DatePicker_Dropdown`：`Type = ["day"]`（仅 `day`，缺 `month`/`year` 或无需该属性）
3. `Radio / Radio 单选框`：`RadioButton = ["false"]`（代码已有 `button` 形态但 Figma 缺 `"true"` 变体）
4. `TreeView / Tree 树形组件`：`Size = ["default"]`（无其他尺寸可切，属于冗余属性）
5. `Chat 对话 / Ai-artifact`：`Type = ["file-markdown"]`（若当前仅 1 种类型可暂不建 Variant）
6. `Filter / Filter_cell`：`Active = ["false"]`（同时同组件 `State` 里已有 `"active"`，双重冗余）
7. `Upload / _upload_file`：`Type = ["file"]`（仅单一值）

---

## 五、属性与状态建模不合理之处（架构级缺陷，5 类）

### 1. 数值进度与语义状态混在同一变体轴
- **涉及组件**：`ProgressBar / Progress_Bar 进度条`、`ProgressCircle / Progress Circle`
- **现状**：`Percent = ["25%", "50%", "75%", "100%", "success", "danger"]`
- **问题**：把连续百分比（`25% ~ 100%`）和语义状态（`success` / `danger`）混进同一属性，无法表达“75% 时出现 danger/warning”或“100% 非成功态”。
- **改造建议**：拆分为两个正交属性：**`Percent`**（进度示例档位）+ **`Status`**（`default` / `success` / `danger`）。

### 2. 互斥状态被拆成两个独立布尔开关（产生非法状态组合）
- **`Table / table_trend_icon`**：同时存在 `up = ["true", "false"]` 和 `down = ["false", "true"]` 两个独立变体，可能产生 `up=true & down=true` 或全 `false` 的非法画板；应合并为单一枚举 **`Trend = ["up", "down"]`**。
- **`ScrollShadow / ScrollShadow`**：使用 `Surface` + `Secondary` 两个布尔，逻辑上实为底色模式二选一，建议收敛为 **`Surface = ["default", "secondary"]`**（或 `Tone`）。
- **`Form / Form_Item 表单项`**：同时有布尔 `Required` 与 `Optional`；表单项通常三选一（默认 / 必填 / 选填），互斥布尔易同时勾选，建议统一为 `Requirement = ["none", "required", "optional"]`（或只保留一个）。

### 3. 跨轴状态全塞进 `State`，与独立 `Disabled` / `Active` 重叠
对照 [组件状态统一规范与优化方案.md](./组件状态统一规范与优化方案.md) 中的正交轴定义：
- **`Button 按钮`**：`State = ["default", "hover", "pressing", "focused", "disabled", "loading"]`（既与其他组件的 `"focus"` 词形分裂，又将 `Disabled` 和 `Loading` 压入 `State`，导致无法配置 `Loading + Primary/Danger` 等组合的静态基准画板，且与代码中同时存在的 `disabled`/`loading` 布尔冲突）。
- **`ToggleButton`**：`State = ["diabled", "default", "hover", "active", "focus"]`，既拼错又把 `Disabled` 和 `Active`（按压选中态，对应代码 `aria-pressed`）混进 `State`，无法组合出 `Active + Hover`。
- **`Toggle 开关`**：`State = ["default", "hover", "loading", "focus"]` 把 `Loading` 塞进 `State`（而同组件已有独立 `Disabled`）。
- **`Dropdown / dropdown_item`**：`State = ["default", "hover", "disabled"]` 混入 `disabled`，与其余组件（`State` + 独立 `Disabled`）不一致；同时 `Filter_cell` 也把 `active` 写进 `State` 又留了一个 `Active = ["false"]`。
- **`Rate 评分`**：主组件 `Rate` 用 `State = ["default", "hover", "selected"]`（把数据选中态 `selected` 塞进 `State`），且缺少 `Disabled` 与 `Readonly` 变体；子组件 `_rate_item` 却又用独立的 `Selected` + `Half_selected` + `State`。
- **`Upload / _upload_file`**：用独立的 `Loading` + `Danger` 两个布尔，而非与代码对齐的单一 `Status = ["default", "loading", "danger"]`。
- **`Chat / AI-sender-action`**：`State = ["default", "loading", "disabled"]`（缺 `hover`，且混入 `loading` 与 `disabled`）。

### 4. 结构形态与语义级别 / 开关互斥冲突
- **`Badge 徽标`**：同时有 `Type = ["default", "icon", "dot"]` 和 `Dot-only` / `Icon-only`；`Type="default"` 时切 `Icon-only="true"` 逻辑自相矛盾，应简化为单一 `Content` / `Type`（`text | icon-text | dot-text | icon-only | dot-only`）+ 独立 `Tone`（语义）/`Color`（13 色板）。
- **`Divider 分割线`**：`Type = ["horizontal", "vertical", "content"]` 把**方向**（水平/垂直）和**是否带文本内容**（`content`）混为一谈，导致无法表达带文本垂直或显式区分方向；应拆为 `Orientation = ["horizontal", "vertical"]` + `Label`（Boolean）。
- **`Notification 通知提醒`**：`Type = ["info", "success", "warning", "danger", "avatar", "icon", "no_icon"]` 将语义级别与介质形态混在一个属性；`avatar` 或 `icon` 形态下也可能需要语义标记。

### 5. 过度使用 `VARIANT` 替代原生 `BOOLEAN` 属性（导致变体矩阵爆炸）
- 典型代表 **`Dropdown / dropdown_item`**：把 `Checkable`、`Active`、`Arrow`、`Divider`、`Search`、`Description`、`Danger` 全部建成了 `"false" / "true"` 的 `VARIANT` 轴（理论上乘积达数百个变体），其中 `Arrow`、`Divider`、`Description`、`Search` 等纯显隐图层元素应使用 Figma 组件原生 **`BOOLEAN` 属性**（如同组件中的 `Suffix#...`）控制显示隐藏。
- 同类问题普遍存在于 `Input`（`AddonLeft`、`AddonRight`、`Filled`）、`CheckBox`/`Radio`（`Label`）、`Tree_item`（`Withfolder`、`Checkable`）、`PageHeader`（`ParentLink`、`Tabs`、`Icon`、`Description`）——大量本该是 Figma `BOOLEAN` 图层开关的属性被做成了全量变体矩阵，极大增加维护与实例切换成本。

---

## 六、命名风格、大小写与枚举口径跨组件分裂（4 类）

### 1. 同页面/同语义属性多名称并存
- **`Table` 页外观枚举分裂**：同一组值 `["horizontal", "grid"]` 在 `table_header` / `table_item` 中叫 **`Appearance`**，在 `table_row` 中叫 **`Type`**，在 `Table 表格` 根组件中却叫 **`Align`**（`Align` 在 `table_header` 中又是指文本对齐 `["left", "right"]`，语义严重冲突）。
- **`Menu` 页折叠命名分裂**：`menu_item` 叫 **`Collapse`**，而 `Sidebar_navigation` 与 `Project_cell` 叫 **`Collapsed`**；`Accordion` 页则是 `Collpsed`；`TreeView` 却是 **`Opened`**（正向极性，与其他页面反向 `Collapsed` 对立）。
- **`TreeView` 文件夹图标枚举不一致**：`Tree 树形组件` 写 `Folder_type = ["default", "+/-"]`，而 `Tree_item` 与 `_tree_folder` 写 `Folder_type = ["arrow", "+/-"]`。
- **`Input` 页大小写自相矛盾**：`Input 输入框` 为 **`MaxLength`**，`Input_Password 密码输入框` 为 **`Maxlength`**。
- **`Button` 与 `Dropdown` 图文前后缀布尔与 Variant 混用**：`Button` 中 `Prefix#...`、`Suffix#...` 已正确用 `BOOLEAN`，`InputNumber` 的 `Prefix_icon` / `Suffix_icon` 却做成了 `VARIANT` 且与下层 `INSTANCE_SWAP` 属性同名撞车。

### 2. 4 套命名风格混合使用
- **snake_case / 首字母大写下划线**：`Icon_only`、`With_folder`、`Short_cuts`、`Multi_Select`、`Hover_type`、`Label_count`
- **kebab-case**：`Dot-only`、`Icon-only`、`One-line`、`Wide-screen`（与同库的 `Icon_only` 直接撞车，如 `Button` 用 `Icon_only`、`Badge` 用 `Icon-only`）
- **PascalCase**：`NotThisMonth`、`AlignLeft`、`Withfolder`、`SelectType`、`TimeSelect`、`SubLevel`、`Openable`、`RadioButton`
- **全小写或大小写缺失**：`color`（`_progress_bar_multiple_label`）、`level`（`table_tree_prefix`）、`up`/`down`、`type`（`_indentline`、`description_item`）、组件名 `link`/`codeline`/`dropdown_item`/`Ai-artifact`（同页其他全为 `AI-*`）

### 3. 尺寸、位置、布尔值格式不统一
- **尺寸规格**：全库主流为 `Size = ["sm", "md", "lg"]`（或 `xs ~ xxl`），但 `ButtonSplit` 写成 `Size = ["default", "small"]`，`Pagination` 使用布尔 `Smaller = ["false", "true"]`，`Slider` / `Tree` 无标准多尺寸对齐。
- **方位枚举**：`Popover` 与 `Tooltip` 写成 `Position = ["TL", "Top", "TR", "Bottom", "Left", "Right"]`（全大写缩写与首字母大写混杂），而 `Drawer` 为全小写 `["bottom", "right"]`，代码侧则已统一收口为全小写 `'top' | 'tl' | 'tr' | 'bottom' | 'left' | 'right'`。
- **选项大小写与顺序异常**：`_input_button` 为 `State = ["Default", "hover"]`（首字母大小写混用）；`_date_footer` 为 `Short_cuts = ["today", "Optional"]`；`Form 表单` 为 `Rows = ["2", "3", "6", "5", "4", "7", "8", "9", "10"]`（数字排序错乱）。

### 4. 默认值配置欠合理
- `Input_Password` 的 `Prefix#...` 默认开启为 `true`（普通 `Input` 默认为 `false`）；
- `CheckBox` 的 `Label` 默认为 `"false"`，而同组 `Radio` 的 `Label` 默认为 `"true"`；
- `Card` 的 `Action#...` 与 `Popover` 的 `CloseButton#...` 默认均为 `true`，实例拖出即带出多余附加结构。

---

## 七、Figma 侧统一整理建议（供设计库维护对标）

1. **命名规范统一约定**：
   - 属性名统一 **PascalCase**（不用 `_`、`-`、全小写及中文混排，实例替换统一保留 `Icon` 等简洁名称，Slot 命名具象如 `Body`、`Footer`）；
   - 所有枚举值统一 **lower-kebab-case / 全小写**（如 `sm | md | lg`、`tl | top | tr`、`default | hover | focus | danger`）；
   - 所有只控制图层显隐且不影响容器几何分支的开关，统一转为 Figma **`BOOLEAN` Property**（减少 60%+ 冗余变体画板）。
2. **状态与语义轴对标代码规范**：
   - 独立抽离 **`Disabled`**、`Loading`、`Readonly`、`Active`/`Selected`、`Error`（`Invalid`），不再压入 `State`；
   - `Progress_Bar` / `Progress Circle` 拆分 `Percent` 与 `Status`；
   - `Divider` 拆 `Orientation` + `Label`；`Badge` 拆 `Tone` + `Color` + `Type`；`table_trend_icon` 合并为 `Trend = ["up", "down"]`；
   - 先批量清理第二章 **13 处拼写错误** 与第四章 **7 处单值废属性**，并在 `AI-skills` 删除 `'acarlet'` 时同步下线代码侧冗余兼容字面量。
