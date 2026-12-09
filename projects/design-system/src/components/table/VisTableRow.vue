<script setup lang="ts">
import type { VisTableRowProps } from './table.types'

withDefaults(defineProps<VisTableRowProps>(), {
  appearance: 'horizontal',
  state: 'default',
})
</script>

<template>
  <div
    class="vis-table-row"
    :class="[`appearance-${appearance}`, `state-${state}`]"
    role="row"
  >
    <slot />
  </div>
</template>

<style scoped>
.vis-table-row {
  box-sizing: border-box;
  inline-size: 100%;
  block-size: var(--space-48);
  min-inline-size: 0;
  display: flex;
  align-items: center;
  color: var(--color-text-secondary);
  background: var(--color-bg-canvas);
}

.vis-table-row.state-hover {
  background: var(--color-bg-secondary);
}

.vis-table-row.state-active {
  background: var(--color-fg-brand-subtle);
}

@media (hover: hover) and (pointer: fine) {
  .vis-table-row:hover {
    background: var(--color-bg-secondary);
  }

  .vis-table-row.state-active:hover {
    background: var(--color-fg-brand-subtle);
  }
}

.vis-table-row > :deep(*) {
  background: inherit;
}
</style>
