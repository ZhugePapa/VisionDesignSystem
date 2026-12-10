<script setup lang="ts">
import { computed, defineAsyncComponent, inject, useId, useSlots } from 'vue'

import { ChevronDownIcon } from '../icons/generated/icons/ChevronDownIcon'
import { File06Icon } from '../icons/generated/icons/File06Icon'
import { visAccordionContextKey } from './accordion.context'
import type { VisAccordionHeadingTag, VisAccordionItemProps, VisAccordionSize } from './accordion.types'

defineOptions({ name: 'VisAccordionItem' })

const AsyncIcon = defineAsyncComponent(() => import('../icons/Icon.vue'))

const props = withDefaults(defineProps<VisAccordionItemProps>(), {
  itemKey: undefined,
  title: '折叠面板',
  expanded: undefined,
  borderless: undefined,
  disabled: false,
  icon: undefined,
  iconName: undefined,
  size: undefined,
  headingTag: undefined,
})

const emit = defineEmits<{
  (event: 'update:expanded', value: boolean): void
  (event: 'toggle', payload: { expanded: boolean }): void
}>()

const slots = useSlots()
const accordionContext = inject(visAccordionContextKey, undefined)

const triggerId = useId()
const panelId = useId()

const isControlledByAccordion = computed(
  () => accordionContext !== undefined && props.itemKey !== undefined && props.expanded === undefined,
)

const isExpanded = computed(() => {
  if (isControlledByAccordion.value) {
    return accordionContext!.isItemExpanded(props.itemKey!)
  }
  return Boolean(props.expanded)
})

const resolvedBorderless = computed(() => props.borderless ?? accordionContext?.borderless.value ?? false)
const resolvedIcon = computed(() => props.icon ?? accordionContext?.icon.value ?? true)
const resolvedSize = computed<VisAccordionSize>(() => props.size ?? accordionContext?.size.value ?? 'md')
const resolvedIconSize = computed(() => (resolvedSize.value === 'lg' ? 20 : 16))
const resolvedHeadingTag = computed<VisAccordionHeadingTag>(
  () => props.headingTag ?? accordionContext?.headingTag.value ?? 'h3',
)
const hasLeadingVisual = computed(() => Boolean(slots.leading) || resolvedIcon.value)

function toggle(): void {
  if (props.disabled) return

  const nextExpanded = !isExpanded.value
  if (isControlledByAccordion.value) {
    accordionContext!.toggleItem(props.itemKey!, nextExpanded)
  }

  emit('update:expanded', nextExpanded)
  emit('toggle', { expanded: nextExpanded })
}

function handleKeydown(event: KeyboardEvent): void {
  accordionContext?.onTriggerKeydown(event)
}
</script>

<template>
  <div
    class="vis-accordion-item"
    :class="[
      `size-${resolvedSize}`,
      {
        'is-expanded': isExpanded,
        'is-borderless': resolvedBorderless,
        'is-disabled': disabled,
        'has-icon': hasLeadingVisual,
      },
    ]"
    :data-state="isExpanded ? 'open' : 'closed'"
    :data-disabled="disabled ? '' : undefined"
  >
    <component :is="resolvedHeadingTag" class="vis-accordion-item__heading">
      <button
        :id="triggerId"
        type="button"
        class="vis-accordion-item__trigger"
        :disabled="disabled"
        :data-state="isExpanded ? 'open' : 'closed'"
        :aria-expanded="isExpanded ? 'true' : 'false'"
        :aria-controls="panelId"
        @click="toggle"
        @keydown="handleKeydown"
      >
        <Transition name="vis-accordion-leading">
          <span v-if="hasLeadingVisual" class="vis-accordion-item__leading-icon" aria-hidden="true">
            <slot name="leading" :expanded="isExpanded">
              <AsyncIcon v-if="iconName" :name="iconName" :size="resolvedIconSize" decorative />
              <File06Icon v-else :size="resolvedIconSize" decorative />
            </slot>
          </span>
        </Transition>

        <span class="vis-accordion-item__title">
          <slot name="title" :expanded="isExpanded">{{ title }}</slot>
        </span>

        <span class="vis-accordion-item__indicator" aria-hidden="true">
          <ChevronDownIcon :size="resolvedIconSize" decorative />
        </span>
      </button>
    </component>

    <div
      :id="panelId"
      class="vis-accordion-item__content-region"
      :class="{ 'is-open': isExpanded }"
      role="region"
      :aria-labelledby="triggerId"
      :data-state="isExpanded ? 'open' : 'closed'"
      :aria-hidden="isExpanded ? undefined : 'true'"
      :inert="!isExpanded"
    >
      <div class="vis-accordion-item__content-clip">
        <div class="vis-accordion-item__content">
          <div class="vis-accordion-item__typography">
            <slot :expanded="isExpanded" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vis-accordion-item {
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  border-block-end: 1px solid var(--color-border-default);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  color: var(--color-text-primary);
}

