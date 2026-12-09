<script setup lang="ts">
import Icon from '../icons/Icon.vue'
import { ChevronDownIcon } from '../icons/generated/icons/ChevronDownIcon'
import { ChevronUpIcon } from '../icons/generated/icons/ChevronUpIcon'
import type { VisProjectCellProps } from './menu.types'
import VisProjectLogo from './VisProjectLogo.vue'

defineOptions({ name: 'VisProjectCell' })

withDefaults(defineProps<VisProjectCellProps>(), {
  project: () => ({ key: 'project', label: '飞机照明系统', logoVariant: 'logo_003' }),
  collapsed: false,
  active: false,
})

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <button
    class="vis-project-cell"
    :class="{ 'is-collapsed': collapsed, 'is-active': active }"
    type="button"
    :aria-expanded="active"
    aria-haspopup="menu"
    :title="collapsed ? project.label : undefined"
    @click="emit('toggle')"
  >
    <span class="vis-project-cell__logo" aria-hidden="true">
      <slot name="logo" :project="project">
        <VisProjectLogo v-if="project.logoVariant" :variant="project.logoVariant" :size="24" />
        <Icon v-else :name="project.iconName ?? 'layers-three-01'" :size="24" decorative />
      </slot>
    </span>
    <span v-if="!collapsed" class="vis-project-cell__label">{{ project.label }}</span>
    <component
      :is="active ? ChevronUpIcon : ChevronDownIcon"
      v-if="!collapsed"
      class="vis-project-cell__chevron"
      :size="16"
      decorative
    />
  </button>
</template>

<style scoped>
.vis-project-cell {
  position: relative;
  box-sizing: border-box;
  inline-size: 216px;
  block-size: var(--space-56);
  border: 0;
  padding: var(--space-8) var(--space-24) var(--space-8) var(--space-20);
  display: flex;
  align-items: center;
  gap: var(--space-8);
  color: var(--color-text-primary);
  background: transparent;
  box-shadow: inset -1px 0 0 var(--color-border-default);
  font-family: var(--font-family-heading);
  text-align: start;
  cursor: pointer;
  outline: 0;
}

.vis-project-cell::after {
  position: absolute;
  inset-inline-start: 50%;
  inset-block-end: 0;
  inline-size: 172px;
  block-size: 1px;
  border-radius: 1px;
  content: '';
  background: var(--color-border-default);
  transform: translateX(-50%);
}

.vis-project-cell:is(:focus-visible, .is-active) {
  background: var(--color-bg-tertiary);
}

.vis-project-cell:is(:focus-visible, .is-active)::after {
  display: none;
}

@media (hover: hover) and (pointer: fine) {
  .vis-project-cell:hover {
    background: var(--color-bg-tertiary);
  }

  .vis-project-cell:hover::after {
    display: none;
  }
}

.vis-project-cell.is-collapsed {
  inline-size: var(--space-64);
  justify-content: center;
  padding: var(--space-8);
}

.vis-project-cell.is-collapsed::after {
  inline-size: var(--space-24);
}

.vis-project-cell:focus-visible {
  outline: none;
  box-shadow: inset -1px 0 0 var(--color-border-default);
}

.vis-project-cell__logo {
  inline-size: var(--space-24);
  block-size: var(--space-24);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-fg-brand-primary);
  flex: 0 0 auto;
}

.vis-project-cell__label {
  min-inline-size: 0;
  flex: 1 1 0;
  overflow: hidden;
  font-size: var(--font-heading-h6-size);
  font-weight: 500;
  line-height: var(--font-heading-h6-line-height);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vis-project-cell__chevron {
  color: var(--color-fg-tertiary);
  flex: 0 0 auto;
}
</style>
