<script setup lang="ts">
import { computed, ref } from 'vue'

import {
  VisAccordion,
  VisButton,
  type VisAccordionItemData,
  type VisAccordionValue,
} from '../../../index'

const exclusiveItems: VisAccordionItemData[] = [
  { key: 'env', title: '环境变量', content: '按环境（开发 / 预发 / 生产）分别维护，敏感值以密文保存。' },
  { key: 'resource', title: '资源配额', content: 'CPU 与内存的请求值、上限值，超出上限的容器会被终止并重启。' },
  { key: 'probe', title: '健康检查', content: '就绪探针失败时流量会自动摘除，存活探针失败时触发重启。' },
]

const multipleItems: VisAccordionItemData[] = [
  { key: 'build', title: '构建', content: '拉取代码、安装依赖并生成制品，耗时 2 分 14 秒。' },
  { key: 'test', title: '测试', content: '单元测试 1,284 项全部通过，覆盖率 86.4%。' },
  { key: 'scan', title: '安全扫描', content: '发现 0 个高危漏洞、2 个中危漏洞。' },
  { key: 'deploy', title: '部署', content: '灰度发布 10% 流量，观察 5 分钟后自动放量。' },
]

const exclusive = ref<VisAccordionValue>('env')
const multiple = ref<VisAccordionValue>(['build', 'test'])

const multipleKeys = computed(() => (Array.isArray(multiple.value) ? multiple.value : []))
const exclusiveText = computed(() =>
  exclusive.value == null ? '全部收起' : `展开：${String(exclusive.value)}`,
)

function expandAll(): void {
  multiple.value = multipleItems.map((item) => item.key)
}

function collapseAll(): void {
  multiple.value = []
}
</script>

<template>
  <div class="modes">
    <section class="modes__col">
      <header class="modes__head">
        <div>
          <h4 class="modes__title">单选互斥（默认）</h4>
          <p class="modes__hint">同一时间只展开一项；再次点击已展开项可全部收起。</p>
        </div>
        <span class="modes__status">{{ exclusiveText }}</span>
      </header>
      <VisAccordion v-model="exclusive" :items="exclusiveItems" />
    </section>

    <section class="modes__col">
      <header class="modes__head">
        <div>
          <h4 class="modes__title">多选并存 <code>multiple</code></h4>
          <p class="modes__hint">各项独立展开，适合需要对照多个阶段的场景。</p>
        </div>
        <span class="modes__status">已展开 {{ multipleKeys.length }} / {{ multipleItems.length }}</span>
      </header>
      <div class="modes__actions">
        <VisButton variant="secondary" size="sm" :disabled="multipleKeys.length === multipleItems.length" @click="expandAll">全部展开</VisButton>
        <VisButton variant="secondary" size="sm" :disabled="multipleKeys.length === 0" @click="collapseAll">全部收起</VisButton>
      </div>
      <VisAccordion v-model="multiple" :items="multipleItems" multiple />
    </section>
  </div>
</template>

<style scoped>
.modes {
  inline-size: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-32);
  align-items: start;
}

.modes__col {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.modes__head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-12);
}

.modes__title {
  margin: 0;
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 500;
}

.modes__title code,
.modes__hint code {
  border-radius: var(--radius-sm);
  padding: 1px 5px;
  background: var(--color-bg-secondary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
}

.modes__hint {
  margin: var(--space-4) 0 0;
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.modes__status {
  flex: 0 0 auto;
  color: var(--color-text-tertiary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  line-height: var(--font-code-sm-line-height);
  white-space: nowrap;
}

.modes__actions {
  display: flex;
  gap: var(--space-8);
}
</style>
