<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAccordion,
  VisAccordionItem,
  VisButton,
  VisLoading,
  VisSegmented,
  VisTable,
  type VisAccordionValue,
  type VisSegmentedOption,
  type VisTableColumn,
} from '../../../index'

type EdgeCaseKey = 'long-title' | 'tall-content' | 'table-rich' | 'async'
type AsyncStatus = 'error' | 'loading' | 'loaded'

const activeCase = ref<EdgeCaseKey>('long-title')
const openKey = ref<VisAccordionValue>('edge')
const asyncStatus = ref<AsyncStatus>('error')
let asyncTimer: ReturnType<typeof setTimeout> | null = null

const caseOptions: VisSegmentedOption[] = [
  { value: 'long-title', label: '标题过长' },
  { value: 'tall-content', label: '内容过高' },
  { value: 'table-rich', label: '表格与富文本' },
  { value: 'async', label: '异步内容' },
]

const logLines = Array.from({ length: 40 }, (_, index) => {
  const second = String(index).padStart(2, '0')
  const duration = ((index % 7) * 0.4 + 0.3).toFixed(1)
  return `[10:24:${second}] INFO  step ${index + 1}/40 完成 · 耗时 ${duration}s`
}).join('\n')

const artifactColumns: VisTableColumn[] = [
  { key: 'name', prop: 'name', label: '文件', minWidth: 200 },
  { key: 'size', prop: 'size', label: '大小', width: 96 },
  { key: 'digest', prop: 'digest', label: '摘要', width: 168 },
]

const artifactRows = [
  { id: '1', name: 'order-service-1.8.2.tar.gz', size: '84.3 MB', digest: 'sha256:9f2c…a41e' },
  { id: '2', name: 'order-service-1.8.2.sbom.json', size: '312 KB', digest: 'sha256:07be…c9d3' },
  { id: '3', name: 'order-service-1.8.2.sig', size: '1.2 KB', digest: 'sha256:e45a…0b7f' },
]

const edgeItemTitle = computed(() => {
  switch (activeCase.value) {
    case 'long-title':
      return '生产环境 · 华东-上海-可用区 B · order-service-gateway-canary-release-2026-12-10-rollback-candidate 回滚预案与发布窗口审批记录'
    case 'tall-content':
      return '构建日志（内容过高）'
    case 'table-rich':
      return '制品清单与回滚命令（表格与富文本）'
    case 'async':
      return '安全扫描报告（异步内容）'
  }
})

function clearAsyncTimer(): void {
  if (asyncTimer) {
    clearTimeout(asyncTimer)
    asyncTimer = null
  }
}

function retryAsyncLoad(): void {
  clearAsyncTimer()
  asyncStatus.value = 'loading'
  asyncTimer = setTimeout(() => {
    asyncStatus.value = 'loaded'
    asyncTimer = null
  }, 600)
}

function resetAsyncError(): void {
  clearAsyncTimer()
  asyncStatus.value = 'error'
}

watch(activeCase, (nextCase) => {
  openKey.value = 'edge'
  if (nextCase === 'async') {
    resetAsyncError()
  }
})

onBeforeUnmount(() => {
  clearAsyncTimer()
})
</script>

