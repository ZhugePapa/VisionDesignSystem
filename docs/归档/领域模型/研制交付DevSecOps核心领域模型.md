# 研制交付 DevSecOps 核心领域模型

> 版本：v0.1 · 状态：产品设计提案 · 日期：2026-10-09
> 产品定位：AI 融合的研制交付平台。
> 用途：统一产品概念、功能边界、对象关系、状态与 Demo 数据设计；本文件是逻辑领域模型，不直接等同数据库表或微服务拆分。

## 1. 范围与共同语言

本模型承接已确认的三个业务板块：敏捷协同、持续交付、度量反馈；AI 与工具集成提供贯穿业务的辅助能力。

核心主线为：

```text
需求版本 → 工作项 → 提交与评审 → 构建与检查 → 制品版本
                                                   ↓
运行反馈 ← 部署与验证 ← 发布候选与批准 ← 测试与门禁结论
```

箭头表示可追溯关系，不要求每个项目按单一线性步骤执行。测试可覆盖提交、构建产物或部署实例；同一工作项可以关联多个提交和多轮验证。

组织仅作为项目和权限的归属边界。不在本版展开组织战略、人力培训、采购供方、标准成熟度评估、完整需求工程、通用运维管理和模型训练平台。专业工具通过连接与执行记录接入。

| 易混淆概念 | 本版定义 |
|---|---|
| 项目 `Project` | 研发协作和授权范围；组织工作项、应用、计划与执行记录 |
| 应用 `Application` | 可被构建、交付的逻辑软件单元；可以是服务、桌面软件、库或嵌入式软件 |
| 需求引用 `RequirementReference` | 项目协同所需的需求索引，来源为外部需求工程系统或轻量录入 |
| 工作项 `WorkItem` | 组织执行工作的单元；史诗、特性、用户故事、任务、缺陷是其类型 |
| 规划版本 `DeliveryPlan` | 一次计划交付的目标、范围和日期，不表示实际软件文件 |
| 制品版本 `ArtifactVersion` | 内容确定的软件包、镜像、二进制或其他构建输出，使用摘要标识内容 |
| 发布版本 `Release` | 应用的一次业务交付标识；用发布候选冻结交付内容并取得授权 |
| 部署 `DeploymentRun` | 将批准的确定版本安装到环境/目标的执行事实 |
| 基线 | 经确认的受控版本集合；Git 标签仅是源码引用，不能直接代表批准基线 |
| 质量门禁 | 根据规则和具体执行证据得出的评价，不等同扫描结果或人工批准 |
| 阻塞 | 工作项的执行标记，与主生命周期状态独立 |

命名与既有《DevOps 统一语言体系》保持一致。相较《军工DevOps平台领域模型》，本版收敛范围并给出当前产品的明确建模选择；旧文档继续作为扩展参考。缺陷采用统一工作项加类型扩展，不重复维护两个独立状态来源。

## 2. 领域划分与对象所有权

| 领域 | 负责的核心对象 | 职责 |
|---|---|---|
| 项目与应用 | Project、ProjectMembership、Application、ApplicationRepositoryLink | 业务归属、授权范围与交付对象 |
| 协同与规划 | RequirementReference、RequirementSnapshot、WorkItem、Iteration、DeliveryPlan、Milestone | 范围、工作拆解、执行与验收 |
| 源码协作 | Repository、Commit、Branch、Tag、MergeRequest、CodeReview | 源码版本与变更评审 |
| 流水线与构建 | PipelineDefinition、PipelineRevision、PipelineRun、JobRun、BuildRun | 自动化定义、执行和输出 |
| 验证与安全 | TestPlan、TestCase、TestCaseRevision、TestRun、TestResult、ScanRun、Finding、GatePolicyRevision、GateEvaluation | 验证事实、问题与交付评价 |
| 制品与发布部署 | Artifact、ArtifactVersion、Release、ReleaseCandidate、Environment、DeploymentRun | 内容冻结、交付批准与安装执行 |
| 文档与反馈 | Document、DocumentRevision、RuntimeSignal、MetricDefinition、MetricObservation、Alert | 过程记录、度量与反馈 |
| AI 与公共支撑 | AITask、AIExecution、AISuggestion、IntegrationConnection、ApprovalRequest、ApprovalDecision、TraceLink、AuditEvent | 辅助生成、连接、人工决定与追溯 |