.vis-accordion-item:not(.is-borderless):last-child {
  border-block-end: 0;
}

.vis-accordion-item__heading {
  margin: 0;
  font: inherit;
}

.vis-accordion-item__trigger {
  --vis-accordion-trigger-gap: var(--space-8);

  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  min-block-size: var(--space-48);
  border: 0;
  padding: var(--space-12) var(--space-16);
  display: flex;
  align-items: center;
  gap: var(--vis-accordion-trigger-gap);
  color: var(--color-text-primary);
  background: transparent;
  font: inherit;
  text-align: start;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    color var(--duration-fast) var(--ease-standard),
    padding var(--duration-standard) var(--ease-standard),
    min-block-size var(--duration-standard) var(--ease-standard),
    gap var(--duration-standard) var(--ease-standard),
    border-radius var(--duration-standard) var(--ease-standard);
}

.vis-accordion-item:not(.is-borderless):first-child .vis-accordion-item__trigger {
  border-start-start-radius: var(--vis-accordion-inner-radius, 0px);
  border-start-end-radius: var(--vis-accordion-inner-radius, 0px);
}

.vis-accordion-item:not(.is-borderless):last-child:not(.is-expanded) .vis-accordion-item__trigger {
  border-end-start-radius: var(--vis-accordion-inner-radius, 0px);
  border-end-end-radius: var(--vis-accordion-inner-radius, 0px);
}

.vis-accordion-item.is-borderless .vis-accordion-item__trigger {
  padding-inline: 0;
}

@media (hover: hover) and (pointer: fine) {
  .vis-accordion-item__trigger:hover:not(:disabled) .vis-accordion-item__leading-icon,
  .vis-accordion-item__trigger:hover:not(:disabled) .vis-accordion-item__indicator {
    color: var(--color-fg-primary);
  }
}

.vis-accordion-item__trigger:focus-visible {
  position: relative;
  z-index: 1;
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: -2px;
}

.vis-accordion-item.is-borderless .vis-accordion-item__trigger:focus-visible {
  border-radius: var(--radius-sm);
  outline-offset: 2px;
}

.vis-accordion-item__trigger:disabled {
  cursor: not-allowed;
}

.vis-accordion-item__leading-icon,
.vis-accordion-item__indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-fg-tertiary);
  flex: 0 0 auto;
}

.vis-accordion-item__leading-icon {
  inline-size: var(--space-16);
  block-size: var(--space-16);
  overflow: hidden;
  transition:
    color var(--duration-fast) var(--ease-standard),
    inline-size var(--duration-standard) var(--ease-standard),
    block-size var(--duration-standard) var(--ease-standard);
}

.vis-accordion-leading-enter-active,
.vis-accordion-leading-leave-active {
  transition:
    inline-size var(--duration-standard) var(--ease-standard),
    margin-inline-end var(--duration-standard) var(--ease-standard),
    opacity var(--duration-fast) var(--ease-standard),
    transform var(--duration-standard) var(--ease-standard);
}

.vis-accordion-leading-enter-from,
.vis-accordion-leading-leave-to {
  inline-size: 0;
  margin-inline-end: calc(var(--vis-accordion-trigger-gap) * -1);
  opacity: 0;
  transform: scale(0.8);
}

