<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, useId, watch } from 'vue'

import { VisAvatar } from '../avatar'
import VisButton from '../button/VisButton.vue'
import { SearchLgIcon } from '../icons/generated/icons/SearchLgIcon'
import { useOverlayTrigger } from '../overlay-trigger'
import VisDropdownDivider from './VisDropdownDivider.vue'
import VisDropdownHeader from './VisDropdownHeader.vue'
import VisDropdownItem from './VisDropdownItem.vue'
import { visDropdownContextKey } from './dropdown.context'
import type { VisDropdownEntry, VisDropdownProps } from './dropdown.types'

const props = withDefaults(defineProps<VisDropdownProps>(), {
  items: undefined,
  open: false,
  trigger: 'button',
  header: false,
  headerType: 'group',
  buttonLabel: '触发',
  searchValue: '',
  searchPlaceholder: '请输入关键字',
  avatarImageVariant: '09',
})

const emit = defineEmits<{
  select: [payload: { item: VisDropdownEntry; index: number }]
  'update:open': [value: boolean]
  'update:searchValue': [value: string]
}>()

const rootRef = ref<HTMLElement | null>(null)
const triggerHost = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelId = useId()
const internalOpen = ref(props.open)
const isAvatarTrigger = computed(() => props.trigger === 'avatar')

const generatedItems = computed<VisDropdownEntry[]>(() => [
  { type: 'item', itemType: 'icon', iconName: 'settings-01', label: '菜单选项' },
  { type: 'item', label: '菜单选项' },
  { type: 'divider' },
  { type: 'item', itemType: 'icon', iconName: 'log-out-01', label: '登出' },
])
const resolvedItems = computed(() => props.items ?? generatedItems.value)
const isPanel = computed(() => props.panel || resolvedItems.value.some((item) => item.type === 'search'))
const triggerElement = useOverlayTrigger(triggerHost, () => ({
  'aria-haspopup': isPanel.value ? 'dialog' : 'menu',
  'aria-expanded': String(internalOpen.value),
  'aria-controls': internalOpen.value ? panelId : undefined,
}))

provide(visDropdownContextKey, { isPanel, closeMenu })

watch(
  () => props.open,
  (value) => {
    if (internalOpen.value && !value) restoreFocus()
    internalOpen.value = value
  },
)

function setOpen(value: boolean): void {
  if (internalOpen.value === value) return
  internalOpen.value = value
  emit('update:open', value)
}

function toggleOpen(event?: MouseEvent): void {
  if (internalOpen.value) closeMenu()
  else if (!isPanel.value && event && event.detail > 0) setOpen(true)
  else openMenu()
}

function restoreFocus(): void {
  if (panelRef.value?.contains(document.activeElement)) triggerElement.value?.focus({ preventScroll: true })
}

function closeMenu(): void {
  restoreFocus()
  setOpen(false)
}

function menuItems(): HTMLElement[] {
  const panel = panelRef.value
  if (!panel) return []
  return Array.from(panel.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'))
    .filter((item) => (
      item.closest('[role="menu"]') === panel
      && !item.matches(':disabled, [aria-disabled="true"]')
      && item.getClientRects().length > 0
    ))
}

function openMenu(last = false): void {
  setOpen(true)
  void nextTick(() => {
    const panel = panelRef.value
    const firstControl = isPanel.value
      ? panel?.querySelector<HTMLElement>('input:not([type="hidden"], :disabled), button:not(:disabled), [tabindex="0"]')
      : menuItems().at(last ? -1 : 0)
    const target = firstControl ?? panel
    target?.focus()
  })
}

function onTriggerKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.target !== triggerElement.value) return
  if (triggerElement.value?.matches(':disabled, [aria-disabled="true"]')) return
  if (event.key === 'Escape' && internalOpen.value) {
    event.preventDefault()
    event.stopPropagation()
    closeMenu()
  } else if (
    triggerElement.value?.matches('[role^="menuitem"]')
      ? event.key === 'ArrowRight'
      : event.key === 'ArrowDown' || event.key === 'ArrowUp'
  ) {
    event.preventDefault()
    event.stopPropagation()
    openMenu(event.key === 'ArrowUp')
  }
}

function onPanelKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented) return
  const fromSubmenu = triggerElement.value?.matches('[role^="menuitem"]')
  if (event.key === 'Escape' || (event.key === 'ArrowLeft' && fromSubmenu)) {
    event.preventDefault()
    event.stopPropagation()
    closeMenu()
    return
  }
  if (isPanel.value) return

  const items = menuItems()
  if (!items.length) return
  const index = items.indexOf(event.target as HTMLElement)
  if (index === -1 && event.target !== panelRef.value) return
  let next: HTMLElement | undefined
  if (event.key === 'Home') next = items[0]
  if (event.key === 'End') next = items.at(-1)
  if (event.key === 'ArrowDown') next = items[(index + 1) % items.length]
  if (event.key === 'ArrowUp') next = index < 1 ? items.at(-1) : items[index - 1]
  if (next) {
    event.preventDefault()
    event.stopPropagation()
    next.focus()
  }
}

function onFocusOut(event: FocusEvent): void {
  if (!internalOpen.value || !rootRef.value?.contains(event.target as Node)) return
  if (event.relatedTarget instanceof Node && rootRef.value.contains(event.relatedTarget)) return
  setOpen(false)
}

function onSelect(item: VisDropdownEntry, index: number): void {
  if (item.disabled) return
  emit('select', { item, index })
  if (isPanel.value && !item.checkable) closeMenu()
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (!internalOpen.value) return
  const rootElement = rootRef.value
  if (!rootElement || !(event.target instanceof Node)) return
  if (rootElement.contains(event.target)) return
  setOpen(false)
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown, true)
})
</script>

<template>
  <div ref="rootRef" class="vis-dropdown-shell" :class="{ 'trigger-avatar': isAvatarTrigger }" @focusout="onFocusOut">
    <div ref="triggerHost" class="vis-dropdown__trigger" @keydown="onTriggerKeydown">
      <slot name="trigger" :open="internalOpen" :toggle="toggleOpen">
      <button
        v-if="isAvatarTrigger"
        class="vis-dropdown__avatar-trigger"
        type="button"
        :aria-label="ariaLabel ?? buttonLabel"
        @click="toggleOpen"
      >
        <VisAvatar size="lg" type="image" :image-variant="avatarImageVariant" decorative />
      </button>

      <VisButton
        v-else
        class="vis-dropdown__button-trigger"
        :class="{ 'is-open': internalOpen }"
        variant="secondary"
        size="md"
        suffix
        suffix-icon-name="chevron-down"
        @click="toggleOpen"
      >
        {{ buttonLabel }}
      </VisButton>
      </slot>
    </div>

    <Transition name="vis-dropdown-fade">
      <div
        v-if="internalOpen"
        :id="panelId"
        ref="panelRef"
        class="vis-dropdown"
      :role="isPanel ? 'dialog' : 'menu'"
      :aria-label="ariaLabel ?? buttonLabel"
      tabindex="-1"
      @keydown="onPanelKeydown"
    >
      <VisDropdownHeader v-if="header" :type="headerType" />

      <div class="vis-dropdown__list">
        <slot>
          <template v-for="(item, index) in resolvedItems" :key="`${item.type ?? 'item'}-${index}`">
            <div v-if="item.type === 'search'" class="vis-dropdown__search-row">
              <div class="vis-dropdown__search">
                <SearchLgIcon class="vis-dropdown__search-icon" :size="16" decorative />
                <input
                  class="vis-dropdown__search-input"
                  type="search"
                  :value="searchValue"
                  :placeholder="searchPlaceholder"
                  aria-label="搜索菜单选项"
                  @input="emit('update:searchValue', ($event.target as HTMLInputElement).value)"
                />
              </div>
            </div>

            <VisDropdownDivider v-else-if="item.type === 'divider'" />

            <VisDropdownItem
              v-else
              :label="item.label"
              :type="item.itemType"
              :active="item.active"
              :danger="item.danger"
              :arrow="item.arrow"
              :checkable="item.checkable"
              :disabled="item.disabled"
              :icon-name="item.iconName"
              :state="item.state"
              :description="item.description"
              :description-text="item.descriptionText"
              :suffix="item.suffix"
              :title="item.title"
              :subtitle="item.subtitle"
              :avatar-image-variant="item.avatarImageVariant"
              @select="onSelect(item, index)"
            />
          </template>
        </slot>
      </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.vis-dropdown-shell {
  position: relative;
  box-sizing: border-box;
  inline-size: max-content;
  display: inline-flex;
  align-items: flex-start;
  vertical-align: top;
}

