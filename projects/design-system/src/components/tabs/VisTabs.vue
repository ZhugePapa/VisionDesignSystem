<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'

import VisBadge from '../badge/VisBadge.vue'
import VisButton from '../button/VisButton.vue'
import Icon from '../icons/Icon.vue'
import type { VisTabsItem, VisTabsProps, VisTabsValue } from './tabs.types'

const props = withDefaults(defineProps<VisTabsProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  items: () => [
    { value: 'tab-1', label: '标签' },
    { value: 'tab-2', label: '标签' },
    { value: 'tab-3', label: '标签' },
  ],
  align: 'horizontal',
  actions: false,
  ariaLabel: '标签页',
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: VisTabsValue): void
  (event: 'change', value: VisTabsValue, item: VisTabsItem): void
  (event: 'action', value: MouseEvent): void
}>()

const tabsRef = ref<HTMLElement>()
const internalValue = ref<VisTabsValue | undefined>(props.defaultValue)
const enabledItems = computed(() => props.items.filter((item) => !item.disabled))
const selectedValue = computed(() => {
  if (props.modelValue !== undefined) return props.modelValue
  if (internalValue.value !== undefined) return internalValue.value
  return enabledItems.value[0]?.value ?? props.items[0]?.value
})
const itemsSignature = computed(() => props.items.map((item) => String(item.value)).join('\0'))

const barReady = ref(false)
const barAnimated = ref(false)
const barOffset = ref(0)

const barStyle = computed<CSSProperties>(() => {
  if (!barReady.value) return {}
  if (props.align === 'right') {
    return {
      transform: `translate3d(0, calc(${barOffset.value}px - 50%), 0)`,
    }
  }
  return {
    transform: `translate3d(calc(${barOffset.value}px - 50%), 0, 0)`,
  }
})

let resizeObserver: ResizeObserver | null = null
let lastContainerWidth = -1
let lastContainerHeight = -1

function measureBarOffset(): number | null {
  const container = tabsRef.value
  if (!container) return null

  const activeIndex = props.items.findIndex((item) => item.value === selectedValue.value)
  if (activeIndex < 0) return null

  const activeEl = container.querySelector<HTMLElement>(`[data-vis-tabs-index="${activeIndex}"]`)
  if (!activeEl) return null

  return props.align === 'right'
    ? activeEl.offsetTop + activeEl.offsetHeight / 2
    : activeEl.offsetLeft + activeEl.offsetWidth / 2
}

function updateBar(animated: boolean): void {
  const nextOffset = measureBarOffset()
  if (nextOffset === null) {
    barReady.value = false
    barAnimated.value = false
    return
  }

  barAnimated.value = animated && barReady.value
  barOffset.value = nextOffset
  barReady.value = true
}

function observeTabs(): void {
  if (typeof ResizeObserver === 'undefined' || !tabsRef.value) return
  resizeObserver?.disconnect()
  lastContainerWidth = tabsRef.value.clientWidth
  lastContainerHeight = tabsRef.value.clientHeight
  resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (!entry) return
    const nextWidth = Math.round(entry.contentRect.width)
    const nextHeight = Math.round(entry.contentRect.height)
    if (nextWidth === lastContainerWidth && nextHeight === lastContainerHeight) return
    lastContainerWidth = nextWidth
    lastContainerHeight = nextHeight
    updateBar(false)
  })
  resizeObserver.observe(tabsRef.value)
}

onMounted(async () => {
  await nextTick()
  updateBar(false)
  observeTabs()
  if (typeof document !== 'undefined' && 'fonts' in document) {
    void document.fonts.ready.then(() => {
      const nextOffset = measureBarOffset()
      if (nextOffset !== null && Math.abs(nextOffset - barOffset.value) > 0.5) {
        barOffset.value = nextOffset
        barReady.value = true
      }
    })
  }
})

watch(
  [selectedValue, () => props.align, itemsSignature],
  async ([nextVal, nextAlign, nextSig], [prevVal, prevAlign, prevSig]) => {
    const structureChanged = nextAlign !== prevAlign || nextSig !== prevSig
    const shouldAnimate = barReady.value && !structureChanged && nextVal !== prevVal
    await nextTick()
    updateBar(shouldAnimate)
  },
)

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

function isSelected(item: VisTabsItem): boolean {
  return item.value === selectedValue.value
}