这是逻辑职责划分，Demo 可以使用统一的数据层。对象的状态只有一个所属领域负责维护，其他页面通过引用展示。

### 对象类型约定

- **聚合根**：具有独立标识及业务操作入口，负责自身关键规则。
- **子实体**：依附聚合存在，有自己的标识或记录序号。
- **版本/快照**：冻结可变配置或内容，供执行与批准引用。
- **值对象**：如日期范围、工时、对象引用、内容摘要；按值使用。
- **读模型**：看板、数字大屏、我的待办、风险洞察、当前部署版本；由业务事实计算，不另建重复状态。

聚合根不意味着必须将所有历史记录一次读入内存；执行记录和历史快照可独立持久化。

## 3. 项目、应用与协同模型

### 3.1 项目和应用

| 对象 | 类型 | 关键字段及说明 |
|---|---|---|
| Project | 聚合根 | id、key、name、organizationId、ownerId、status |
| ProjectMembership | 关系实体 | projectId、userId、roleIds、有效期；用户与项目的多对多关联 |
| Application | 聚合根 | id、projectId、key、name、kind、ownerId、enabled；kind 如 service/desktop/library/embedded |
| ApplicationRepositoryLink | 关系实体 | applicationId、repositoryId、sourcePath、构建用途；支持单仓多应用与多仓单应用 |

一个应用归属一个项目；仓库归属一个主项目，通过显式授权关联其他项目的应用。环境也有主项目，跨项目共享需单独授权，不能由对象关联自动授予权限。

应用启用状态、运行健康情况、最近部署结果分别展示。嵌入式软件可以交付软件包并引用外部烧录/安装证据，不要求创建在线服务实例。

### 3.2 协同对象

| 对象 | 类型 | 关键字段及说明 |
|---|---|---|
| RequirementReference | 聚合根 | id、projectId、source、externalKey、ownerId；需求稳定标识 |
| RequirementSnapshot | 不可变快照 | requirementId、revision、title、摘要、验收条件、sourceUrl、capturedAt；关联的是需求的具体版本 |
| WorkItem | 聚合根 | id、projectId、key、type、title、description、parentId、state、ownerId、collaboratorIds、priority、plannedStart、plannedEnd、estimatedHours、actualStart、actualEnd、progress、blocked |
| DefectDetail | WorkItem 类型扩展 | 现象、复现步骤、预期/实际结果、severity、受影响对象版本、resolution、修复/验证引用；仅 type=bug 使用 |
| WorkItemLink | 关系实体 | sourceId、targetId、relation；父子关系用 parentId，依赖/重复/关联使用此对象 |
| WorkLog | WorkItem 子实体 | workItemId、userId、workedOn、hours、note；actualHours 从有效工时记录汇总 |
| AcceptanceRecord | WorkItem 子实体 | verifierId、criteriaSnapshot、result、evidenceRefs、verifiedAt；保存每一轮验证 |
| Iteration | 聚合根 | id、projectId、name、goal、startAt、endAt、capacityHours、state |
| IterationItem | 关系实体 | iterationId、workItemId、加入/移出时间、承诺工作量快照；保留范围变化 |
| DeliveryPlan | 聚合根 | id、projectId、name、goal、targetDate、applicationIds、state、revision |
| PlanScopeItem | DeliveryPlan 子实体 | workItemId、scopeRevision、加入/移出原因；已确认计划范围需要保留快照 |
| Milestone | 聚合根 | id、projectId、name、plannedDate、actualDate、完成条件、state、evidenceRefs；可关联规划版本 |

一个工作项可关联多个需求快照，一个需求快照也可对应多个工作项。一个工作项同一时间最多有一个有效执行迭代，但允许跨迭代流转并保留历史。

