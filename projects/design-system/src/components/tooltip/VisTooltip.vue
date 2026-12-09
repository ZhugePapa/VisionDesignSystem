<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref, useId, watch, watchPostEffect } from 'vue'

import { visionConfigKey } from '../config-provider/config-provider.context'
import { useOverlayTrigger } from '../overlay-trigger'
import type { VisTooltipProps } from './tooltip.types'

defineOptions({
  name: 'VisTooltip',
})

const props = withDefaults(defineProps<VisTooltipProps>(), {
  content: 'Tooltip',
  modelValue: undefined,
  position: 'top',
  trigger: 'hover',
  disabled: false,
  arrow: true,
  openDelay: 400,
  teleported: false,
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
  (event: 'show'): void
  (event: 'hide'): void
}>()

const config = inject(visionConfigKey, undefined)
const tooltipId = useId()
const internalOpen = ref(false)
const rootRef = ref<HTMLElement>()
const triggerRef = ref<HTMLElement>()
const teleportedStyle = ref<Record<string, string>>({})
const teleportTarget = computed(() => triggerRef.value?.closest('dialog') ?? config?.value.teleportTo ?? 'body')
const teleportedTheme = computed(() => config?.value.theme ?? 'light')
let openTimer: ReturnType<typeof setTimeout> | undefined
let closeTimer: ReturnType<typeof setTimeout> | undefined
let pointerOver = false

const isControlled = computed(() => props.modelValue !== undefined)
const isOpen = computed(() => !props.disabled && (isControlled.value ? Boolean(props.modelValue) : internalOpen.value))
const triggerElement = useOverlayTrigger(triggerRef, () => ({
  'aria-describedby': props.disabled || props.trigger === 'click' ? undefined : tooltipId,
  'aria-controls': !props.disabled && props.trigger === 'click' ? tooltipId : undefined,
  'aria-expanded': !props.disabled && props.trigger === 'click' ? String(isOpen.value) : undefined,
}), () => !props.disabled && props.trigger === 'click')

function updateTeleportedPosition(): void {
  if (!props.teleported || !triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  teleportedStyle.value = {
    insetInlineStart: `${rect.left}px`,
    insetBlockStart: `${rect.top}px`,
    inlineSize: `${rect.width}px`,
    blockSize: `${rect.height}px`,
  }
}

function startPositionTracking(): void {
  updateTeleportedPosition()
  window.addEventListener('resize', updateTeleportedPosition)
  window.addEventListener('scroll', updateTeleportedPosition, true)
}

function stopPositionTracking(): void {
  window.removeEventListener('resize', updateTeleportedPosition)
  window.removeEventListener('scroll', updateTeleportedPosition, true)
}

function setOpen(value: boolean): void {
  if (props.disabled || props.trigger === 'manual') return
  if (value === isOpen.value) return

  if (!isControlled.value) {
    internalOpen.value = value
  }

  emit('update:modelValue', value)
  if (value) emit('show')
  else emit('hide')
}

function clearOpenTimer(): void {
  if (openTimer === undefined) return
  clearTimeout(openTimer)
  openTimer = undefined
}

function onPointerEnter(): void {
  if (props.trigger !== 'hover') return
  pointerOver = true
  clearTimeout(closeTimer)

  clearOpenTimer()
  if (isOpen.value) return
  if (props.openDelay <= 0) {
    setOpen(true)
    return
  }

  openTimer = setTimeout(() => {
    openTimer = undefined
    setOpen(true)
  }, props.openDelay)
}

function onPointerLeave(): void {
  if (props.trigger !== 'hover') return
  pointerOver = false
  clearOpenTimer()
  clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    if (!rootRef.value?.contains(document.activeElement)) setOpen(false)
  }, 150)
}

function onFocusIn(event: FocusEvent): void {
  if (props.trigger === 'focus') {
    clearOpenTimer()
    setOpen(true)
    return
  }

  if (props.trigger === 'hover') {
    const target = event.target
    if (target instanceof HTMLElement && !target.matches(':focus-visible')) {
      return
    }
    clearOpenTimer()
    setOpen(true)
  }
}

function onFocusOut(event: FocusEvent): void {
  if (event.relatedTarget instanceof Node && rootRef.value?.contains(event.relatedTarget)) return
  if (props.trigger === 'focus' || (props.trigger === 'hover' && !pointerOver) || props.trigger === 'click') setOpen(false)
}

function onClick(): void {
  if (props.trigger === 'click') setOpen(!isOpen.value)
}

function dismissOnEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented || props.trigger === 'manual') return
  if (!isOpen.value && openTimer === undefined) return
  event.preventDefault()
  event.stopPropagation()
  clearOpenTimer()
  clearTimeout(closeTimer)
  setOpen(false)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented) return
  if (event.key === 'Escape') {
    dismissOnEscape(event)
  } else if (
    props.trigger === 'click' && event.target === triggerRef.value && triggerElement.value === triggerRef.value
    && (event.key === 'Enter' || event.key === ' ')
  ) {
    event.preventDefault()
    onClick()
  }
}

