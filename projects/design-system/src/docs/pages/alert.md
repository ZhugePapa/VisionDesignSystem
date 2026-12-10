---
title: Alert
subtitle: 警告提示
description: 在页面或区块内静态展示重要状态反馈、风险提醒或操作指引，持续可见直至问题解决或由用户手动关闭。
---

<doc-demo title="组件示例" name="alert/PlaygroundDemo" code-name="alert/BasicUsageCode" surface="canvas" padded="false" resettable="true" height="320" />

## 结构

<doc-demo spec="true" name="alert/AnatomyDemo" surface="canvas" />

1. **语义图标**：用于直观传达当前提示的语义级别（信息、品牌、成功、警告、危险），帮助用户快速辨识优先级。
2. **标题**：用于概括提示的核心结论，是用户扫读区块时最先获取的关键信息。
3. **描述文案**：用于补充说明问题成因、影响范围或处理建议，仅在需要解释上下文时展示。
4. **操作区**：用于提供与当前提示直接关联的快捷入口（如「忽略」「查看详情」），单行时靠右对齐，含描述时折行至内容下方左对齐。
5. **关闭按钮**：允许用户主动隐藏非阻断性提示，点击后更新显隐状态并触发关闭事件。
6. **容器**：通过语义浅底色与细边框界定提示区块，使其从常规页面内容中清晰浮现。

## 交互

### 何时使用

- 需要在页面顶部或局部区块内持续展示状态反馈、系统公告、权限限制或前置风险说明。
- 提示内容需要用户仔细阅读并采取下一步行动（如查看详情、前往修复），不适合在几秒后自动消失。
- 表单提交或页面初始化存在需要集中汇总说明的校验错误或配置缺漏。

### 何时不使用

- 操作完成后的瞬时轻量反馈（数秒自动消失）：改用 [Message 全局提示](#/components/message)。
- 来自系统后台的异步推送或跨页面事件提醒：改用 [Notification 通知提醒](#/components/notification)。
- 需要阻断当前操作并强制用户二次确认的高风险决策：改用 [Modal 对话框](#/components/modal)。
- 仅需在行内或元素角落标记紧凑状态与计数：改用 [Badge 徽标](#/components/badge) 或 [Tag 标签](#/components/tag)。

### 状态

<doc-demo spec="true" padded="false" name="alert/StatesDemo" surface="canvas" height="272" />

### 键盘操作

<doc-demo spec="true" bare="true" name="alert/KeyboardDemo" />

### 内容边界

<doc-demo spec="true" padded="false" name="alert/EdgeCasesDemo" surface="canvas" height="410" />

### 无障碍

- **语义播报角色**：组件按 `type` 自动设置 `role`——`type="danger"` 时使用 `role="alert"` 立即播报高危故障，其余类型使用 `role="status"` 礼貌播报而不打断当前朗读。
- **非纯色传达**：每种语义均配备专属图标与清晰文字，避免仅凭色彩区分状态；图标默认标记 `aria-hidden="true"` 防止屏幕阅读器冗余播报。
- **关闭按钮名称**：默认关闭按钮内置 `aria-label="关闭提示"`；使用 `#close` 插槽自定义关闭控件时，请同样提供明确的无障碍名称。
- **关闭后焦点衔接**：用户主动关闭提示后，如后续操作流依赖明确焦点位置，可监听 `after-leave` 将焦点合理移回触发源或下一个有效区块。
- **减弱动效**：遵循系统 `prefers-reduced-motion` 设置，开启后自动关闭淡入淡出与位移动效。

## 安装

```ts
import { VisAlert } from 'vision-design-system'
```

## 用例

<doc-demo spec="true" bare="true" name="alert/UsageDemo" />

- **单行与带描述结构**：默认单行标题为 `14px` 常规体且操作区靠右；开启 `description` 后标题自动升级为 `16px` 中等字重，操作区切换为内容下方左对齐。
- **受控显隐与插槽定制**：通过 `v-model` 控制显隐并在动画结束后响应 `after-leave`；支持通过 `#icon`、`#description`、`#actions`、`#close` 插槽按需覆盖默认结构。

## API

<doc-api name="alert" />

## 相关组件

- [Message 全局提示](#/components/message)：需要轻量、数秒后自动消失的操作结果反馈时使用。
- [Notification 通知提醒](#/components/notification)：需要展示系统异步推送或浮层事件提醒时使用。
- [Modal 对话框](#/components/modal)：需要阻断流程并强制用户二次确认关键决策时使用。
- [Badge 徽标](#/components/badge)：需要在组件角落或行内呈现紧凑状态标记时使用。
