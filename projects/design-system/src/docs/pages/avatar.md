---
title: Avatar
subtitle: 头像
description: 用于在界面中直观标识个人用户、团队成员或系统角色，支持图片、文字与图标三种形态，并提供头像组与带标签组合。
---

<doc-demo title="组件示例" name="avatar/PlaygroundDemo" code-name="avatar/BasicUsageCode" surface="canvas" padded="false" resettable="true" height="280" />

## 结构

<doc-demo spec="true" name="avatar/AnatomyDemo" surface="canvas" />

1. **头像容器**：用于裁切头像边界（圆形或圆角方形）并叠加细微内描边，确保浅色照片在浅色背景下仍保持清晰轮廓。
2. **内容载体**：用于承载用户图片、姓名缩写文字或语义图标，按图片、文字、图标三种形态表达成员身份。
3. **角标**：位于右上角（红点或数字）或右下角（绿色在线状态），用于补充未读计数、消息提醒或在线状态。
4. **主标题（AvatarLabel）**：用于在组合形态下展示成员姓名、团队名称或系统角色。
5. **副标题（AvatarLabel）**：用于可选补充账号、工号或岗位等辅助信息，超出容器宽度时自动省略截断。

## 交互

### 何时使用

- 在评论区、任务责任人、审批节点、代码提交记录或协作成员列表中快速标识人物身份。
- 需要使用 `VisAvatarGroup` 在有限空间内紧凑展示多名协作者，并通过余量项（如 `+5`）表达隐藏人数。
- 需要使用 `VisAvatarLabel` 将头像与姓名、账号或角色说明组合为统一的身份标签单元。

### 何时不使用

- 需要展示产品截图、图片附件或封面预览：改用常规图片容器或 [Card 卡片](#/components/card)。
- 需要突出展示功能模块或业务分类的装饰性图标：改用 [FeaturedIcon 特征图标](#/components/featured-icon)。
- 仅需展示纯状态数字或业务分类标记且与人物无关：改用 [Badge 徽标](#/components/badge) 或 [Tag 标签](#/components/tag)。

### 状态

<doc-demo spec="true" padded="false" name="avatar/StatesDemo" surface="canvas" height="260" />

### 键盘操作

<doc-demo spec="true" bare="true" name="avatar/KeyboardDemo" />

### 内容边界

<doc-demo spec="true" padded="false" name="avatar/EdgeCasesDemo" surface="canvas" height="320" />

### 无障碍

- **装饰性与信息性区分**：当头像旁已紧邻姓名文本（如 `VisAvatarLabel` 或评论作者栏）时，保持默认 `decorative="true"` 输出空 `alt=""`，避免屏幕阅读器重复朗读姓名。
- **独立头像补充替代文本**：仅用头像表达人物身份且周围无姓名文字时，设置 `decorative="false"` 并传入清晰的 `imageAlt`（如成员姓名）。
- **角标辅助语义**：角标默认标记 `aria-hidden="true"` 仅作视觉提示；若未读数或在线状态属于关键信息，请在外层可交互元素通过 `aria-label` 或视觉隐藏文本同步表达。
- **交互包装规范**：头像本身为静态展示容器；需要点击打开名片或账户菜单时，应使用原生 `<button>` 或 `<a>` 包裹以获得完整键盘可达性与统一焦点环。

## 安装

```ts
import { VisAvatar } from 'vision-design-system'
```

## 用例

<doc-demo spec="true" bare="true" name="avatar/UsageDemo" />

- **子组件按需导入**：基础单头像导入 `VisAvatar`；多人堆叠场景按需导入 `VisAvatarGroup`，带姓名与副标题场景导入 `VisAvatarLabel`。
- **文字截断规则**：文字头像传入完整姓名即可，在 `xxs`、`xs`、`sm` 尺寸下自动截取首字，`md` 及以上尺寸自动截取前两个字符。

## API

<doc-api name="avatar" />

## 相关组件

- [Badge 徽标](#/components/badge)：需要单独展示未读计数、状态圆点或语义徽标时使用。
- [FeaturedIcon 特征图标](#/components/featured-icon)：需要用带背景容器的图标表达模块功能而非人物身份时使用。
- [Popover 气泡框](#/components/popover)：需要悬停或点击头像时展示完整成员信息名片时使用。
- [Dropdown 下拉菜单](#/components/dropdown)：需要将顶栏个人头像作为账户设置与退出菜单入口时使用。