.vis-accordion-item__indicator {
  inline-size: var(--space-16);
  block-size: var(--space-16);
  transform-origin: center;
  transition:
    transform var(--duration-considered) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard),
    inline-size var(--duration-standard) var(--ease-standard),
    block-size var(--duration-standard) var(--ease-standard);
}

.vis-accordion-item:is(.is-expanded, [data-state="open"]) .vis-accordion-item__indicator {
  transform: rotate(180deg);
}

.vis-accordion-item__title {
  min-inline-size: 0;
  flex: 1 1 auto;
  color: inherit;
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 500;
  letter-spacing: 0;
  overflow-wrap: anywhere;
  transition:
    font-size var(--duration-standard) var(--ease-standard),
    line-height var(--duration-standard) var(--ease-standard);
}

.vis-accordion-item.is-disabled .vis-accordion-item__trigger {
  color: var(--color-text-disabled);
}

.vis-accordion-item.is-disabled .vis-accordion-item__leading-icon,
.vis-accordion-item.is-disabled .vis-accordion-item__indicator {
  color: var(--color-fg-disabled);
}

.vis-accordion-item__content-region {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  visibility: hidden;
  transition:
    grid-template-rows var(--duration-considered) var(--ease-standard),
    opacity var(--duration-considered) var(--ease-standard),
    visibility 0ms linear var(--duration-considered);
}

.vis-accordion-item__content-region:is(.is-open, [data-state="open"]) {
  grid-template-rows: 1fr;
  opacity: 1;
  visibility: visible;
  transition:
    grid-template-rows var(--duration-considered) var(--ease-standard),
    opacity var(--duration-considered) var(--ease-standard),
    visibility 0ms linear 0ms;
}

.vis-accordion-item__content-clip {
  min-block-size: 0;
  overflow: hidden;
}

.vis-accordion-item__content {
  box-sizing: border-box;
  inline-size: 100%;
  padding: 0 var(--space-16) var(--space-16);
  display: flex;
  align-items: flex-start;
  transition: padding var(--duration-standard) var(--ease-standard);
}

.vis-accordion-item.has-icon .vis-accordion-item__content {
  padding-inline-start: var(--space-40);
}

.vis-accordion-item.is-borderless .vis-accordion-item__content {
  padding-inline: 0;
}

.vis-accordion-item.is-borderless.has-icon .vis-accordion-item__content {
  padding-inline-start: var(--space-24);
}

.vis-accordion-item__typography {
  min-inline-size: 0;
  flex: 1 1 auto;
  color: var(--color-text-secondary);
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 400;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}

.vis-accordion-item.size-lg .vis-accordion-item__trigger {
  --vis-accordion-trigger-gap: var(--space-12);

  min-block-size: var(--space-64);
  padding-block: var(--space-16);
}

.vis-accordion-item.size-lg .vis-accordion-item__leading-icon,
.vis-accordion-item.size-lg .vis-accordion-item__indicator {
  inline-size: var(--space-20);
  block-size: var(--space-20);
}

.vis-accordion-item.size-lg .vis-accordion-item__title {
  font-size: var(--font-text-lg-size);
  line-height: var(--font-text-lg-line-height);
}

.vis-accordion-item.size-lg .vis-accordion-item__content {
  padding-block-end: var(--space-20);
}

.vis-accordion-item.size-lg.has-icon .vis-accordion-item__content {
  padding-inline-start: var(--space-48);
}

.vis-accordion-item.size-lg.is-borderless.has-icon .vis-accordion-item__content {
  padding-inline-start: var(--space-32);
}

.vis-accordion-item.size-lg .vis-accordion-item__typography {
  max-inline-size: 62ch;
}

@media (prefers-reduced-motion: reduce) {
  .vis-accordion-item__trigger,
  .vis-accordion-item__title,
  .vis-accordion-item__leading-icon,
  .vis-accordion-item__indicator,
  .vis-accordion-item__content-region,
  .vis-accordion-item__content,
  .vis-accordion-leading-enter-active,
  .vis-accordion-leading-leave-active {
    transition: none;
  }
}
</style>