function onDocumentKeydown(event: KeyboardEvent): void {
  if (pointerOver) dismissOnEscape(event)
}

watchPostEffect((onCleanup) => {
  if (!isOpen.value || typeof document === 'undefined') return
  if (props.teleported) {
    startPositionTracking()
    onCleanup(stopPositionTracking)
  }
  if (props.trigger === 'hover') {
    document.addEventListener('keydown', onDocumentKeydown)
    onCleanup(() => document.removeEventListener('keydown', onDocumentKeydown))
  }
})

watch(() => props.content, () => { if (isOpen.value) updateTeleportedPosition() }, { flush: 'post' })

onBeforeUnmount(() => {
  clearOpenTimer()
  clearTimeout(closeTimer)
})
</script>

<template>
  <span
    ref="rootRef"
    class="vis-tooltip"
    :class="[`position-${position}`, { 'is-open': isOpen, 'is-disabled': disabled }]"
    @mouseenter="onPointerEnter"
    @mouseleave="onPointerLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @keydown="onKeydown"
  >
    <span ref="triggerRef" class="vis-tooltip__trigger" @click="onClick">
      <slot />
    </span>

    <Transition v-if="!teleported" name="vis-tooltip-fade">
      <span v-show="isOpen" :id="tooltipId" class="vis-tooltip__popup" role="tooltip">
        <span class="vis-tooltip__bubble">
          <slot name="content">{{ content }}</slot>
        </span>
        <span v-if="arrow" class="vis-tooltip__arrow" aria-hidden="true">
          <svg
            class="vis-tooltip__arrow-icon"
            width="12"
            height="6"
            viewBox="0 0 12 6"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7.41421 4.58579C6.63317 5.36683 5.36683 5.36684 4.58579 4.58579L-6.57417e-07 3.69565e-07L12 6.07967e-07L7.41421 4.58579Z"
              fill="currentColor"
            />
          </svg>
        </span>
      </span>
    </Transition>

    <Teleport v-else :to="teleportTarget">
      <span
        v-show="isOpen"
        class="vis-tooltip vis-tooltip--teleported"
        :class="`position-${position}`"
        :data-theme="teleportedTheme"
        :style="teleportedStyle"
      >
        <span :id="tooltipId" class="vis-tooltip__popup" role="tooltip" @mouseenter="onPointerEnter" @mouseleave="onPointerLeave">
          <span class="vis-tooltip__bubble">
            <slot name="content">{{ content }}</slot>
          </span>
          <span v-if="arrow" class="vis-tooltip__arrow" aria-hidden="true">
            <svg
              class="vis-tooltip__arrow-icon"
              width="12"
              height="6"
              viewBox="0 0 12 6"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7.41421 4.58579C6.63317 5.36683 5.36683 5.36684 4.58579 4.58579L-6.57417e-07 3.69565e-07L12 6.07967e-07L7.41421 4.58579Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </span>
      </span>
    </Teleport>
  </span>
</template>

<style scoped>
.vis-tooltip {
  --vis-tooltip-offset: var(--space-4);

  position: relative;
  box-sizing: border-box;
  inline-size: max-content;
  display: inline-flex;
  vertical-align: middle;
  font-family: var(--font-family-sans);
}

.vis-tooltip--teleported {
  position: fixed;
  z-index: 40;
  display: block;
  pointer-events: none;
}

.vis-tooltip__trigger {
  min-inline-size: 0;
  display: inline-flex;
}

.vis-tooltip__popup {
  position: absolute;
  z-index: 40;
  box-sizing: border-box;
  inline-size: max-content;
  max-inline-size: min(280px, calc(100vw - var(--space-32)));
  display: inline-flex;
  pointer-events: auto;
  filter: drop-shadow(0 8px 10px var(--color-effect-shadow-grey)) drop-shadow(0 0 1.5px var(--color-effect-shadow-grey));
}

.vis-tooltip__bubble {
  box-sizing: border-box;
  min-block-size: 30px;
  border-radius: var(--radius-sm);
  padding: var(--space-4) var(--space-8);
  display: inline-flex;
  align-items: center;
  color: var(--color-text-white);
  background: var(--color-bg-inverse);
  font-size: var(--font-text-md-size);
  font-weight: 400;
  line-height: var(--font-text-md-line-height);
  letter-spacing: 0;
  white-space: nowrap;
}

.vis-tooltip__arrow {
  position: relative;
  box-sizing: border-box;
  inline-size: 100%;
  block-size: 6px;
  flex: 0 0 6px;
  display: flex;
  justify-content: center;
  color: var(--color-bg-inverse);
}

.vis-tooltip__arrow-icon {
  inline-size: 12px;
  block-size: 6px;
  display: block;
  flex: 0 0 auto;
}