规划版本可以覆盖多个应用；实际发布按应用建模。多个应用的联合交付通过同一个规划版本关联多个 Release，本版不另建大型发布列车模型。

```mermaid
erDiagram
  Project ||--o{ Application : contains
  Project ||--o{ WorkItem : organizes
  RequirementReference ||--o{ RequirementSnapshot : versions
  RequirementSnapshot }o..o{ WorkItem : implementedBy
  WorkItem |o--o{ WorkItem : parentOf
  WorkItem ||--o{ WorkLog : records
  WorkItem ||--o{ AcceptanceRecord : verifiedBy
  Iteration ||--o{ IterationItem : includes
  WorkItem ||--o{ IterationItem : scheduledThrough
  DeliveryPlan ||--o{ PlanScopeItem : freezes
  WorkItem ||--o{ PlanScopeItem : plannedThrough
  DeliveryPlan }o..o{ Milestone : checkedAt
```

### 3.3 协同关键规则与状态

1. 父子关系不能形成环，父项和子项必须处于同一项目；依赖关系也要检查循环。
2. “阻塞”保存原因、责任人、开始时间和解除条件，不能覆盖进行中/待验证等主状态。
3. 工作项提交验证需给出完成条件和成果引用；验证退回保留记录并回到进行中。
4. 已完成表示成果达成；已关闭表示记录收尾；已取消需记录取消原因，不能计为完成。
5. 重开保存原完成及关闭记录，新一轮执行单独记录。actualEnd 表示最近一次有效完成时间。
6. 缺陷关闭需有处理结论。已修复结论需要修复与回归证据；重复、非缺陷、不予修复采用各自原因与确认规则。
7. 叶子工时与父项自身工时分开累计，父项汇总不再次登记为自身工时。完成度算法需声明口径；100% 不自动代表需求验收通过。
8. 批准的规划范围变更产生新 revision 和调整记录。路线图是计划、迭代和里程碑的视图，不是另一份计划数据。

| 对象 | 推荐状态 | 补充约束 |
|---|---|---|
| WorkItem | 待确认、规划中、未开始、进行中、待验证、已完成、已关闭、已取消 | 按类型配置允许流转；简单任务可省略阶段；阻塞独立 |
| Iteration | 规划中、进行中、已结束、已取消 | 已结束保存最终范围与统计快照 |
| DeliveryPlan | 草稿、已确认、执行中、已交付、已取消 | 已交付按关联发布与验收事实确认，不依赖任务数量比例 |
| Milestone | 未达成、待确认、已达成、已取消 | 延期单独计算；达成需满足条件或有批准例外 |

## 4. 源码与流水线模型

| 对象 | 类型 | 关键字段及说明 |
|---|---|---|
| Repository | 聚合根 | id、projectId、name、provider、connectionId、externalId、defaultBranch |
| Commit | 外部不可变实体 | repositoryId、fullSha、parentShas、message、author、committedAt、signatureResult |
| Branch / Tag | 仓库引用实体 | repositoryId、name、targetSha；Branch 另有保护规则；Tag 不承载发布批准 |
| MergeRequest | 聚合根 | id、repositoryId、sourceBranch、targetBranch、sourceHeadSha、targetBaseSha、state、mergeCommitSha |
| CodeReview | 评审记录 | mergeRequestId、reviewerId、reviewedHeadSha、decision、comments、createdAt |
| PipelineDefinition | 聚合根 | id、projectId、name、applicationId 可选、triggerRules、enabled |
| PipelineRevision | 不可变版本 | pipelineId、revision、阶段/作业图、参数定义、工具与门禁配置 |
| PipelineRun | 聚合根 | id、pipelineRevisionId、sourceSnapshots、参数快照、trigger、attempt、state、startedAt、endedAt |
| JobRun | PipelineRun 子实体 | id、jobKey、attempt、runnerRef、state、日志引用、起止时间 |
| BuildRun | 执行记录 | id、pipelineRunId、jobRunId、applicationId、sourceSnapshots、buildConfigDigest、state、outputRefs |

