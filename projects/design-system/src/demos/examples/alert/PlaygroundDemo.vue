<script setup lang="ts">
import { computed, ref } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAlert,
  VisButton,
  VisCheckbox,
  VisSegmented,
  type VisAlertType,
  type VisSegmentedOption,
} from '../../../index'

const typeMode = ref<VisAlertType>('info')
const showDescription = ref(true)
const showActions = ref(false)
const closeable = ref(true)
const visible = ref(true)

const typeOptions: VisSegmentedOption[] = [
  { value: 'info', label: '信息' },
  { value: 'primary', label: '品牌' },
  { value: 'success', label: '成功' },
  { value: 'warning', label: '警告' },
  { value: 'danger', label: '危险' },
]

const copyMap: Record<VisAlertType, { title: string; description: string }> = {
  info: {
    title: '系统将于本周六凌晨进行例行维护',
    description: '维护窗口为 02:00–04:00，期间只读接口正常可用，变更发布将暂停提交。',
  },
  primary: {
    title: '已开启全新制品签名校验流程',
    description: '当前项目下所有正式构建产物将自动生成 SBOM 清单与不可变摘要记录。',
  },
  success: {
    title: '生产环境基线校验已全部通过',
    description: '需求追溯、单元测试覆盖率与安全扫描均满足放行标准，可继续审批发布。',
  },
  warning: {
    title: '华东集群可用配额即将达到上限',
    description: '当前 CPU 预留率已达 88%，建议提前扩容节点或清理过期预发实例。',
  },
  danger: {
    title: '检测到 2 项高危依赖漏洞，已阻断合入',
    description: '请升级受影响的第三方依赖版本并重新触发流水线验证后再申请合入主干。',
  },
}

const currentCopy = computed(() => copyMap[typeMode.value])
</script>

<template>
  <DocPlayground :max-width="640">
    <template #controls>
      <VisSegmented
        v-model="typeMode"
        :options="typeOptions"
        size="md"
        :icon="false"
        aria-label="警告提示语义类型"
      />

      <VisCheckbox v-model="showDescription">显示描述</VisCheckbox>

      <VisCheckbox v-model="showActions">操作按钮</VisCheckbox>

      <VisCheckbox v-model="closeable">可关闭</VisCheckbox>
    </template>

    <div class="alert-playground-stage">
      <VisAlert
        v-model="visible"
        :type="typeMode"
        :title="currentCopy.title"
        :description="showDescription"
        :description-text="currentCopy.description"
        :actions="showActions"
        :closeable="closeable"
      />

      <div v-if="!visible" class="alert-playground-restore">
        <span>提示已关闭</span>
        <VisButton variant="secondary" size="sm" @click="visible = true">
          重新显示
        </VisButton>
      </div>
    </div>
  </DocPlayground>
</template>

<style scoped>
.alert-playground-stage {
  inline-size: 100%;
  min-block-size: 136px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.alert-playground-restore {
  display: inline-flex;
  align-items: center;
  gap: var(--space-12);
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}
</style>
