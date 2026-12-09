<script setup lang="ts">
import { computed, ref } from 'vue'

import VisAlert from '../../components/alert/VisAlert.vue'
import type { VisAlertType } from '../../components/alert/alert.types'
import VisBadge from '../../components/badge/VisBadge.vue'
import VisButton from '../../components/button/VisButton.vue'
import VisSegmented from '../../components/segmented/VisSegmented.vue'
import type { VisSegmentedOption } from '../../components/segmented/segmented.types'
import VisToggle from '../../components/toggle/VisToggle.vue'
import DemoShowcaseCard from '../shared/DemoShowcaseCard.vue'

const alertType = ref<VisAlertType>('primary')
const showDescription = ref(true)
const showActions = ref(true)
const isCloseable = ref(true)
const alertVisible = ref(true)
const alertClosed = ref(false)
const lastEventText = ref('')

const typeOptions: VisSegmentedOption[] = [
  { value: 'info', label: '信息' },
  { value: 'primary', label: '品牌' },
  { value: 'success', label: '成功' },
  { value: 'warning', label: '警告' },
  { value: 'danger', label: '危险' },
]

const copyByType: Record<VisAlertType, { title: string; description: string }> = {
  info: {
    title: '当前视图仅展示已归档基线记录',
    description: '如需查看研发中的实时任务进展，请切换至“进行中迭代”视图。',
  },
  primary: {
    title: '检测到新的依赖安全基线规则可用',
    description: '启用后将在每次合并请求时自动校验第三方组件许可证与已知漏洞。',
  },
  success: {
    title: '版本 v2.4.0 制品构建与门禁校验已全部通过',
    description: '共执行 428 项自动化测试用例，制品摘要已写入发布证据清单。',
  },
  warning: {
    title: '当前项目尚有 3 项关键依赖未完成合规复核',
    description: '请于正式封板前补齐安全评审意见，否则发布审批门禁将处于阻塞状态。',
  },
  danger: {
    title: '流水线 #1048 构建失败，已中止自动部署',
    description: '集成测试阶段出现 2 处接口契约不兼容，请查看构建日志定位失败用例。',
  },
}

const semanticExamples: Array<{ type: VisAlertType; title: string }> = [
  { type: 'info', title: '普通说明：当前分支已开启保护策略，仅允许通过合并请求提交变更。' },
  { type: 'primary', title: '重点引导：可为常用筛选条件保存个人或团队共享视图。' },
  { type: 'success', title: '操作成功：发布基线已创建完成，所有检查项均符合交付要求。' },
  { type: 'warning', title: '风险提示：测试环境证书将在 7 天后到期，请及时安排续期更新。' },
  { type: 'danger', title: '阻断告警：检测到高危安全漏洞，当前制品禁止推送至生产仓库。' },
]

const activeCopy = computed(() => copyByType[alertType.value])

function handleAlertAction(action: string): void {
  lastEventText.value = `触发事件：${action}`
}

function handleAlertClose(): void {
  alertVisible.value = false
  lastEventText.value = '已关闭提示，可点击“重新显示”恢复预览'
}

function handleAlertAfterLeave(): void {
  if (!alertVisible.value) {
    alertClosed.value = true
  }
}

function resetAlert(): void {
  alertClosed.value = false
  alertVisible.value = true
  lastEventText.value = ''
}

const playgroundCode = computed(() => {
  const attrs = [
    `type="${alertType.value}"`,
    `title="${activeCopy.value.title}"`,
    showDescription.value ? 'description' : '',
    showDescription.value ? `description-text="${activeCopy.value.description}"` : '',
    showActions.value ? 'actions' : '',
    isCloseable.value ? 'closeable' : '',
  ]
    .filter(Boolean)
    .join('\n  ')

  return `<VisAlert\n  ${attrs}\n/>`
})

const semanticCode = `<VisAlert type="info" title="普通说明：当前分支已开启保护策略..." />
<VisAlert type="primary" title="重点引导：可为常用筛选条件保存共享视图。" />
<VisAlert type="success" title="操作成功：发布基线已创建完成。" />
<VisAlert type="warning" title="风险提示：测试环境证书将在 7 天后到期。" />
<VisAlert type="danger" title="阻断告警：检测到高危安全漏洞，禁止发布。" />`
</script>

<template>
  <div class="vis-demo-page">
    <DemoShowcaseCard
      title="交互演练场"
      description="用于页面或模块内的常驻状态提示。通过下方原生控件切换语义类型与结构元素，体验完整交互反馈。"
      :code="playgroundCode"
      stage-surface="secondary"
    >
      <template #extra>
        <VisBadge v-if="lastEventText" color="blue" size="sm" :label="lastEventText" />
      </template>

      <div class="demo-alert-stage">
        <VisAlert
          v-model="alertVisible"
          :type="alertType"
          :title="activeCopy.title"
          :description="showDescription"
          :description-text="activeCopy.description"
          :actions="showActions"
          :closeable="isCloseable"
          ignore-label="暂不处理"
          detail-label="查看详情"
          @ignore="handleAlertAction('ignore（暂不处理）')"
          @detail="handleAlertAction('detail（查看详情）')"
          @close="handleAlertClose"
          @after-leave="handleAlertAfterLeave"
        />
        <div v-if="alertClosed" class="demo-alert-closed">
          <span>提示已关闭</span>
          <VisButton variant="secondary" size="sm" @click="resetAlert">重新显示</VisButton>
        </div>
      </div>

      <template #controls>
        <div class="demo-control">
          <span class="demo-control__label">语义类型</span>
          <VisSegmented
            v-model="alertType"
            :options="typeOptions"
            :icon="false"
            aria-label="选择警告提示语义类型"
          />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">详细说明</span>
          <VisToggle v-model="showDescription" aria-label="切换详细说明" />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">操作按钮</span>
          <VisToggle v-model="showActions" aria-label="切换操作按钮" />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">可关闭</span>
          <VisToggle v-model="isCloseable" aria-label="切换可关闭按钮" />
        </div>
      </template>
    </DemoShowcaseCard>

    <DemoShowcaseCard
      title="五种语义类型"
      description="单行精简模式适合页面顶部或列表上方的轻量化状态告知，按语义严格区分信息、引导、成功、警告与危险。"
      :code="semanticCode"
    >
      <div class="demo-alert-stack">
        <VisAlert
          v-for="item in semanticExamples"
          :key="item.type"
          :type="item.type"
          :title="item.title"
        />
      </div>
    </DemoShowcaseCard>
  </div>
</template>

<style scoped>
.vis-demo-page {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  min-inline-size: 0;
}

.demo-alert-stage {
  inline-size: 100%;
  min-block-size: 108px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.demo-alert-closed {
  display: inline-flex;
  align-items: center;
  gap: var(--space-12);
  color: var(--color-text-tertiary);
  font-size: var(--font-text-sm-size);
}

.demo-alert-stack {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-12);
}

.demo-control {
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
}

.demo-control__label {
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
  white-space: nowrap;
}
</style>