sourceSnapshots 使用列表记录 repositoryId + fullSha + sourcePath，多仓构建不能只记录一个 branch 字符串。独立工具执行也可产生 BuildRun，此时流水线引用为空，但仍必须保留来源和执行主体。

```mermaid
erDiagram
  Application }o..o{ Repository : sourcesFrom
  Repository ||--o{ Commit : records
  Repository ||--o{ MergeRequest : hosts
  MergeRequest ||--o{ CodeReview : reviewedThrough
  PipelineDefinition ||--o{ PipelineRevision : versions
  PipelineRevision ||--o{ PipelineRun : executesAs
  Commit }o..o{ PipelineRun : inputOf
  PipelineRun ||--o{ JobRun : schedules
  JobRun |o..o{ BuildRun : invokes
  BuildRun |o..o{ ArtifactVersion : produces
```

业务规则：

- 提交以 repositoryId + fullSha 标识；短 SHA 是展示值。分支头会移动，运行必须冻结完整 SHA。
- 代码评审批准绑定 reviewedHeadSha；来源代码变化后旧批准是否有效，由规则决定并重新校验。
- 流水线执行引用确定 PipelineRevision，修改定义不改变历史运行。
- 重试保留新的 attempt/JobRun；整条流水线重跑创建新 PipelineRun，关联原运行。
- 一个流水线可能没有构建作业，也可能构建多个应用。PipelineRun 与 BuildRun 不能合并为同一个对象。
- 工具运行成功仅说明执行成功，不意味着检测没有问题或门禁通过。

| 对象 | 状态 |
|---|---|
| MergeRequest | 草稿、开启中、已合并、已关闭；拒绝作为关闭原因，旧 Demo rejected 可映射为关闭＋拒绝 |
| CodeReview decision | 待评审、已批准、要求修改；意见与状态事件保留历史 |
| PipelineRun / JobRun / BuildRun | 排队中、运行中、成功、失败、已取消；JobRun 可有等待审批、已跳过 |

## 5. 测试、安全与门禁模型

| 对象 | 类型 | 关键字段及说明 |
|---|---|---|
| TestPlan | 聚合根 | id、projectId、applicationIds、目标与范围、testCaseRevisionRefs、计划日期 |
| TestCase | 聚合根 | id、projectId、key、title、kind、ownerId |
| TestCaseRevision | 不可变版本 | caseId、revision、前置条件、步骤、预期、自动化引用 |
| TestRun | 聚合根 | id、projectId、planId 可选、caseRevisionRefs、subjectSnapshot、environmentSnapshot、state、toolRunRef |
| TestResult | TestRun 子实体 | caseRevisionId、attempt、outcome、实际结果、evidenceRefs、defectWorkItemIds |
| ScanRun | 聚合根 | id、projectId、kind、subjectSnapshot、toolVersion、ruleSetRevision、state、报告引用 |
| Finding | 聚合根 | id、projectId、category、fingerprint、severity、state、ownerId、修复工作项引用 |
| FindingOccurrence | Finding 子实体 | findingId、scanRunId、subjectSnapshot、位置、检测结果；记录每次发现和复测 |
| GatePolicyRevision | 不可变规则版本 | policyId、revision、适用范围、阈值、必需检查、证据有效期 |
| GateEvaluation | 不可变评价 | id、policyRevisionId、subjectSnapshot、testRunIds、scanRunIds、结论、分项理由、evaluatedAt |
| ExceptionApproval | 聚合根 | id、findings/ruleRefs、目标版本、原因、补偿措施、expiresAt、approvalRequestId |

subjectSnapshot 的种类限定为源代码快照、制品版本集合、发布候选或部署记录；保存对象 ID、版本/摘要及关联环境。测试和扫描不得仅绑定“应用最新版本”。

```mermaid
erDiagram
  TestCase ||--o{ TestCaseRevision : versions
  TestPlan }o..o{ TestCaseRevision : selects
  TestRun ||--o{ TestResult : records
  TestCaseRevision ||..o{ TestResult : exercisedBy
  ScanRun ||--o{ FindingOccurrence : observes
  Finding ||--o{ FindingOccurrence : trackedThrough
  Finding }o..o{ WorkItem : remediatedBy
  GatePolicyRevision ||--o{ GateEvaluation : evaluatesWith
  TestRun }o..o{ GateEvaluation : supports
  ScanRun }o..o{ GateEvaluation : supports
  ExceptionApproval }o..o{ GateEvaluation : permitsException
```

