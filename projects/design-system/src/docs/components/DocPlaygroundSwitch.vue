<script setup lang="ts">
import { CheckIcon } from '../../components/icons/generated/icons/CheckIcon'

/**
 * 演示控制栏中的「开关型」变体属性。
 * 外观与 VisSegmented 保持同一语言（灰底胶囊 + 白色浮起选中块），
 * 相当于只有一个选项、可独立开合的分段控件；开启时带勾选图标，以区别于单选项。
 */
defineOptions({
  name: 'DocPlaygroundSwitch',
})

const props = defineProps<{
  modelValue: boolean
  label: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
}>()

function toggle(): void {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <span class="doc-playground-switch">
    <button
      type="button"
      role="switch"
      class="doc-playground-switch__btn"
      :class="{ 'is-on': modelValue }"
      :aria-checked="modelValue ? 'true' : 'false'"
      :disabled="disabled"
      @click="toggle"
    >
      <CheckIcon v-if="modelValue" :size="14" decorative />
      <span>{{ label }}</span>
    </button>
  </span>
</template>

<style scoped>
.doc-playground-switch {
  box-sizing: border-box;
  block-size: var(--space-32);
  border-radius: var(--radius-md);
  padding: 2px;
  display: inline-flex;
  background: var(--color-bg-secondary);
}

.doc-playground-switch__btn {
  box-sizing: border-box;
  block-size: 100%;
  border: 0;
  border-radius: var(--radius-sm);
  padding: 0 var(--space-12);
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  font-size: var(--font-text-md-size);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

.doc-playground-switch__btn.is-on {
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  box-shadow: var(--shadow-default-sm);
}

@media (hover: hover) and (pointer: fine) {
  .doc-playground-switch__btn:not(.is-on):hover:not(:disabled) {
    color: var(--color-text-primary);
  }
}

.doc-playground-switch__btn:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: 1px;
}

.doc-playground-switch__btn:disabled {
  color: var(--color-text-disabled);
  cursor: not-allowed;
}
</style>
