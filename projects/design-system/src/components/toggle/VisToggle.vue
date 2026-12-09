<script setup lang="ts">
import { computed } from 'vue'

import { CheckIcon } from '../icons/generated/icons/CheckIcon'
import { XCloseIcon } from '../icons/generated/icons/XCloseIcon'
import VisLoading from '../loading/VisLoading.vue'
import type { VisToggleChangePayload, VisToggleProps } from './toggle.types'

const props = withDefaults(defineProps<VisToggleProps>(), {
  modelValue: false,
  size: 'md',
  disabled: false,
  loading: false,
  state: 'default',
  icon: false,
  text: false,
  id: undefined,
  name: undefined,
  value: undefined,
  ariaLabel: undefined,
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
  (event: 'change', payload: VisToggleChangePayload): void
}>()

const isChecked = computed(() => props.modelValue)
const isLoading = computed(() => Boolean(props.loading) || props.state === 'loading')
const isHoverPreview = computed(() => !props.disabled && props.state === 'hover')
const isFocusPreview = computed(() => !props.disabled && props.state === 'focus')
const isDisabled = computed(() => props.disabled)
const isInteractive = computed(() => !isDisabled.value && !isLoading.value)
const hasAffix = computed(() => props.text || props.icon)
const computedAriaLabel = computed(() => props.ariaLabel ?? 'toggle')

const rootClasses = computed(() => [
  `size-${props.size}`,
  {
    'is-checked': isChecked.value,
    'is-unchecked': !isChecked.value,
    'is-disabled': isDisabled.value,
    'is-loading': isLoading.value,
    'is-hover': isHoverPreview.value,
    'is-focus': isFocusPreview.value,
    'has-affix': hasAffix.value,
    'has-icon': props.icon && !props.text,
    'has-text': props.text,
  },
])

const loadingColor = computed(() => (isChecked.value ? 'brand' : 'grey'))

function handleChange(event: Event): void {
  const target = event.target as HTMLInputElement
  if (!isInteractive.value) {
    target.checked = isChecked.value
    return
  }

  const nextChecked = target.checked
  emit('update:modelValue', nextChecked)
  emit('change', {
    checked: nextChecked,
    value: props.value,
  })
}
</script>

<template>
  <label
    class="vis-toggle"
    :class="rootClasses"
    :data-state="isChecked ? 'checked' : 'unchecked'"
    :data-disabled="isDisabled ? '' : undefined"
    :data-loading="isLoading ? '' : undefined"
  >
    <input
      :id="id"
      class="vis-toggle__input"
      type="checkbox"
      switch
      role="switch"
      :name="name"
      :value="value"
      :checked="isChecked"
      :disabled="isDisabled"
      :aria-disabled="isDisabled || isLoading ? 'true' : undefined"
      :aria-busy="isLoading ? 'true' : undefined"
      :aria-label="computedAriaLabel"
      @change="handleChange"
    />

    <span v-if="isChecked && text" class="vis-toggle__text">ON</span>
    <span v-else-if="isChecked && icon" class="vis-toggle__track-icon" aria-hidden="true">
      <CheckIcon :size="size === 'sm' ? 12 : 16" decorative />
    </span>

    <span class="vis-toggle__thumb" aria-hidden="true">
      <VisLoading v-if="isLoading" class="vis-toggle__loading" :color="loadingColor" size="xs" decorative />
    </span>

    <span v-if="!isChecked && text" class="vis-toggle__text">OFF</span>
    <span v-else-if="!isChecked && icon" class="vis-toggle__track-icon" aria-hidden="true">
      <XCloseIcon :size="size === 'sm' ? 12 : 16" decorative />
    </span>
  </label>
</template>

<style scoped>
.vis-toggle {
  --vis-toggle-width: 40px;
  --vis-toggle-height: 20px;
  --vis-toggle-thumb-width: 20px;
  --vis-toggle-thumb-height: 16px;

  box-sizing: border-box;
  inline-size: var(--vis-toggle-width);
  block-size: var(--vis-toggle-height);
  border-radius: var(--radius-full);
  padding: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  overflow: hidden;
  position: relative;
  color: var(--color-control-glyph, var(--color-text-white));
  background: var(--color-control-track, var(--color-fg-disabled));
  font-family: var(--font-family-sans);
  font-size: var(--font-text-sm-size);
  font-weight: 400;
  line-height: var(--font-text-sm-line-height);
  letter-spacing: 0;
  vertical-align: middle;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

.vis-toggle.has-icon {
  --vis-toggle-width: 44px;
}

.vis-toggle.has-text {
  --vis-toggle-width: 54px;
}

.vis-toggle.size-sm {
  --vis-toggle-width: 30px;
  --vis-toggle-height: 16px;
  --vis-toggle-thumb-width: 14px;
  --vis-toggle-thumb-height: 12px;
}

.vis-toggle.size-sm.has-icon {
  --vis-toggle-width: 36px;
}

.vis-toggle.size-sm.has-text {
  --vis-toggle-width: 46px;
}

.vis-toggle.has-affix {
  gap: 2px;
}

.vis-toggle.has-affix.is-checked {
  padding-inline: 2px 24px;
}

.vis-toggle.has-affix.is-unchecked {
  padding-inline: 24px 2px;
}

.vis-toggle.is-checked {
  background: var(--color-control-on, var(--color-fg-brand-primary));
}

@media (hover: hover) and (pointer: fine) {
  .vis-toggle:not(.is-disabled):not(.is-loading):hover {
    background: var(--color-control-track-hover, var(--color-fg-disabled));
  }

  .vis-toggle.is-checked:not(.is-disabled):not(.is-loading):hover {
    background:
      linear-gradient(var(--color-component-hover), var(--color-component-hover)),
      var(--color-control-on, var(--color-fg-brand-primary));
  }
}

.vis-toggle:not(.is-disabled):not(.is-loading).is-hover {
  background: var(--color-control-track-hover, var(--color-fg-disabled));
}

.vis-toggle.is-checked:not(.is-disabled):not(.is-loading).is-hover {
  background:
    linear-gradient(var(--color-component-hover), var(--color-component-hover)),
    var(--color-control-on, var(--color-fg-brand-primary));
}

.vis-toggle:is(.is-focus, :has(.vis-toggle__input:focus-visible)) {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: var(--focus-outline-offset);
}

.vis-toggle.is-disabled {
  cursor: not-allowed;
}

.vis-toggle.is-loading {
  cursor: progress;
}

.vis-toggle.is-disabled.is-checked {
  background: var(--color-fg-brand-disabled);
}

.vis-toggle__input {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  margin: -1px;
  border: 0;
  padding: 0;
  overflow: hidden;
  opacity: 0;
  outline: none;
  pointer-events: none;
}

.vis-toggle__input:focus-visible {
  outline: none;
}

.vis-toggle__thumb {
  inline-size: var(--vis-toggle-thumb-width);
  block-size: var(--vis-toggle-thumb-height);
  border-radius: var(--radius-full);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  background: var(--color-control-thumb, var(--color-fg-white));
  position: absolute;
  inset-block-start: 2px;
  inset-inline-start: 2px;
  z-index: 1;
  transition: transform var(--duration-spring) var(--ease-spring);
  will-change: transform;
}

.vis-toggle.is-checked .vis-toggle__thumb {
  transform: translateX(calc(var(--vis-toggle-width) - var(--vis-toggle-thumb-width) - 4px));
}

.vis-toggle__text {
  position: relative;
  z-index: 0;
  flex: 1 1 auto;
  padding-inline: 2px;
  color: currentColor;
  font-size: var(--font-text-sm-size);
  font-weight: 400;
  line-height: var(--font-text-sm-line-height);
  text-align: center;
  white-space: nowrap;
}

.vis-toggle__track-icon {
  box-sizing: border-box;
  inline-size: 17px;
  block-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: currentColor;
  position: relative;
  z-index: 0;
}

.vis-toggle.is-checked .vis-toggle__track-icon {
  justify-content: flex-start;
  padding-inline-start: 3px;
}

.vis-toggle.is-unchecked .vis-toggle__track-icon {
  justify-content: flex-end;
  padding-inline-end: 3px;
}

.vis-toggle__loading {
  inline-size: 14px;
  block-size: 14px;
}

.vis-toggle__loading :deep(.vis-loading__indicator) {
  inline-size: 14px;
  block-size: 14px;
}

.vis-toggle__loading :deep(.vis-loading__graphic) {
  inline-size: 12.25px;
  block-size: 12.25px;
}

@media (prefers-reduced-motion: reduce) {
  .vis-toggle,
  .vis-toggle__thumb {
    transition: none;
  }
}
</style>