业务规则：

1. TestRun.state 描述执行；TestResult.outcome 使用通过/不通过/阻塞/未执行。执行成功和测试通过分别表达。
2. 缺陷是 WorkItem(type=bug)，测试页面与工作项页面展示同一对象；安全发现项 Finding 则独立记录检测和处置事实，再关联修复工作项。
3. 同一个漏洞可能在多次扫描中出现，保留 FindingOccurrence。跨仓、跨应用合并发现项需明确去重范围，不能仅按 CVE 合并。
4. 安全 severity、工作优先级 priority、风险接受决定分别保存。
5. GateEvaluation 结论为通过/不通过/证据不足；规则、输入、证据或例外变化时创建新评价，旧评价保留，当前适用性重新计算。
6. 例外批准只能覆盖明确的规则、发现项和目标版本，且有有效期；批准例外不改变原扫描事实。
7. Release 批准需要满足所配置门禁；代码层扫描与部署环境验证不能互相代替。

Finding 状态建议：待确认、待处理、修复中、待复测、已关闭；关闭原因另设已修复/误报/重复。不予立即修复使用有期限的已接受风险处置记录，不能伪装为已修复。

## 6. 制品、发布与部署模型

| 对象 | 类型 | 关键字段及说明 |
|---|---|---|
| Artifact | 聚合根 | id、projectId、applicationId、name、kind、repositoryRef |
| ArtifactVersion | 不可变内容实体 | id、artifactId、version、digest、sizeBytes、storageRef、origin、buildRunId 可选、sourceSnapshots、createdAt |
| DependencyManifest | 版本记录 | artifactVersionId、format、digest、依赖包/版本/许可证、生成工具；SBOM 是一种表现形式 |
| Release | 聚合根 | id、projectId、applicationId、version、deliveryPlanIds、state、approvedCandidateId |
| ReleaseCandidate | 内容快照 | id、releaseId、revision、artifactVersionIds、交付工作项/需求快照、文档版本、gateEvaluationIds、manifestDigest |
| Environment | 聚合根 | id、projectId、name、kind、targetRefs、配置引用、enabled |
| DeploymentRun | 聚合根 | id、applicationId、environmentId、releaseCandidateId、artifactVersionIds、配置摘要、执行主体、state、回滚来源/目标引用 |
| DeploymentVerification | 部署验证记录 | deploymentRunId、checkResults、result、evidenceRefs、verifiedAt |

同一 Release 可有多版候选，批准时选择一个确定候选；此后批准不随候选修改自动转移。版本号在 applicationId 范围内唯一。

```mermaid
erDiagram
  Artifact ||--o{ ArtifactVersion : versions
  Application ||--o{ Release : delivers
  DeliveryPlan }o..o{ Release : fulfilledBy
  Release ||--o{ ReleaseCandidate : proposes
  ArtifactVersion }|..o{ ReleaseCandidate : includedIn
  ReleaseCandidate ||..o{ DeploymentRun : installedThrough
  Environment ||..o{ DeploymentRun : targetedBy
  DeploymentRun ||--o{ DeploymentVerification : verifiedThrough
```

这里的候选表示完成内容冻结的对象，至少包含一个制品版本。尚未选择制品的编辑表单属于 Release 草稿，不能作为可批准候选。

业务规则：

- 制品 version 名称不是内容身份；同一版本内容不得覆盖。外部导入制品保留来源证明，buildRunId 可空，但 origin 必填。
- 应用发布批准绑定 candidateId + manifestDigest + 策略版本 + 证据集合；候选变更必须重新检查及批准。
- 一次发布可有多个部署，同一候选可部署到多个环境；部署记录同时保留候选和实际制品摘要。
- 生产部署需要满足授权和当前适用的门禁条件。测试环境可配置轻量批准策略，仍需创建确定候选记录。
- 部署验证完成后才更新环境的当前部署读模型。失败、部分成功及人工确认结果单独记录。
- 回滚创建新的 DeploymentRun 并指向目标历史候选，不删除或改写失败记录。
- 已发布不自动等于已部署；离线交付以交付包与接收确认完成，部署可以发生在平台外部。
- 定向补丁或多组件应用可先按完整制品集合建模；复杂发布编排和服务级独立晋级后续扩展。

