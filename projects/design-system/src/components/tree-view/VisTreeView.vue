<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import VisButton from '../button/VisButton.vue'
import VisCheckbox from '../checkbox/VisCheckbox.vue'
import Icon from '../icons/Icon.vue'
import type { IconName } from '../icons/generated/names.generated'
import VisTag from '../tag/VisTag.vue'
import type { VisTreeViewFolderType, VisTreeViewItem, VisTreeViewKey, VisTreeViewProps } from './tree-view.types'

interface FlatTreeItem {
  item: VisTreeViewItem
  parentKey: VisTreeViewKey | null
  level: number
  position: number
  siblings: number
  indentStates: TreeIndentState[]
}

type TreeIndentState = 'none' | 'through' | 'branch' | 'end'

defineOptions({
  name: 'VisTreeView',
})

const props = withDefaults(defineProps<VisTreeViewProps>(), {
  items: () => [],
  expandedKeys: () => [],
  selectedKey: null,
  checkedKeys: () => [],
  checkable: true,
  draggable: false,
  icon: true,
  actions: true,
  folderType: 'default',
  width: 300,
  ariaLabel: '树形列表',
})

const emit = defineEmits<{
  (event: 'update:expandedKeys', value: VisTreeViewKey[]): void
  (event: 'update:selectedKey', value: VisTreeViewKey | null): void
  (event: 'update:checkedKeys', value: VisTreeViewKey[]): void
  (event: 'expand', payload: { key: VisTreeViewKey; expanded: boolean; item: VisTreeViewItem }): void
  (event: 'select', payload: { key: VisTreeViewKey; item: VisTreeViewItem }): void
  (event: 'check', payload: { key: VisTreeViewKey; checked: boolean; item: VisTreeViewItem }): void
  (event: 'action-click', payload: { key: VisTreeViewKey; item: VisTreeViewItem; nativeEvent: MouseEvent }): void
}>()

const expandedKeySet = computed(() => new Set(props.expandedKeys))
const checkedKeySet = computed(() => new Set(props.checkedKeys))
const rootRef = ref<HTMLElement | null>(null)
const focusedKey = ref<VisTreeViewKey | null>(null)

const rootStyle = computed(() => ({
  '--vis-tree-width': typeof props.width === 'number' ? `${props.width}px` : props.width,
}))

const flatItems = computed<FlatTreeItem[]>(() => {
  const result: FlatTreeItem[] = []

  function walk(items: VisTreeViewItem[], level: number, parentIndents: TreeIndentState[], parentKey: VisTreeViewKey | null): void {
    items.forEach((item, index) => {
      const isLast = index === items.length - 1
      const currentIndentState: TreeIndentState = isLast ? 'end' : 'branch'
      const indentStates: TreeIndentState[] = level === 1 ? [] : [...parentIndents, currentIndentState]
      result.push({ item, parentKey, level, position: index + 1, siblings: items.length, indentStates })
      if (hasChildren(item) && expandedKeySet.value.has(item.key)) {
        const nextIndentState: TreeIndentState = isLast ? 'none' : 'through'
        walk(item.children ?? [], level + 1, [...parentIndents, nextIndentState], item.key)
      }
    })
  }

  walk(props.items, 1, [], null)
  return result
})

const tabStopKey = computed(() => {
  const items = flatItems.value
  return items.find(({ item }) => item.key === focusedKey.value)?.item.key
    ?? items.find(({ item }) => item.key === props.selectedKey)?.item.key
    ?? items[0]?.item.key
})

function focusItem(index: number): void {
  if (index < 0 || index >= flatItems.value.length) return
  rootRef.value?.querySelector<HTMLElement>(`[data-tree-index="${index}"]`)?.focus()
}

watch(flatItems, (items, previous) => {
  const key = focusedKey.value
  if (key === null || items.some(({ item }) => item.key === key)) return
  const hadFocus = rootRef.value?.contains(document.activeElement)
  let parent = previous.find(({ item }) => item.key === key)?.parentKey
  while (parent != null && !items.some(({ item }) => item.key === parent)) {
    parent = previous.find(({ item }) => item.key === parent)?.parentKey
  }
  focusedKey.value = parent ?? null
  if (hadFocus) void nextTick(() => focusItem(items.findIndex(({ item }) => item.key === tabStopKey.value)))
})

function hasChildren(item: VisTreeViewItem): boolean {
  return !!item.children?.length
}

