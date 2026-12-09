# Vision Design System Workspace

Vision Design System 的多项目工作区，包含组件库和应用业务 Demo。

## 项目

| 项目 | 目录 | 用途 | 汇总路径 |
| --- | --- | --- | --- |
| Design System | `projects/design-system` | Vue 3 组件库、Token、组件文档站和组件演示 | `dist/docs`（`/`） |
| Application Demo | `projects/application-demo` | DevOps 业务场景、导航、工作项和甘特图 Demo | `dist/docs/demo`（`/demo/`） |

## 常用命令

```bash
npm install
npm run lint:states
npm run dev:design-system
npm run dev:application-demo
npm run typecheck
npm run test:conditions
npm run build
```

`npm run build` 会依次构建 `design-system` 和 `application-demo`，并将可部署的静态文件按上表路径汇总到 `dist/docs`。

## 文档

文档统一位于 [`docs`](./docs/文档目录.md) 下，按项目和主题分组。项目代码只保留运行所需的入口、类型和实现文件。