| 对象 | 状态/维度 |
|---|---|
| Release | 草稿、待批准、已批准、交付中、已发布、已取消 |
| ApprovalRequest | 待处理、已批准、已拒绝、已撤回、已失效；拒绝后 Release 可回到草稿准备新候选 |
| DeploymentRun | 排队中、运行中、待验证、成功、失败、部分成功、已取消 |
| ArtifactVersion | 内容不变；可用性、晋级等级、质量/安全评价分别作为独立维度 |
| Environment | enabled；健康状态来自运行事实；不与最近部署状态合并 |

## 7. 文档、度量与运行反馈

| 对象 | 类型 | 关键字段及说明 |
|---|---|---|
| Document | 聚合根 | id、projectId、kind、title、ownerId、state；如版本说明、测试报告、交付报告 |
| DocumentRevision | 不可变版本 | documentId、revision、contentRef、digest、sourceRefs、作者、生成方式；AI 草稿和人工内容均保留版本 |
| RuntimeSignal | 外部事实引用 | projectId、applicationId、environmentId、deploymentRunId 可选、source、kind、observedAt、payloadRef |
| MetricDefinition | 聚合根 | id、key、name、unit、计算口径、适用范围、definitionRevision、ownerId |
| MetricObservation | 测量记录 | metricId、definitionRevision、scopeRefs、timeWindow、value、dataQuality、sourceRefs、computedAt |
| Alert | 聚合根 | id、ruleRevision、scopeRefs、observedAt、state、evidenceRefs、ownerId、关联工作项 |

项目看板、数字大屏、燃尽图和效能报告都是读模型。燃尽图需要日期快照及范围变化，不能通过当前工作项列表反推完整历史。

预警状态采用待处理/处理中/已解除/已关闭；解除表达触发条件消失，关闭表达人工处理收尾。交付风险洞察展示规则及证据，后续可加入 AI 建议，但不直接创建组织风险管理平台。

一个预警可创建缺陷、任务或需求引用，并通过 TraceLink 关联来源。平台接入日志和监控证据链接，本版不构建全量可观测数据存储。

## 8. AI 融合模型

AI 助手是业务入口与任务能力，底层统一执行模型。初版使用模型与知识连接配置，不展开模型训练生命周期。

| 对象 | 类型 | 关键字段及说明 |
|---|---|---|
| AITask | 聚合根 | id、projectId、capability、requesterId、inputRefs、目标、state；如拆分工作项、用例生成、代码评审、失败分析、报告生成 |
| AIExecution | 执行记录 | id、taskId、attempt、modelConnectionId、modelVersion、promptRevision、知识索引版本、inputSnapshots、toolCallRefs、state、耗时、用量 |
| AISuggestion | 建议实体 | id、taskId、executionId、kind、contentRef、sourceRefs、proposedActions、reviewState |
| AISuggestionDecision | 人工决定记录 | suggestionId、reviewerId、decision、修改差异、说明、decidedAt |
| AIActionReceipt | 动作结果记录 | suggestionId、decisionId、actionKey、目标对象引用、执行结果、performedBy、performedAt |

```mermaid
erDiagram
  AITask ||--o{ AIExecution : attemptedThrough
  AIExecution ||--o{ AISuggestion : produces
  AISuggestion ||--o{ AISuggestionDecision : reviewedThrough
  AISuggestionDecision ||--o{ AIActionReceipt : appliedThrough
```

业务规则：

