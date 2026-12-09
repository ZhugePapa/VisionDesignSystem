<script setup lang="ts">
import { ref, watch } from 'vue'

import { DocPlayground, DocPlaygroundControl } from '../../../docs/components'
import {
  VisAccordion,
  VisSegmented,
  VisToggle,
  type VisAccordionItemData,
  type VisAccordionSize,
  type VisAccordionValue,
  type VisSegmentedOption,
} from '../../../index'

const items: VisAccordionItemData[] = [
  {
    key: 'baseline',
    title: '发布前基线校验规则',
    iconName: 'file-check-02',
    content:
      '在创建正式发布基线前，系统自动核查需求追溯完整性、代码评审通过率、单元测试覆盖率及制品校验摘要，全部满足后开放审批入口。',
  },
  {
    key: 'gate',
    title: '流水线门禁与审批策略',
    iconName: 'shield-tick',
    content:
      '质量门禁支持按分支策略分级配置。阻断级规则未通过时禁止合入主干，高风险发布节点需由架构师与质量负责人双重会签。',
  },
  {
    key: 'archive',
    title: '制品版本归档与回溯',
    iconName: 'archive',
    content:
      '每次构建产物均绑定不可变摘要、源码提交号与环境指纹，支持按基线一键回溯任意历史交付版本及对应验证证据。',
  },
  {
    key: 'locked',
    title: '历史基线归档锁定（禁用项）',
    iconName: 'lock-01',
    content: '已归档基线处于只读冻结状态，当前不可展开编辑。',
    disabled: true,
  },
]

const styleMode = ref<'bordered' | 'borderless'>('bordered')
const sizeMode = ref<VisAccordionSize>('md')
const multiple = ref(false)
const showIcon = ref(true)
const activeValue = ref<VisAccordionValue>('baseline')

const styleOptions: VisSegmentedOption[] = [
  { value: 'bordered', label: '带边框' },
  { value: 'borderless', label: '无边框' },
]

const sizeOptions: VisSegmentedOption[] = [
  { value: 'md', label: '中尺寸' },
  { value: 'lg', label: '大尺寸' },
]

watch(multiple, (isMultiple) => {
  if (isMultiple) {
    activeValue.value =
      activeValue.value == null
        ? []
        : Array.isArray(activeValue.value)
          ? activeValue.value
          : [activeValue.value]
  } else {
    activeValue.value = Array.isArray(activeValue.value)
      ? (activeValue.value[0] ?? null)
      : activeValue.value
  }
})
</script>

<template>
  <DocPlayground>
    <template #controls>
      <DocPlaygroundControl label="外观">
        <VisSegmented
          v-model="styleMode"
          :options="styleOptions"
          size="md"
          :icon="false"
          aria-label="折叠面板外观样式"
        />
      </DocPlaygroundControl>

      <DocPlaygroundControl label="尺寸">
        <VisSegmented
          v-model="sizeMode"
          :options="sizeOptions"
          size="md"
          :icon="false"
          aria-label="折叠面板尺寸"
        />
      </DocPlaygroundControl>

      <DocPlaygroundControl label="左侧图标">
        <VisToggle v-model="showIcon" size="md" aria-label="切换左侧图标显示" />
      </DocPlaygroundControl>

      <DocPlaygroundControl label="多项展开">
        <VisToggle v-model="multiple" size="md" aria-label="切换多项同时展开" />
      </DocPlaygroundControl>
    </template>

    <VisAccordion
      v-model="activeValue"
      :items="items"
      :multiple="multiple"
      :size="sizeMode"
      :borderless="styleMode === 'borderless'"
      :icon="showIcon"
    />
  </DocPlayground>
</template>
