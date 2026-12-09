<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'

import { visAccordionContextKey } from './accordion.context'
import {
  normalizeAccordionKeys,
  resolveAccordionNavigationIndex,
  toggleAccordionValue,
} from './accordion-state'
import VisAccordionItem from './VisAccordionItem.vue'
import type {
  VisAccordionItemData,
  VisAccordionItemKey,
  VisAccordionProps,
  VisAccordionTogglePayload,
  VisAccordionValue,
} from './accordion.types'

defineOptions({ name: 'VisAccordion' })

const props = withDefaults(defineProps<VisAccordionProps>(), {
  items: () => [],
  modelValue: undefined,
  defaultValue: null,
  multiple: false,
  size: 'md',
  borderless: false,
  icon: true,
  headingTag: 'h3',
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: VisAccordionValue): void
  (event: 'toggle', payload: VisAccordionTogglePayload): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const internalKeys = ref<VisAccordionItemKey[]>(
  normalizeAccordionKeys(props.defaultValue, props.multiple),
)
const isControlled = computed(() => props.modelValue !== undefined)
const activeKeys = computed<VisAccordionItemKey[]>(() =>
  isControlled.value
    ? normalizeAccordionKeys(props.modelValue, props.multiple)
    : internalKeys.value,
)

watch(
  () => [props.defaultValue, props.multiple] as const,
  ([defaultValue, multiple]) => {
    if (!isControlled.value) {
      internalKeys.value = normalizeAccordionKeys(defaultValue, multiple)
    }
  },
)

function isItemExpanded(key: VisAccordionItemKey): boolean {
  return activeKeys.value.includes(key)
}

function toggleItem(
  key: VisAccordionItemKey,
  nextExpanded: boolean,
  item?: VisAccordionItemData,
): void {
  const result = toggleAccordionValue(activeKeys.value, key, props.multiple, nextExpanded)

  if (!isControlled.value) {
    internalKeys.value = result.keys
  }

  const resolvedItem = item ?? props.items.find((entry) => entry.key === key)
  emit('update:modelValue', result.value)
  emit('toggle', {
    key,
    expanded: result.expanded,
    item: resolvedItem,
  })
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return

  const root = rootRef.value
  const currentTarget = event.currentTarget
  if (!root || !(currentTarget instanceof HTMLElement)) return

  const triggers = Array.from(
    root.querySelectorAll<HTMLButtonElement>('.vis-accordion-item__trigger:not(:disabled)'),
  ).filter((trigger) => trigger.closest('.vis-accordion') === root)

  if (triggers.length === 0) return

  const currentIndex = triggers.indexOf(currentTarget as HTMLButtonElement)
  const targetIndex = resolveAccordionNavigationIndex(currentIndex, event.key, triggers.length)
  if (targetIndex === null) return

  event.preventDefault()
  triggers[targetIndex]?.focus()
}

provide(visAccordionContextKey, {
  borderless: computed(() => props.borderless),
  icon: computed(() => props.icon),
  size: computed(() => props.size),
  headingTag: computed(() => props.headingTag),
  isItemExpanded,
  toggleItem,
  onTriggerKeydown,
})
</script>

<template>
  <div
    ref="rootRef"
    class="vis-accordion"
    :class="[`size-${size}`, { 'is-borderless': borderless }]"
  >
    <slot>
      <VisAccordionItem
        v-for="item in items"
        :key="String(item.key)"
        :item-key="item.key"
        :title="item.title"
        :disabled="item.disabled"
        :icon-name="item.iconName"
      >
        <template v-if="$slots.leading" #leading="slotProps">
          <slot name="leading" :item="item" :expanded="slotProps.expanded" />
        </template>

        <template v-if="$slots.title" #title="slotProps">
          <slot name="title" :item="item" :expanded="slotProps.expanded" />
        </template>

        <slot name="item" :item="item" :expanded="isItemExpanded(item.key)">
          {{ item.content ?? '' }}
        </slot>
      </VisAccordionItem>
    </slot>
  </div>
</template>

<style scoped>
.vis-accordion {
  --vis-accordion-inner-radius: calc(var(--radius-sm) - 1px);

  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  background: var(--color-bg-surface);
  transition:
    border-color var(--duration-standard) var(--ease-standard),
    border-radius var(--duration-standard) var(--ease-standard),
    background-color var(--duration-standard) var(--ease-standard);
}

.vis-accordion.is-borderless {
  --vis-accordion-inner-radius: 0px;

  border-inline-color: transparent;
  border-block-end-color: transparent;
  border-radius: 0;
  background: transparent;
}

@media (prefers-reduced-motion: reduce) {
  .vis-accordion {
    transition: none;
  }
}
</style>