1. inputSnapshots 绑定需求版本、提交 SHA、运行 ID 等具体版本；建议产生后输入变化，应用前检查其适用性。
2. AIExecution 成功表示生成过程结束；不等于建议正确或业务动作成功。
3. AISuggestion.reviewState 为待确认/已采纳/部分采纳/已拒绝/已失效，决定记录可保留多次修改。
4. 采纳后创建或更新正常业务对象，例如 WorkItem、TestCase、DocumentRevision；AI 不维护第二份工作项或测试用例库。
5. 创建、修改、触发运行等工具动作使用当前用户/服务主体权限；不能通过 AI 绕过业务门禁。
6. 建议应用记录 actionKey 与目标 ID，重复点击/重试不能重复创建工作项。
7. AI 评审意见与人工 CodeReview 分开记录；AI 不能直接充当批准人。
8. 效果通过采纳、修改、验证结果和耗时记录分析，不能仅以调用次数判断价值。

AITask 状态：待执行、运行中、待确认、已完成、失败、已取消。采纳后若业务动作失败，继续保存动作失败事实，不能因为文本生成成功就标记整项任务完成。

## 9. 关系、审批与工具连接

### 9.1 统一引用与追溯

`ObjectRef = { projectId, kind, id, revision?, digest? }`。受控内容必须有 revision/digest 或不可变执行 ID；可变分支引用不得作为交付证据。

| 对象 | 字段 |
|---|---|
| TraceLink | id、sourceRef、targetRef、relation、createdBy、createdAt、validity；关系为 implements/verifies/produces/includes/deploys/remediates/derivedFrom/affects |
| AuditEvent | id、actorRef、action、subjectRef、before/after 摘要、correlationId、occurredAt |
| ApprovalRequest | id、subjectSnapshot、policyRevision、requiredApprovers、state、createdAt |
| ApprovalDecision | requestId、approverId、decision、reason、decidedAt；决定不可改写 |
| IntegrationConnection | id、provider、scope、endpointRef、credentialRef、capabilities、enabled；密钥仅保存引用 |
| ExternalObjectMapping | connectionId、externalKind、externalId、localRef；以连接＋外部类型＋外部 ID 去重 |

关键所属关系仍应有明确字段或关系实体，例如 DeploymentRun.environmentId。TraceLink 用于跨领域补充追溯，不替代全部业务约束，也不赋予访问权。

审批绑定输入快照。候选内容、目标环境、相关策略或证据变更后，应判断审批失效或触发复核。界面“我的待办”从 WorkItem、ApprovalRequest、CodeReview、验证任务等生成，不再复制为另一个状态对象。

### 9.2 领域事件

| 事件 | 触发后的用途 |
|---|---|
| WorkItemSubmittedForVerification / WorkItemCompleted | 创建验证待办、刷新迭代和规划进度 |
| MergeRequestMerged | 建立实现关联，按触发规则启动流水线 |
| PipelineRunFinished / ArtifactVersionCreated | 汇总执行事实，展示候选制品 |
| TestRunFinished / ScanRunFinished | 更新问题观察记录，生成门禁评价 |
| ReleaseCandidateFrozen / ReleaseApproved | 冻结交付清单、创建批准记录及部署待办 |
| DeploymentVerified | 更新当前部署、度量和交付证据 |
| AlertRaised | 通知责任人，支持转为处理工作项 |
| AISuggestionAccepted / AIActionApplied | 执行业务动作、保存目标关联和采纳结果 |

事件携带 eventId、subjectRef、actorRef、occurredAt、correlationId；消费方按 eventId 去重。跨对象更新允许异步同步，但批准和部署执行前要重新检查必要条件。

## 10. 完整样例：飞控核心模块 v1.1.0

