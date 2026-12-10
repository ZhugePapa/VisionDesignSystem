<script setup lang="ts">
import { computed, ref } from 'vue'

import { VisAccordion, VisAccordionItem, VisBadge, VisToggle, type VisAccordionValue } from '../../../index'

interface Check {
  id: string
  label: string
  passed: boolean
}

interface Group {
  key: string
  title: string
  checks: Check[]
}

const groups = ref<Group[]>([
  {
    key: 'code',
    title: '代码质量',
    checks: [
      { id: 'review', label: '评审人批准（至少 2 人）', passed: true },
      { id: 'lint', label: '静态检查无阻断项', passed: true },
      { id: 'coverage', label: '单元测试覆盖率 ≥ 80%', passed: true },
    ],
  },
  {
    key: 'security',
    title: '安全合规',
    checks: [
      { id: 'vuln', label: '无高危依赖漏洞', passed: true },
      { id: 'secret', label: '未检测到明文密钥', passed: false },
      { id: 'license', label: '开源许可证合规', passed: false },
    ],
  },
])

const open = ref<VisAccordionValue>(['security'])

const stats = computed(() =>
  groups.value.map((group) => {
    const passed = group.checks.filter((check) => check.passed).length
    return { key: group.key, passed, total: group.checks.length, done: passed === group.checks.length }
  }),
)

const allDone = computed(() => stats.value.every((item) => item.done))

function statOf(key: string) {
  return stats.value.find((item) => item.key === key)!
}
</script>

<template>
  <div class="checklist">
    <p class="checklist__hint">未通过的分组默认展开；全部通过后才开放最后的发布审批（演示：切换下方检查项）。</p>

    <VisAccordion v-model="open" multiple>
      <VisAccordionItem v-for="group in groups" :key="group.key" :item-key="group.key">
        <template #title>
          <span class="checklist__title">
            <span>{{ group.title }}</span>
            <VisBadge
              :color="statOf(group.key).done ? 'green' : 'orange'"
              size="sm"
              :label="`${statOf(group.key).passed}/${statOf(group.key).total} 通过`"
            />
          </span>
        </template>
        <ul class="checklist__list">
          <li v-for="check in group.checks" :key="check.id" class="checklist__row">
            <span :class="{ 'is-failed': !check.passed }">{{ check.label }}</span>
            <VisToggle v-model="check.passed" size="sm" :aria-label="`${check.label}：${check.passed ? '已通过' : '未通过'}`" />
          </li>
        </ul>
      </VisAccordionItem>

      <VisAccordionItem item-key="approval" title="发布审批" :disabled="!allDone">
        <template #title>
          <span class="checklist__title">
            <span>发布审批</span>
            <VisBadge v-if="!allDone" color="grey" size="sm" label="需先通过全部检查" />
          </span>
        </template>
        需由发布负责人与质量负责人双重会签后方可发布。
      </VisAccordionItem>
    </VisAccordion>
  </div>
</template>

<style scoped>
.checklist {
  inline-size: 100%;
  max-inline-size: 680px;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.checklist__hint {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.checklist__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}

.checklist__list {
  inline-size: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.checklist__row {
  min-block-size: var(--space-40);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
  border-block-end: 1px solid var(--color-border-default);
}

.checklist__row:last-child {
  border-block-end: 0;
}

.checklist__row .is-failed {
  color: var(--color-text-danger-primary);
}
</style>
