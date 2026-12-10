<script setup lang="ts">
import { computed } from 'vue'

import { AlertTriangleIcon } from '../../components/icons/generated/icons/AlertTriangleIcon'
import { InfoCircleIcon } from '../../components/icons/generated/icons/InfoCircleIcon'
import { ZapFastIcon } from '../../components/icons/generated/icons/ZapFastIcon'

defineOptions({
  name: 'DocCallout',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    tone?: 'info' | 'tip' | 'warning'
    title?: string
    streamStatus?: string
  }>(),
  {
    tone: 'info',
    title: undefined,
    streamStatus: undefined,
  },
)

const normalizedTone = computed<'info' | 'tip' | 'warning'>(() => {
  if (props.tone === 'warning' || props.tone === 'tip') return props.tone
  return 'info'
})
</script>

<template>
  <aside class="doc-callout" :class="`tone-${normalizedTone}`">
    <span class="doc-callout__icon" aria-hidden="true">
      <AlertTriangleIcon v-if="normalizedTone === 'warning'" :size="16" decorative />
      <ZapFastIcon v-else-if="normalizedTone === 'tip'" :size="16" decorative />
      <InfoCircleIcon v-else :size="16" decorative />
    </span>

    <div class="doc-callout__body">
      <strong v-if="title" class="doc-callout__title">{{ title }}</strong>
      <div class="doc-callout__content">
        <slot />
      </div>
    </div>
  </aside>
</template>

<style scoped>
.doc-callout {
  --callout-accent: var(--color-fg-brand-primary);

  box-sizing: border-box;
  margin: 0;
  inline-size: 100%;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  padding: var(--space-12) var(--space-16);
  display: flex;
  align-items: flex-start;
  gap: var(--space-12);
  background: color-mix(in oklab, var(--color-bg-secondary) 55%, var(--color-bg-surface));
  color: var(--color-text-secondary);
}

.doc-callout.tone-tip {
  --callout-accent: var(--color-fg-success-primary);
}

.doc-callout.tone-warning {
  --callout-accent: var(--color-fg-warning-primary);
  border-color: color-mix(in oklab, var(--color-fg-warning-primary) 26%, var(--color-border-default));
  background: color-mix(in oklab, var(--color-fg-warning-primary) 6%, var(--color-bg-surface));
}

.doc-callout__icon {
  margin-block-start: 3px;
  display: inline-flex;
  flex: 0 0 auto;
  color: var(--callout-accent);
}

.doc-callout__body {
  min-inline-size: 0;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.doc-callout__title {
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-text-md-line-height);
}

.doc-callout__content {
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.doc-callout__content :deep(p) {
  margin: 0;
  max-inline-size: none;
  font-size: inherit;
  line-height: inherit;
}

.doc-callout__content :deep(p + p) {
  margin-block-start: var(--space-8);
}
</style>
