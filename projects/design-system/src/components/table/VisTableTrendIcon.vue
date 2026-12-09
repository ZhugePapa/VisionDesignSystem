<script setup lang="ts">
import { TrendDown01Icon } from '../icons/generated/icons/TrendDown01Icon'
import { TrendUp01Icon } from '../icons/generated/icons/TrendUp01Icon'
import type { VisTableTrendIconProps } from './table.types'

withDefaults(defineProps<VisTableTrendIconProps>(), {
  trend: 'up',
})
</script>

<template>
  <component
    :is="trend === 'up' ? TrendUp01Icon : TrendDown01Icon"
    class="vis-table-trend-icon"
    :class="`trend-${trend}`"
    :size="16"
    decorative
  />
</template>

<style scoped>
.vis-table-trend-icon.trend-up {
  color: var(--color-fg-success-primary);
}

.vis-table-trend-icon.trend-down {
  color: var(--color-fg-danger-primary);
}
</style>