function selectItem(item: VisTabsItem): void {
  if (item.disabled) return

  if (isSelected(item)) {
    emit('change', item.value, item)
    return
  }

  if (props.modelValue === undefined) {
    internalValue.value = item.value
  }

  emit('update:modelValue', item.value)
  emit('change', item.value, item)
}

function focusItem(index: number): void {
  tabsRef.value?.querySelector<HTMLButtonElement>(`[data-vis-tabs-index="${index}"]`)?.focus()
}

function handleKeydown(event: KeyboardEvent, index: number): void {
  const horizontalKeys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
  const verticalKeys = ['ArrowUp', 'ArrowDown', 'Home', 'End']
  const allowedKeys = props.align === 'right' ? verticalKeys : horizontalKeys
  if (!allowedKeys.includes(event.key)) return

  event.preventDefault()

  const enabledIndexes = props.items
    .map((item, itemIndex) => (item.disabled ? -1 : itemIndex))
    .filter((itemIndex) => itemIndex >= 0)
  if (!enabledIndexes.length) return

  const currentEnabledIndex = enabledIndexes.indexOf(index)
  const fallbackIndex = enabledIndexes.findIndex((itemIndex) => props.items[itemIndex]?.value === selectedValue.value)
  const currentIndex = currentEnabledIndex >= 0 ? currentEnabledIndex : Math.max(fallbackIndex, 0)
  const lastIndex = enabledIndexes.length - 1
  let nextEnabledIndex = currentIndex

  if (event.key === 'Home') nextEnabledIndex = 0
  if (event.key === 'End') nextEnabledIndex = lastIndex
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextEnabledIndex = currentIndex <= 0 ? lastIndex : currentIndex - 1
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextEnabledIndex = currentIndex >= lastIndex ? 0 : currentIndex + 1

  const nextIndex = enabledIndexes[nextEnabledIndex]
  const nextItem = props.items[nextIndex]
  if (!nextItem) return

  selectItem(nextItem)
  focusItem(nextIndex)
}

function handleAction(event: MouseEvent): void {
  emit('action', event)
}
</script>

<template>
  <div
    ref="tabsRef"
    class="vis-tabs"
    :class="[`align-${align}`, { 'has-actions': actions }]"
    role="tablist"
    :aria-label="ariaLabel"
    :aria-orientation="align === 'right' ? 'vertical' : 'horizontal'"
  >
    <button
      v-for="(item, index) in items"
      :key="item.value"
      class="vis-tabs__item"
      :class="{ 'is-active': isSelected(item), 'has-icon': Boolean(item.iconName), 'has-count': item.count !== undefined }"
      type="button"
      role="tab"
      :aria-selected="isSelected(item)"
      :aria-label="item.ariaLabel ?? item.label"
      :disabled="item.disabled"
      :tabindex="isSelected(item) ? 0 : -1"
      :data-vis-tabs-index="index"
      @click="selectItem(item)"
      @keydown="handleKeydown($event, index)"
    >
      <span class="vis-tabs__body">
        <span v-if="item.iconName" class="vis-tabs__icon" aria-hidden="true">
          <Icon :name="item.iconName" :size="16" decorative />
        </span>
        <span class="vis-tabs__label">
          <slot name="label" :item="item">{{ item.label ?? item.value }}</slot>
        </span>
        <VisBadge
          v-if="item.count !== undefined"
          class="vis-tabs__count"
          color="grey"
          size="sm"
          type="default"
          :label="String(item.count)"
        />
      </span>
    </button>

    <span
      class="vis-tabs__bar"
      :class="{ 'is-ready': barReady, 'is-animated': barAnimated }"
      :style="barStyle"
      aria-hidden="true"
    />

    <slot name="actions">
      <VisButton
        v-if="actions && align === 'horizontal'"
        class="vis-tabs__action"
        variant="text"
        size="md"
        icon-only
        icon-name="settings-01"
        label="标签页设置"
        @click="handleAction"
      />
    </slot>
  </div>
</template>

<style scoped>
.vis-tabs {
  box-sizing: border-box;
  position: relative;
  display: flex;
  font-family: var(--font-family-text);
}

.vis-tabs.align-horizontal {
  inline-size: 100%;
  block-size: var(--space-40);
  box-shadow: inset 0 -1px 0 var(--color-border-default);
  align-items: center;
  gap: var(--space-16);
}

