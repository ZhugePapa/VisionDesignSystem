---
title: Accordion
subtitle: 折叠面板
description: 用于将关联内容按主题分组折叠，降低单屏信息密度。支持单选互斥、多项同时展开、上下文声明式组合与完整 WAI-ARIA 键盘导航。
---

<doc-demo title="组件示例" name="accordion/PlaygroundDemo" code-name="accordion/BasicUsageCode" surface="canvas" padded="false" resettable="true" height="600" />

## 使用

```TypeScript
import { VisAccordion, VisAccordionItem } from 'vision-design-system'
```

## 键盘与无障碍规范

- **双向语义绑定**：每个触发按钮与对应面板自动通过 `id`、`aria-controls`、`role="region"` 与 `aria-labelledby` 关联，并由可配置的语义标题标签（默认 `<h3>`）包裹。
- **闭合态焦点隔离**：收起面板同步设置 `inert` 与延时 `visibility: hidden`，避免键盘 `Tab` 聚焦到不可见面板内部的按钮或输入框。
- **方向键漫游**：焦点位于任一面板标题时，支持 `ArrowDown` / `ArrowUp` 循环切换上一项或下一项、`Home` / `End` 快速跳至首尾项，自动跳过禁用项并隔离嵌套折叠面板。

## API

<doc-api name="accordion" />
