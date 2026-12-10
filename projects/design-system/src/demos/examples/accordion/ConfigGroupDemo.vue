<script setup lang="ts">
import { ref } from 'vue'

import { VisAccordion, VisAccordionItem, VisToggle, type VisAccordionValue } from '../../../index'

const open = ref<VisAccordionValue>('basic')
const autoScale = ref(true)
const canary = ref(false)
const notify = ref(true)
</script>

<template>
  <section class="panel" aria-label="服务配置">
    <header class="panel__head">
      <h4 class="panel__title">order-service · 服务配置</h4>
      <span class="panel__hint">无边框 + 互斥展开，嵌入已有容器</span>
    </header>

    <VisAccordion v-model="open" borderless>
      <VisAccordionItem item-key="basic" title="基础信息">
        <dl class="panel__dl">
          <div><dt>运行环境</dt><dd>生产 · 华东-上海</dd></div>
          <div><dt>负责人</dt><dd>平台研发组</dd></div>
        </dl>
      </VisAccordionItem>

      <VisAccordionItem item-key="release" title="发布策略">
        <div class="panel__row"><span>灰度发布</span><VisToggle v-model="canary" size="sm" aria-label="灰度发布" /></div>
        <div class="panel__row"><span>自动扩缩容</span><VisToggle v-model="autoScale" size="sm" aria-label="自动扩缩容" /></div>
      </VisAccordionItem>

      <VisAccordionItem item-key="alert" title="告警通知">
        <div class="panel__row"><span>发布失败时通知负责人</span><VisToggle v-model="notify" size="sm" aria-label="发布失败时通知负责人" /></div>
      </VisAccordionItem>
    </VisAccordion>
  </section>
</template>

<style scoped>
.panel {
  inline-size: 100%;
  max-inline-size: 560px;
  margin-inline: auto;
  box-sizing: border-box;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md, 8px);
  padding: var(--space-16) var(--space-20, 20px);
  background: var(--color-bg-surface);
}

.panel__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-12);
  padding-block-end: var(--space-8);
  border-block-end: 1px solid var(--color-border-default);
}

.panel__title {
  margin: 0;
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 600;
}

.panel__hint {
  color: var(--color-text-tertiary);
  font-size: var(--font-text-sm-size);
}

.panel__dl {
  margin: 0;
  inline-size: 100%;
  display: grid;
  gap: var(--space-8);
}

.panel__dl div {
  display: flex;
  gap: var(--space-16);
}

.panel__dl dt {
  min-inline-size: var(--space-64);
  color: var(--color-text-tertiary);
}

.panel__dl dd {
  margin: 0;
}

.panel__row {
  inline-size: 100%;
  min-block-size: var(--space-32);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}
</style>