function allDescendantKeys(item: VisTreeViewItem): VisTreeViewKey[] {
  const keys: VisTreeViewKey[] = []
  for (const child of item.children ?? []) {
    keys.push(child.key, ...allDescendantKeys(child))
  }
  return keys
}

function checkedState(item: VisTreeViewItem): { checked: boolean; indeterminate: boolean } {
  const descendants = allDescendantKeys(item)
  if (!descendants.length) {
    return {
      checked: checkedKeySet.value.has(item.key),
      indeterminate: false,
    }
  }

  const allKeys = [item.key, ...descendants]
  const checkedCount = allKeys.filter((key) => checkedKeySet.value.has(key)).length
  return {
    checked: checkedCount === allKeys.length,
    indeterminate: checkedCount > 0 && checkedCount < allKeys.length,
  }
}

function iconFor(item: VisTreeViewItem): IconName {
  if (item.icon) return item.icon
  return hasChildren(item) ? 'folder' : 'file-04'
}

function folderIcon(item: VisTreeViewItem): IconName {
  const expanded = expandedKeySet.value.has(item.key)
  if (props.folderType === '+/-') return expanded ? 'minus-square' : 'plus-square'
  return 'chevron-right'
}

function toggleExpand(item: VisTreeViewItem): void {
  if (!hasChildren(item) || item.disabled) return
  const nextSet = new Set(props.expandedKeys)
  const expanded = nextSet.has(item.key)
  if (expanded) {
    nextSet.delete(item.key)
  } else {
    nextSet.add(item.key)
  }
  const next = Array.from(nextSet)
  emit('update:expandedKeys', next)
  emit('expand', { key: item.key, expanded: !expanded, item })
}

function onSelect(item: VisTreeViewItem): void {
  if (item.disabled) return
  emit('update:selectedKey', item.key)
  emit('select', { key: item.key, item })
}

function onCheck(item: VisTreeViewItem, nextChecked: boolean): void {
  if (item.disabled) return
  const keys = [item.key, ...allDescendantKeys(item)]
  const nextSet = new Set(props.checkedKeys)
  for (const key of keys) {
    if (nextChecked) nextSet.add(key)
    else nextSet.delete(key)
  }
  emit('update:checkedKeys', Array.from(nextSet))
  emit('check', { key: item.key, checked: nextChecked, item })
}

function onActionClick(item: VisTreeViewItem, event: MouseEvent): void {
  event.stopPropagation()
  if (item.disabled) return
  emit('action-click', { key: item.key, item, nativeEvent: event })
}