.vis-tooltip.position-top .vis-tooltip__popup,
.vis-tooltip.position-tl .vis-tooltip__popup,
.vis-tooltip.position-tr .vis-tooltip__popup {
  inset-block-end: calc(100% + var(--vis-tooltip-offset));
  flex-direction: column;
}

.vis-tooltip.position-top .vis-tooltip__popup {
  inset-inline-start: 50%;
  transform: translateX(-50%);
}

.vis-tooltip.position-tl .vis-tooltip__popup {
  inset-inline-start: 0;
}

.vis-tooltip.position-tr .vis-tooltip__popup {
  inset-inline-end: 0;
}

.vis-tooltip.position-bottom .vis-tooltip__popup {
  inset-block-start: calc(100% + var(--vis-tooltip-offset));
  inset-inline-start: 50%;
  flex-direction: column-reverse;
  transform: translateX(-50%);
}

.vis-tooltip.position-left .vis-tooltip__popup {
  inset-block-start: 50%;
  inset-inline-end: calc(100% + var(--vis-tooltip-offset));
  align-items: center;
  transform: translateY(-50%);
}

.vis-tooltip.position-right .vis-tooltip__popup {
  inset-block-start: 50%;
  inset-inline-start: calc(100% + var(--vis-tooltip-offset));
  align-items: center;
  flex-direction: row-reverse;
  transform: translateY(-50%);
}

.vis-tooltip.position-top .vis-tooltip__arrow,
.vis-tooltip.position-tl .vis-tooltip__arrow,
.vis-tooltip.position-tr .vis-tooltip__arrow {
  padding-inline: var(--space-8);
}

.vis-tooltip.position-bottom .vis-tooltip__arrow {
  align-items: flex-end;
  padding-inline: var(--space-16);
}

.vis-tooltip.position-bottom .vis-tooltip__arrow-icon {
  transform: rotate(180deg);
}

.vis-tooltip.position-tl .vis-tooltip__arrow {
  justify-content: flex-start;
}

.vis-tooltip.position-tr .vis-tooltip__arrow {
  justify-content: flex-end;
}

.vis-tooltip.position-left .vis-tooltip__arrow,
.vis-tooltip.position-right .vis-tooltip__arrow {
  inline-size: 6px;
  block-size: auto;
  align-self: stretch;
  flex: 0 0 6px;
  align-items: center;
  padding-block: var(--space-8);
}

.vis-tooltip.position-left .vis-tooltip__arrow-icon,
.vis-tooltip.position-right .vis-tooltip__arrow-icon {
  position: absolute;
  inset-inline-start: 50%;
  inset-block-start: 50%;
}

.vis-tooltip.position-left .vis-tooltip__arrow-icon {
  transform: translate(-50%, -50%) rotate(-90deg);
}

.vis-tooltip.position-right .vis-tooltip__arrow-icon {
  transform: translate(-50%, -50%) rotate(90deg);
}

.vis-tooltip.is-disabled {
  pointer-events: none;
}

.vis-tooltip-fade-enter-active {
  transition:
    opacity var(--duration-fast) var(--ease-enter),
    transform var(--duration-fast) var(--ease-enter);
}

.vis-tooltip-fade-leave-active {
  transition:
    opacity var(--duration-fast) var(--ease-exit),
    transform var(--duration-fast) var(--ease-exit);
}

.vis-tooltip-fade-enter-from,
.vis-tooltip-fade-leave-to {
  opacity: 0;
}

.vis-tooltip.position-top .vis-tooltip-fade-enter-from,
.vis-tooltip.position-top .vis-tooltip-fade-leave-to {
  transform: translateX(-50%) translateY(2px);
}

.vis-tooltip.position-tl .vis-tooltip-fade-enter-from,
.vis-tooltip.position-tl .vis-tooltip-fade-leave-to,
.vis-tooltip.position-tr .vis-tooltip-fade-enter-from,
.vis-tooltip.position-tr .vis-tooltip-fade-leave-to {
  transform: translateY(2px);
}

.vis-tooltip.position-bottom .vis-tooltip-fade-enter-from,
.vis-tooltip.position-bottom .vis-tooltip-fade-leave-to {
  transform: translateX(-50%) translateY(-2px);
}

.vis-tooltip.position-left .vis-tooltip-fade-enter-from,
.vis-tooltip.position-left .vis-tooltip-fade-leave-to {
  transform: translateY(-50%) translateX(2px);
}

.vis-tooltip.position-right .vis-tooltip-fade-enter-from,
.vis-tooltip.position-right .vis-tooltip-fade-leave-to {
  transform: translateY(-50%) translateX(-2px);
}

@media (prefers-reduced-motion: reduce) {
  .vis-tooltip-fade-enter-active,
  .vis-tooltip-fade-leave-active {
    transition: none;
  }
}
</style>
