<script setup lang="ts">
import { computed } from 'vue'

import { Atom02Icon } from '../icons/generated/icons/Atom02Icon'
import type { VisLoadingTextProps } from './loading.types'

const props = withDefaults(defineProps<VisLoadingTextProps>(), {
  label: '正在思考...',
  decorative: false,
})

const ariaHidden = computed(() => (props.decorative ? 'true' : undefined))
const role = computed(() => (props.decorative ? undefined : 'status'))
</script>

<template>
  <span
    class="vis-loading-text"
    :aria-hidden="ariaHidden"
    :aria-live="decorative ? undefined : 'polite'"
    :role="role"
  >
    <Atom02Icon class="vis-loading-text__icon" :size="16" decorative />
    <span class="vis-loading-text__label">
      <slot>{{ label }}</slot>
    </span>
    <span class="vis-loading-text__shine" aria-hidden="true" />
  </span>
</template>

<style scoped>
.vis-loading-text {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  max-inline-size: 100%;
  overflow: hidden;
  color: var(--color-text-secondary);
  font-family: var(--font-family-sans);
  font-size: var(--font-text-md-size);
  font-weight: 400;
  line-height: var(--font-text-md-line-height);
  letter-spacing: 0;
  vertical-align: middle;
  white-space: nowrap;
}

.vis-loading-text__icon {
  inline-size: var(--space-16);
  block-size: var(--space-16);
  color: var(--color-fg-secondary);
  flex: 0 0 auto;
}

.vis-loading-text__label {
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vis-loading-text__shine {
  position: absolute;
  inset-block-start: -30px;
  inset-inline-start: -66px;
  inline-size: var(--space-40);
  block-size: 80px;
  background: linear-gradient(
    90deg,
    var(--primitive-alpha-white-0) 0%,
    var(--primitive-alpha-white-60) 50%,
    var(--primitive-alpha-white-0) 100%
  );
  pointer-events: none;
  transform: translate3d(0, 0, 0) rotate(-30deg);
  animation: vis-loading-text-shine 1.6s var(--ease-in-out) infinite;
  will-change: transform;
}

@keyframes vis-loading-text-shine {
  to {
    transform: translate3d(160px, 0, 0) rotate(-30deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .vis-loading-text__shine {
    display: none;
  }
}
</style>