function onItemKeydown(event: KeyboardEvent, entry: FlatTreeItem, index: number): void {
  if (event.target !== event.currentTarget || event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
  const { item } = entry
  const items = flatItems.value
  let next: number | undefined

  switch (event.key) {
    case 'ArrowDown': next = index + 1; break
    case 'ArrowUp': next = index - 1; break
    case 'Home': next = 0; break
    case 'End': next = items.length - 1; break
    case 'ArrowRight':
      if (expandedKeySet.value.has(item.key) && items[index + 1]?.parentKey === item.key) next = index + 1
      else if (hasChildren(item) && !expandedKeySet.value.has(item.key)) toggleExpand(item)
      break
    case 'ArrowLeft':
      if (hasChildren(item) && expandedKeySet.value.has(item.key) && !item.disabled) toggleExpand(item)
      else next = items.findIndex(({ item }) => item.key === entry.parentKey)
      break
    case 'Enter': onSelect(item); break
    case ' ':
      if (props.checkable) onCheck(item, !checkedState(item).checked)
      else onSelect(item)
      break
    case 'ContextMenu':
    case 'F10': {
      if (event.key === 'F10' && !event.shiftKey) return
      if (!props.actions || item.disabled) return
      const row = event.currentTarget as HTMLElement
      row.querySelector<HTMLButtonElement>('.vis-tree-view__action')?.click()
      break
    }
    default: return
  }
  event.preventDefault()
  if (next !== undefined) focusItem(next)
}
</script>

<template>
  <div
    ref="rootRef"
    class="vis-tree-view"
    :class="{ 'is-folder-type-plus': folderType === '+/-' }"
    :style="rootStyle"
    role="tree"
    :aria-label="ariaLabel"
  >
    <div
      v-for="(entry, index) in flatItems"
      :key="entry.item.key"
      class="vis-tree-view__item"
      :class="{
        'is-selected': selectedKey === entry.item.key,
        'is-selection-filled': !checkable && selectedKey === entry.item.key,
        'is-disabled': entry.item.disabled,
      }"
      role="treeitem"
      :aria-label="entry.item.label"
      :aria-level="entry.level"
      :aria-posinset="entry.position"
      :aria-setsize="entry.siblings"
      :aria-expanded="hasChildren(entry.item) ? expandedKeySet.has(entry.item.key) : undefined"
      :aria-selected="selectedKey === entry.item.key"
      :aria-checked="checkable ? (checkedState(entry.item).indeterminate ? 'mixed' : checkedState(entry.item).checked) : undefined"
      :aria-disabled="entry.item.disabled || undefined"
      :aria-keyshortcuts="actions && !entry.item.disabled ? 'Shift+F10' : undefined"
      :tabindex="tabStopKey === entry.item.key ? 0 : -1"
      :data-tree-index="index"
      :style="{ '--vis-tree-level': entry.level }"
      @focusin="focusedKey = entry.item.key"
      @click="onSelect(entry.item)"
      @keydown="onItemKeydown($event, entry, index)"
    >
      <VisButton
        v-if="draggable"
        class="vis-tree-view__slot vis-tree-view__drag"
        variant="text"
        size="sm"
        icon-only
        icon-name="dots-grid2"
        label="拖拽"
        :disabled="entry.item.disabled"
        tabindex="-1"
        @click.stop
      />

      <span
        v-for="(indentState, indentIndex) in entry.indentStates"
        :key="`indent-${entry.item.key}-${indentIndex}`"
        class="vis-tree-view__indent"
        :class="`is-${indentState}`"
        aria-hidden="true"
      />

      <button
        type="button"
        class="vis-tree-view__folder"
        :class="{
          'is-hidden': !hasChildren(entry.item),
          'is-expanded': folderType !== '+/-' && expandedKeySet.has(entry.item.key),
        }"
        :disabled="entry.item.disabled || !hasChildren(entry.item)"
        :aria-label="expandedKeySet.has(entry.item.key) ? '收起' : '展开'"
        tabindex="-1"
        @mousedown.prevent
        @click.stop="toggleExpand(entry.item)"
      >
        <Icon class="vis-tree-view__folder-icon" :name="folderIcon(entry.item)" :size="16" decorative />
      </button>

      <span v-if="checkable" class="vis-tree-view__slot" @click.stop="onCheck(entry.item, !checkedState(entry.item).checked)">
        <VisCheckbox
          :model-value="checkedState(entry.item).checked"
          :indeterminate="checkedState(entry.item).indeterminate"
          :disabled="entry.item.disabled"
          :label="false"
          inert
        />
      </span>

      <span v-if="icon" class="vis-tree-view__slot vis-tree-view__node-icon" aria-hidden="true">
        <Icon :name="iconFor(entry.item)" :size="16" decorative />
      </span>

      <span class="vis-tree-view__label">
        {{ entry.item.label }}
      </span>

      <VisTag v-if="entry.item.suffix" class="vis-tree-view__suffix" :label="entry.item.suffix" />

      <VisButton
        v-if="actions"
        class="vis-tree-view__action"
        variant="text"
        size="sm"
        icon-only
        icon-name="dots-horizontal"
        :label="`更多操作：${entry.item.label}`"
        :disabled="entry.item.disabled"
        :tabindex="tabStopKey === entry.item.key ? 0 : -1"
        @click="onActionClick(entry.item, $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.vis-tree-view {
  inline-size: min(100%, var(--vis-tree-width));
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.vis-tree-view__item {
  box-sizing: border-box;
  inline-size: 100%;
  block-size: var(--space-32);
  padding-inline: var(--space-4);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard);
}

@media (hover: hover) and (pointer: fine) {
  .vis-tree-view__item:not(.is-disabled):hover {
    background: var(--color-bg-secondary);
  }
}

.vis-tree-view__item:focus-visible {
  outline: none;
  color: var(--color-text-primary);
  background: var(--color-bg-tertiary);
}

.vis-tree-view__item.is-selected:not(.is-disabled) {
  color: var(--color-text-primary);
}

.vis-tree-view__item.is-selection-filled:not(.is-disabled) {
  background: var(--color-bg-secondary);
}