<template>
  <DocPlayground :max-width="640">
    <template #controls>
      <VisSegmented
        v-model="activeCase"
        :options="caseOptions"
        size="md"
        :icon="false"
        aria-label="内容边界场景切换"
      />
    </template>

    <template #description>
      <template v-if="activeCase === 'long-title'">
        自动换行不截断，右侧箭头保持垂直居中，避免环境名、版本号等关键信息被隐藏。
      </template>
      <template v-else-if="activeCase === 'tall-content'">
        如长构建日志，应为内容容器限制最大高度并在内部滚动，同时设置 <code>tabindex="0"</code> 与 <code>aria-label</code> 保障键盘可滚动。
      </template>
      <template v-else-if="activeCase === 'table-rich'">
        内容与标题文字保持左对齐，表格与行内命令自适应面板容器宽度。
      </template>
      <template v-else>
        监听 <code>v-model</code> 或 <code>toggle</code> 事件在首次展开时按需请求；加载中标注 <code>aria-busy="true"</code>，失败时就地提供重试，不改变标题行布局。
      </template>
    </template>

    <div class="edge-stage">
      <VisAccordion v-model="openKey">
        <VisAccordionItem item-key="env" title="发布环境与集群">
          目标集群华东-上海生产区，采用蓝绿平滑切流策略，自动校验健康探针。
        </VisAccordionItem>

        <VisAccordionItem item-key="edge" :title="edgeItemTitle">
          <p v-if="activeCase === 'long-title'" class="edge__p">
            标题超出单行宽度时自动换行，左侧文字与右侧展开指示器保持对齐与足够间距，同时与上下正常单行标题项维持统一节奏。
          </p>

          <pre
            v-else-if="activeCase === 'tall-content'"
            class="edge__log"
            tabindex="0"
            aria-label="构建日志，可滚动"
          >{{ logLines }}</pre>

          <div v-else-if="activeCase === 'table-rich'" class="edge__rich">
            <VisTable
              class="edge__table"
              :columns="artifactColumns"
              :data="artifactRows"
              appearance="horizontal"
              row-key="id"
              aria-label="制品清单"
            >
              <template #cell-digest="{ row }">
                <code>{{ row.digest }}</code>
              </template>
            </VisTable>
            <p class="edge__p">
              回滚命令：<code>kubectl rollout undo deploy/order-service -n prod</code>
            </p>
          </div>

          <div
            v-else
            class="edge__async"
            :aria-busy="asyncStatus === 'loading' ? 'true' : undefined"
          >
            <div v-if="asyncStatus === 'loading'" class="edge__async-row">
              <VisLoading size="xs" color="brand" decorative />
              <span>正在拉取容器镜像与依赖漏洞扫描报告…</span>
            </div>

            <div v-else-if="asyncStatus === 'error'" class="edge__async-row">
              <span class="edge__async-error">扫描报告加载失败（网关超时），请就地重试。</span>
              <VisButton variant="secondary" size="sm" @click="retryAsyncLoad">
                重新加载
              </VisButton>
            </div>

            <div v-else class="edge__async-row">
              <span>已扫描 128 个依赖项：0 个高危漏洞，2 个低危建议已记录。</span>
              <VisButton variant="secondary" size="sm" @click="resetAsyncError">
                模拟失败
              </VisButton>
            </div>
          </div>
        </VisAccordionItem>

        <VisAccordionItem item-key="approval" title="发布审批记录">
          已通过研发负责人与值班 SRE 双人复核，批准在低峰窗口执行。
        </VisAccordionItem>

        <VisAccordionItem item-key="notify" title="变更通知范围">
          状态变更将同步推送至值班群与发布看板，出现异常时自动升级告警。
        </VisAccordionItem>
      </VisAccordion>
    </div>
  </DocPlayground>
</template>

<style scoped>
.edge-stage code,
.doc-playground__desc code {
  display: inline-block;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  padding: 0 var(--space-6);
  background: var(--color-bg-primary);
  color: var(--color-text-secondary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  line-height: var(--font-code-sm-line-height);
}

.edge-stage {
  inline-size: 100%;
}

.edge__p {
  margin: 0;
}

.edge__log {
  box-sizing: border-box;
  inline-size: 100%;
  max-block-size: 160px;
  margin: 0;
  border-radius: var(--radius-sm);
  padding: var(--space-8) var(--space-12);
  overflow: auto;
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  line-height: var(--font-code-sm-line-height);
  white-space: pre;
}

.edge__log:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: var(--focus-outline-offset);
}

.edge__rich {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.edge__table {
  border-radius: var(--radius-sm);
}

.edge__async-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}

.edge__async-error {
  color: var(--color-text-danger-primary);
}
</style>
