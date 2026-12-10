<script setup lang="ts">
import { DocUsageTabs, type DocUsageTabItem } from '../../../docs/components'

const tabs: DocUsageTabItem[] = [
  {
    value: 'data',
    label: '数据驱动',
    code: `<script setup lang="ts">
import { ref } from 'vue'
import { VisAccordion, type VisAccordionItemData, type VisAccordionValue } from 'vision-design-system'

const items: VisAccordionItemData[] = [
  { key: 'env', title: '环境变量', content: '按环境分别维护配置变量。' },
  { key: 'probe', title: '健康检查', content: '配置就绪与存活探针。' },
]
const active = ref<VisAccordionValue>('env')
<\/script>

<template>
  <VisAccordion v-model="active" :items="items" />
</template>`,
  },
  {
    value: 'composed',
    label: '声明式组合',
    code: `<script setup lang="ts">
import { ref } from 'vue'
import { VisAccordion, VisAccordionItem, VisBadge, type VisAccordionValue } from 'vision-design-system'

const open = ref<VisAccordionValue>(['test'])
<\/script>

<template>
  <VisAccordion v-model="open" multiple>
    <VisAccordionItem item-key="test">
      <template #title>
        单元测试 <VisBadge color="red" size="sm" label="失败" />
      </template>
      日志内容
    </VisAccordionItem>
  </VisAccordion>
</template>`,
  },
]
</script>

<template>
  <DocUsageTabs :tabs="tabs" aria-label="折叠面板用例方式切换" />
</template>