.vis-tabs.align-right {
  inline-size: var(--space-128);
  box-shadow: inset 1px 0 0 var(--color-border-default);
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.vis-tabs__item {
  box-sizing: border-box;
  position: relative;
  border: 0;
  padding: 0;
  display: inline-flex;
  align-items: center;
  color: var(--color-text-tertiary);
  background: transparent;
  font-family: inherit;
  font-size: var(--font-text-md-size);
  font-weight: 400;
  line-height: var(--font-text-md-line-height);
  letter-spacing: 0;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: color var(--duration-fast) var(--ease-standard);
}

.vis-tabs.align-horizontal .vis-tabs__item {
  inline-size: auto;
  block-size: var(--space-40);
  padding-block-end: var(--space-8);
  justify-content: center;
  flex: 0 0 auto;
}

.vis-tabs.align-right .vis-tabs__item {
  inline-size: 100%;
  block-size: var(--space-32);
  padding-block: 0;
  padding-inline: var(--space-8) 0;
}

.vis-tabs__body {
  box-sizing: border-box;
  min-inline-size: 0;
  block-size: var(--space-32);
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  color: currentColor;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

.vis-tabs.align-horizontal .vis-tabs__body {
  padding-inline: var(--space-8);
  justify-content: center;
}

.vis-tabs.align-right .vis-tabs__body {
  inline-size: 100%;
  padding-inline: var(--space-8);
}

.vis-tabs__item:is(.has-icon, .has-count) .vis-tabs__body {
  gap: var(--space-6);
}

.vis-tabs__item.state-hover:not(:disabled) {
  color: var(--color-text-primary);
}

.vis-tabs__item.state-hover:not(:disabled) .vis-tabs__body {
  background: var(--color-bg-secondary);
}

@media (hover: hover) and (pointer: fine) {
  .vis-tabs__item:hover:not(:disabled) {
    color: var(--color-text-primary);
  }

  .vis-tabs__item:hover:not(:disabled) .vis-tabs__body {
    background: var(--color-bg-secondary);
  }
}

.vis-tabs__item.is-active {
  color: var(--color-text-primary);
  font-weight: 500;
}

.vis-tabs__item:focus-visible {
  outline: 0;
}

.vis-tabs__item:focus-visible .vis-tabs__body {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: var(--focus-outline-offset);
}

.vis-tabs.align-right .vis-tabs__item:focus-visible .vis-tabs__body {
  outline-offset: -2px;
}

.vis-tabs__item:disabled {
  color: var(--color-text-disabled);
  cursor: not-allowed;
}

.vis-tabs__icon {
  inline-size: var(--space-16);
  block-size: var(--space-16);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: currentColor;
}

.vis-tabs__label {
  min-inline-size: 0;
  overflow: hidden;
  color: currentColor;
  line-height: inherit;
  text-overflow: ellipsis;
}

.vis-tabs__bar {
  position: absolute;
  border-radius: var(--radius-full);
  background: var(--color-fg-brand-primary);
  opacity: 0;
  pointer-events: none;
  will-change: transform;
}

.vis-tabs__bar.is-ready {
  opacity: 1;
}

.vis-tabs__bar.is-animated {
  transition: transform var(--duration-spring) var(--ease-spring);
}

.vis-tabs.align-horizontal .vis-tabs__bar {
  inset-block-end: 0;
  inset-inline-start: 0;
  inline-size: var(--space-24);
  block-size: 3px;
}

.vis-tabs.align-right .vis-tabs__bar {
  inset-inline-start: 0;
  inset-block-start: 0;
  inline-size: 3px;
  block-size: var(--space-16);
}

.vis-tabs__count {
  padding-inline: var(--space-6);
  flex: 0 0 auto;
}

.vis-tabs__count.visual-text.is-compact-text {
  inline-size: auto;
  padding-inline: var(--space-6);
}

.vis-tabs__count :deep(.vis-badge__text) {
  color: var(--color-text-secondary);
  font-weight: 400;
}

.vis-tabs__action {
  position: absolute;
  inset-inline-end: 0;
  inset-block-start: 50%;
  transform: translateY(-50%);
}

@media (prefers-reduced-motion: reduce) {
  .vis-tabs__item,
  .vis-tabs__body,
  .vis-tabs__bar {
    transition: none;
  }
}
</style>