| 步骤 | 对象样例 | 关联与状态 |
|---|---|---|
| 需求协同 | REQ-024 的 revision=3 | RequirementSnapshot 描述姿态融合降级行为和验收条件 |
| AI 拆解 | AI-007 → SUG-011 | 绑定需求 revision=3；人工确认后创建 TASK-090，保存动作回执 |
| 纳入计划 | PLAN-1.1、ITER-04、TASK-090 | PlanScopeItem / IterationItem 关联任务；进行中 |
| 代码实现 | MR-18、Commit fullSha | MR 和提交通过 implements 关联 TASK-090；评审绑定来源 SHA |
| 构建 | PIPE-RUN-042 → BUILD-042 | 输入源码快照、流水线 revision=5；输出 ART-1.1.0 digest=sha256:… |
| 验证 | TEST-042、SCAN-042 | 都指向对应制品或冻结的源码快照，保留报告及各项结果 |
| 整改 | FIND-003 → BUG-031 | 首轮门禁不通过；修复后新构建、新制品及新检查，旧记录保留 |
| 候选与批准 | REL-1.1.0 → RC-2 | 候选包含修复后的制品、报告版本及新门禁评价；批准绑定 RC-2 摘要 |
| 部署 | DEP-018 → ENV-TEST | 部署 RC-2；验证通过，更新测试环境当前部署 |
| 交付反馈 | 发布说明 revision=2、MetricObservation | 报告引用交付事实，记录交付耗时与问题；离线交付可另附接收确认 |

初版 Demo 所有相关页面应引用同一组对象：工作项完成度、发布范围、制品来源、部署版本和指标均从关联事实计算。

## 11. 当前 Demo 数据迁移建议

| 当前数据 | 建议调整 | 收益 |
|---|---|---|
| 工作项无 projectId，负责人以内嵌姓名表示 | 增加 projectId、ownerId、collaboratorIds，展示信息从人员字典获取 | 项目隔离与责任明确 |
| iteration 为字符串 | 改为 IterationItem 引用；保留迭代历史 | 可关联迭代详情与范围统计 |
| status 中含 blocked | 增加待确认/已取消；blocked 改为独立结构 | 流程阶段与阻塞同时表达 |
| actualHours 为静态值 | 由 WorkLog 汇总，历史 Demo 可生成样例工时 | 工时有依据且避免重复累计 |
| 仓库数据按页面独立展示 | 明确 repositoryId、projectId，应用通过关系引用 | 列表数量与详情来自同一来源 |
| 提交缺少完整 SHA、父提交及明确签名结果 | 扩展 fullSha、parentShas、signatureResult | 构建、历史和签名语义明确 |
| MR 使用名称和人数摘要 | 增加具体提交与评审记录；统计值从关联数据计算 | 合并与评审可追溯 |
| 应用/环境页面的版本展示 | 明确 releaseCandidateId、artifactVersionIds、deploymentRunId | 发布、制品、部署不混用 |
| 后续 AI 生成功能 | 先保存任务、输入快照、建议和采纳回执 | 与已有业务对象贯通 |

### 推荐落地顺序

1. Project、Application、WorkItem、Iteration、DeliveryPlan、Repository 和对象关联字典。
2. PipelineRevision、PipelineRun、BuildRun、ArtifactVersion，以及构建来源追溯。
3. TestRun、ScanRun、Finding、GateEvaluation、ReleaseCandidate、DeploymentRun，完成一次检查失败—整改—重验—发布的场景。
4. DocumentRevision、MetricObservation、Alert，补齐报告和反馈。
5. AITask、AIExecution、AISuggestion、决定与动作回执，贯通拆解任务、失败分析、交付报告三个 AI 场景。

Demo 可以用统一样例库和本地交互存储模拟业务，但所有页面应共享同一对象 ID、版本与状态来源。以上为后续实现建议，本次只创建领域模型文档。

## 12. 评审检查清单

- 同一业务对象在不同菜单是否使用同一 ID 和状态？
- 应用是否明确支持在线与离线交付类型？
- 规划版本、制品版本、发布候选和部署记录是否分离？
- 每次运行是否绑定输入与配置的确定版本？
- 测试执行成功、用例通过、门禁通过、人工批准是否分别保存？
- 内容变化时是否重新校验批准、门禁及 AI 建议的适用性？
- 工作项完成、需求验收、里程碑达成和发布完成是否各有依据？
- 历史执行、失败、重试、回滚和验证记录是否保留？
- AI 采纳是否产生正常业务对象及可去重的动作回执？
- 看板、待办、风险洞察是否由事实生成，而非另存一套状态？