.vis-dropdown__button-trigger,
.vis-dropdown__avatar-trigger {
  flex: 0 0 auto;
}

.vis-dropdown__button-trigger :deep(.vis-button__icon) {
  transition: transform var(--duration-fast) var(--ease-standard);
}

.vis-dropdown__button-trigger.is-open :deep(.vis-button__icon) {
  transform: rotate(180deg);
}

.vis-dropdown__avatar-trigger:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: var(--focus-outline-offset);
}

.vis-dropdown__trigger {
  display: contents;
}

.vis-dropdown__avatar-trigger {
  box-sizing: border-box;
  inline-size: var(--space-40);
  block-size: var(--space-40);
  border: 0;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  cursor: pointer;
}

.vis-dropdown {
  position: absolute;
  inset-block-start: var(--space-40);
  inset-inline-start: 0;
  z-index: 20;
  box-sizing: border-box;
  inline-size: var(--space-256);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  overflow: hidden;
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-default-md);
}

.vis-dropdown-shell.trigger-avatar .vis-dropdown {
  inset-block-start: var(--space-48);
}

.vis-dropdown__list {
  inline-size: 100%;
  min-block-size: 0;
  padding-block: var(--space-8);
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.vis-dropdown__search-row {
  box-sizing: border-box;
  inline-size: 100%;
  block-size: var(--space-40);
  padding-block: var(--space-4);
  padding-inline: var(--space-8);
  display: flex;
  align-items: center;
}

.vis-dropdown__search {
  box-sizing: border-box;
  inline-size: 100%;
  block-size: var(--space-32);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  padding-inline: var(--space-8);
  display: flex;
  align-items: center;
  gap: var(--space-8);
  color: var(--color-text-tertiary);
  background: var(--color-bg-surface);
  transition:
    border-color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

.vis-dropdown__search:focus-within {
  border-color: var(--color-border-brand);
  box-shadow: var(--focus-field-ring-brand);
}

.vis-dropdown__search-icon {
  flex: 0 0 auto;
  color: var(--color-fg-tertiary);
}

.vis-dropdown__search-input {
  min-inline-size: 0;
  flex: 1 1 0;
  border: 0;
  padding: 0;
  outline: 0;
  color: var(--color-text-primary);
  background: transparent;
  font: inherit;
  font-family: var(--font-family-sans);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.vis-dropdown__search-input::placeholder {
  color: var(--color-text-tertiary);
}

.vis-dropdown__search-input::-webkit-search-cancel-button {
  appearance: none;
}

.vis-dropdown-fade-enter-active {
  transform-origin: top left;
  transition:
    opacity var(--duration-fast) var(--ease-enter),
    transform var(--duration-fast) var(--ease-enter);
}

.vis-dropdown-fade-leave-active {
  transform-origin: top left;
  transition:
    opacity var(--duration-fast) var(--ease-exit),
    transform var(--duration-fast) var(--ease-exit);
}

.vis-dropdown-fade-enter-from,
.vis-dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .vis-dropdown__button-trigger :deep(.vis-button__icon),
  .vis-dropdown-fade-enter-active,
  .vis-dropdown-fade-leave-active {
    transition: none;
  }
}
</style>
