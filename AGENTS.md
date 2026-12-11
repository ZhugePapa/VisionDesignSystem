# Multi-Agent Collaboration Rules

本文件是 T3 Code 多 Agent 协作的仓库级约定，同时供 CodeBuddy / Claude Code / Codex 读取。

## 项目速览

- 单仓多包（npm workspaces），**纯前端静态项目，没有后端服务**。Node >= 26、npm >= 11。
- `projects/design-system`：Vue 3.5 + TypeScript 6 + Vite 8 组件库（55 组 / 95 个组件）与文档站。产物为 `dist/lib`、`dist/types`、`dist/docs`。
- `projects/application-demo`：Vue 3 + Vite 的 DevOps 业务 Demo，通过 Vite alias 直接引用 design-system 源码，产物为 `dist/application-demo`。
- 根 `npm run build` 依次构建两个包，再由 `scripts/assemble-release.mjs` 汇总到 `dist/docs`。
- 样式基线：`src/styles/tokens.css`、`theme.css` 与 Element Plus 命名空间；组件状态类受 `lint:states` 白名单约束。
- 文档唯一入口是 `docs/`（`设计系统/设计规范`、`设计系统/方案`、`应用示例`、`归档`），代码目录只放运行所需文件。

## 校验命令

仓库没有 ESLint / Prettier。所谓「跑 lint」指下面两项：

| 目的 | 命令 |
| --- | --- |
| 全仓类型检查 | `npm run typecheck` |
| 单包类型检查 | `npm run typecheck --workspace vision-design-system`（或 `vision-application-demo`） |
| 状态 / 焦点环规范巡检 | `npm run lint:states` |
| 条件表达式单测 | `npm run test:conditions` |
| 全量构建 | `npm run build` |

改动 design-system 组件至少跑单包 typecheck + `lint:states`；改条件组逻辑加跑 `test:conditions`；改 Demo 跑 Demo 的 typecheck；合并前跑全量 `npm run build`。

## Model Roster & Roles

通过 `delegate_task` 委派或建议交接时，遵循以下分工：

1. **Architecture & Hard Debug（`gpt-6.2-astra` / `gemini-4-neon`）**：系统设计、需求拆解、跨模块疑难排查。输出结构化方案（改动文件、关键逻辑、验收条件），不直接做大面积样板编码。
2. **Core Implementation（`glm-5.3-flash` / `gpt-6.2-sol`）**：按既定方案在独立 worktree 完成业务功能与根因修复，遵守项目规范并保证校验通过。
3. **Tests & High-Volume Chores（`deepseek-v4.1-flash`，CodeBuddy ACP）**：单元测试、Mock 数据、文档注释、批量重复性重构与脚本生成。
4. **Final Code Review（`claude-sonnet-5-5`）**：额度珍贵，仅用于合并前的关键 Diff 审查与高风险改动精修；只报高置信度的逻辑、边界、并发与安全问题，不做风格挑刺。

## Handoff Protocol

- 规划类任务结束，必须在回复末尾给出「交接摘要」：目标文件、约束条件、验证命令，供下一个 Agent 零损耗接手。
- 编码类任务必须先跑完对应校验并贴出结果，再汇报完成；校验失败时说明失败原因，不得声称已完成。
- 严禁修改当前任务范围外的无关代码；不顺手重构、不批量改格式。
- 新增依赖、修改 token 语义、变更组件公开 API，必须先确认，并同步更新 `docs/` 中的相关规范与 `组件基线清单.json`。
- 组件 API 变化需同步 `projects/design-system/src/docs` 与 `src/demos` 中的示例，避免文档站与实现脱节。
- 不提交 `node_modules`、`dist`、`.data` 等生成物；worktree 首次使用先 `npm install`（`t3.json` 已配置为建 worktree 时自动执行）。