.vis-tree-view__item.is-disabled {
  color: var(--color-text-disabled);
  cursor: not-allowed;
}

.vis-tree-view__indent {
  position: relative;
  inline-size: var(--space-20);
  block-size: var(--space-20);
  flex: 0 0 auto;
}

.vis-tree-view.is-folder-type-plus .vis-tree-view__indent::before {
  position: absolute;
  inset-inline-start: 50%;
  border-inline-start: 1px solid var(--color-border-default);
  content: '';
}

.vis-tree-view.is-folder-type-plus .vis-tree-view__indent.is-through::before,
.vis-tree-view.is-folder-type-plus .vis-tree-view__indent.is-branch::before {
  inset-block: calc(calc(var(--space-4) + 2px) * -1);
}

.vis-tree-view.is-folder-type-plus .vis-tree-view__indent.is-end::before {
  inset-block-start: calc(calc(var(--space-4) + 2px) * -1);
  inline-size: 50%;
  block-size: calc(50% + var(--space-6));
  border-block-end: 1px solid var(--color-border-default);
  border-end-start-radius: var(--radius-sm);
}

.vis-tree-view.is-folder-type-plus .vis-tree-view__indent.is-branch::after {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  inline-size: 50%;
  border-block-start: 1px solid var(--color-border-default);
  content: '';
}

.vis-tree-view__slot,
.vis-tree-view__folder {
  inline-size: var(--space-24);
  block-size: var(--space-24);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.vis-tree-view__folder {
  inline-size: var(--space-20);
  block-size: var(--space-20);
  border: 0;
  border-radius: var(--radius-sm);
  padding: 0;
  background: transparent;
  color: var(--color-fg-tertiary);
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard);
}

.vis-tree-view__folder-icon {
  transition: transform var(--duration-fast) var(--ease-standard);
}

.vis-tree-view__folder.is-expanded .vis-tree-view__folder-icon {
  transform: rotate(90deg);
}

@media (hover: hover) and (pointer: fine) {
  .vis-tree-view__folder:not(:disabled):hover {
    background: var(--color-bg-secondary);
    color: var(--color-text-primary);
  }
}

.vis-tree-view__folder.is-hidden {
  visibility: hidden;
}

.vis-tree-view__drag {
  opacity: 0;
  pointer-events: none;
  transition:
    opacity var(--duration-fast) var(--ease-standard),
    color var(--duration-fast) var(--ease-standard),
    background-color var(--duration-fast) var(--ease-standard);
}

.vis-tree-view__drag,
.vis-tree-view__action {
  flex: 0 0 auto;
  color: var(--color-fg-tertiary);
}

.vis-tree-view__drag:focus-visible {
  opacity: 1;
  pointer-events: auto;
}

@media (hover: hover) and (pointer: fine) {
  .vis-tree-view__item:not(.is-disabled):hover .vis-tree-view__drag {
    opacity: 1;
    pointer-events: auto;
  }
}

.vis-tree-view__action {
  opacity: 0;
}

.vis-tree-view__item:focus-within .vis-tree-view__action,
.vis-tree-view__action:focus-visible {
  opacity: 1;
}

@media (hover: hover) and (pointer: fine) {
  .vis-tree-view__item:hover .vis-tree-view__action {
    opacity: 1;
  }
}

.vis-tree-view__node-icon {
  color: var(--color-fg-tertiary);
}

.vis-tree-view__label {
  min-inline-size: 0;
  flex: 1 1 auto;
  block-size: var(--space-24);
  padding-inline: var(--space-4);
  display: inline-flex;
  align-items: center;
  overflow: hidden;
  color: inherit;
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  font-weight: 400;
  line-height: var(--font-text-md-line-height);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vis-tree-view__item.is-selected:not(.is-disabled) .vis-tree-view__label {
  font-weight: 500;
}

.vis-tree-view__suffix {
  flex: 0 0 auto;
  margin-inline-start: var(--space-4);
}

.vis-tree-view__item.is-disabled :is(.vis-tree-view__folder, .vis-tree-view__drag, .vis-tree-view__action, .vis-tree-view__node-icon) {
  color: var(--color-fg-disabled);
}

@media (prefers-reduced-motion: reduce) {
  .vis-tree-view__item,
  .vis-tree-view__folder,
  .vis-tree-view__folder-icon,
  .vis-tree-view__drag {
    transition: none;
  }
}
</style>
