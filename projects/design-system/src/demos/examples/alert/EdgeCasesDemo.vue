<script setup lang="ts">
import { ref, watch } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAlert,
  VisButton,
  VisSegmented,
  type VisSegmentedOption,
} from '../../../index'

type AlertEdgeKey = 'long-title' | 'multiline-actions' | 'stacked' | 'dismissible'

const activeCase = ref<AlertEdgeKey>('long-title')
const dismissibleVisible = ref(true)

const caseOptions: VisSegmentedOption[] = [
  { value: 'long-title', label: '长标题换行' },
  { value: 'multiline-actions', label: '多行描述与操作' },
  { value: 'stacked', label: '多条堆叠' },
  { value: 'dismissible', label: '关闭与恢复' },
]

watch(activeCase, (nextCase) => {
  if (nextCase === 'dismissible') {
    dismissibleVisible.value = true
  }
})
</script>

<template>
  <DocPlayground :max-width="640" align="start">
    <template #controls>
      <div class="alert-edge-controls">
        <VisSegmented
          v-model="activeCase"
          :options="caseOptions"
          size="md"
          :icon="false"
          aria-label="警告提示内容边界切换"
        />

        <p v-if="activeCase === 'long-title'" class="alert-edge-controls__desc">
          标题超出单行宽度时自动换行不截断，语义图标与右侧操作或关闭按钮保持稳定对齐，避免环境名、集群号等关键信息被隐藏。
        </p>
        <p v-else-if="activeCase === 'multiline-actions'" class="alert-edge-controls__desc">
          单行模式下操作区靠右排布；开启 <code>description</code> 后标题自动升级为 16px 中等字重，操作区折行至正文下方左对齐。
        </p>
        <p v-else-if="activeCase === 'stacked'" class="alert-edge-controls__desc">
          同一区域同时存在多条提示时，按严重程度从高到低（危险 &gt; 警告 &gt; 信息）垂直排列，单屏建议不超过 3 条以防视觉疲劳。
        </p>
        <p v-else class="alert-edge-controls__desc">
          通过 <code>v-model</code> 控制受控显隐并开启 <code>closeable</code>；关闭动画结束后触发 <code>after-leave</code>，便于同步清理状态或转移焦点。
        </p>
      </div>
    </template>

    <div class="alert-edge-stage">
      <template v-if="activeCase === 'long-title'">
        <VisAlert type="info" title="常规单行提示标题，用作视觉基线对照" closeable />
        <VisAlert
          type="warning"
          title="生产环境 · 华东-上海-可用区 B · order-service-gateway-canary-release-2026-12-10-rollback-candidate 发布窗口即将关闭，请在 15 分钟内完成审批或延期申请"
          closeable
        />
      </template>

      <template v-else-if="activeCase === 'multiline-actions'">
        <VisAlert
          type="info"
          title="检测到新的依赖安全基线版本可用"
          actions
        />
        <VisAlert
          type="primary"
          title="检测到新的依赖安全基线版本可用"
          description
          description-text="新版基线包含 3 项中危组件升级与镜像扫描规则优化。建议先在预发环境完成回归验证，确认无破坏性变更后再同步至生产流水线。"
          actions
          closeable
        />
      </template>

      <template v-else-if="activeCase === 'stacked'">
        <VisAlert type="danger" title="高危阻断：生产数据库连接池耗尽，请立即扩容或限流" />
        <VisAlert type="warning" title="性能预警：华东网关 P99 响应延迟已连续 5 分钟超过 800ms" />
        <VisAlert type="info" title="状态说明：监控面板数据每 30 秒自动刷新一次" />
      </template>

      <template v-else>
        <VisAlert type="info" title="常驻系统公告（不可关闭，用作对照）" />
        <div class="alert-edge-dismiss-slot">
          <VisAlert
            v-model="dismissibleVisible"
            type="success"
            title="流水线缓存策略已更新"
            description
            description-text="点击右侧关闭按钮体验平滑收起动效；非阻断性提示应允许用户手动关闭。"
            closeable
          />
          <div v-if="!dismissibleVisible" class="alert-edge-restore">
            <span>可关闭提示已隐藏</span>
            <VisButton variant="secondary" size="sm" @click="dismissibleVisible = true">
              重新显示
            </VisButton>
          </div>
        </div>
      </template>
    </div>
  </DocPlayground>
</template>

<style scoped>
.alert-edge-controls {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-12);
}

.alert-edge-controls__desc {
  margin: 0;
  min-block-size: calc(var(--font-text-md-line-height) * 2);
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.alert-edge-controls__desc code {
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

.alert-edge-stage {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.alert-edge-dismiss-slot {
  min-block-size: 84px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.alert-edge-restore {
  display: inline-flex;
  align-items: center;
  gap: var(--space-12);
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}
</style>
