<script setup lang="ts">
import { ref } from 'vue'

import {
  VisAccordion,
  type VisAccordionItemData,
  type VisAccordionValue,
} from '../../../index'

const items: VisAccordionItemData[] = [
  {
    key: 'commit',
    title: '提交信息规范检查',
    content: '要求提交标题关联有效工作项编号，便于自动生成版本变更清单。',
  },
  {
    key: 'scan',
    title: '静态代码与依赖安全扫描',
    content: '合并请求触发增量扫描，发现高危漏洞时在评审页行内标注并阻止合入。',
  },
  {
    key: 'deploy',
    title: '预发环境冒烟验证',
    content: '部署完成后自动执行关键路径回归用例，结果回写至发布单检查摘要。',
  },
]

const borderlessKey = ref<VisAccordionValue>('commit')
const noIconKey = ref<VisAccordionValue>('scan')
</script>

<template>
  <div class="accordion-variants">
    <div class="accordion-variants__col">
      <p class="accordion-variants__label">无边框模式 · <code>borderless</code></p>
      <VisAccordion v-model="borderlessKey" :items="items" borderless />
    </div>

    <div class="accordion-variants__col">
      <p class="accordion-variants__label">隐藏左侧图标 · <code>:icon="false"</code></p>
      <VisAccordion v-model="noIconKey" :items="items" :icon="false" />
    </div>
  </div>
</template>

<style scoped>
.accordion-variants {
  inline-size: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-24);
  align-items: start;
}

.accordion-variants__col {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.accordion-variants__label {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.accordion-variants__label code {
  border-radius: var(--radius-sm);
  padding: 1px 5px;
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
  font-family: var(--font-family-mono);
  font-size: 12px;
}

@media (max-width: 720px) {
  .accordion-variants {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
