<script setup lang="ts">
import { VisAccordion, type VisAccordionItemData } from '../../../index'

const items: VisAccordionItemData[] = [
  { key: 'a', title: '代码评审规则', content: '主干分支需至少 2 名评审人批准。' },
  { key: 'b', title: '流水线门禁', content: '阻断级规则未通过时禁止合入。' },
]

const cells = [
  { label: 'md · 带边框', size: 'md', borderless: false },
  { label: 'md · 无边框', size: 'md', borderless: true },
  { label: 'lg · 带边框', size: 'lg', borderless: false },
  { label: 'lg · 无边框', size: 'lg', borderless: true },
] as const
</script>

<template>
  <div class="matrix">
    <section v-for="cell in cells" :key="cell.label" class="matrix__cell">
      <p class="matrix__label">{{ cell.label }}</p>
      <VisAccordion :items="items" :size="cell.size" :borderless="cell.borderless" default-value="a" />
    </section>
  </div>
</template>

<style scoped>
.matrix {
  inline-size: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-32) var(--space-24);
}

.matrix__cell {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.matrix__label {
  margin: 0;
  color: var(--color-text-secondary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  line-height: var(--font-code-sm-line-height);
}
</style>
