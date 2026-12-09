<script setup lang="ts">
import { computed } from 'vue'

import VisAvatarLabel from '../avatar/VisAvatarLabel.vue'
import VisBadge from '../badge/VisBadge.vue'
import { resolveVisBadgeColor, resolveVisBadgeType } from '../badge/badge.adapter'
import type { VisBadgeColor } from '../badge/badge.types'
import VisButton from '../button/VisButton.vue'
import VisCheckbox from '../checkbox/VisCheckbox.vue'
import Icon from '../icons/Icon.vue'
import VisRadio from '../radio/VisRadio.vue'
import VisRate from '../rate/VisRate.vue'
import VisTag from '../tag/VisTag.vue'
import VisTableLink from './VisTableLink.vue'
import VisTableTreePrefix from './VisTableTreePrefix.vue'
import VisTableTrendIcon from './VisTableTrendIcon.vue'
import type { VisTableAction, VisTableItemProps } from './table.types'

const props = withDefaults(defineProps<VisTableItemProps>(), {
  type: 'text',
  appearance: 'horizontal',
  value: undefined,
  prefix: false,
  suffix: false,
  suffixLabel: 'Hot!',
  href: undefined,
  checked: false,
  radioChecked: false,
  rateValue: 3.5,
  numberValue: undefined,
  trend: 'up',
  badgeType: 'default',
  badgeColor: undefined,
  badgeSize: 'md',
  badgeDotOnly: false,
  badgeIconOnly: false,
  badgeIconName: 'download-03',
  badgeColorType: undefined,
  badgeSolid: false,
  badgeSubtle: false,
  tagLabel: '菜单',
  avatarTitle: '张大山',
  avatarSubtitle: 'zhangdashan',
  avatarImageVariant: '09',
  avatarAddition: true,
  treeLevel: 1,
  treeWithFolder: true,
  treeExpanded: false,
  actions: () => [
    { icon: 'edit-03', label: '编辑' },
    { icon: 'trash-01', label: '删除' },
    { icon: 'dots-horizontal', label: '更多' },
  ],
})

const emit = defineEmits<{
  'update:checked': [checked: boolean]
  'update:radioChecked': [checked: boolean]
  'tree-toggle': [expanded: boolean]
  'action-click': [action: VisTableAction, index: number]
  shortcut: []
  drag: [event: PointerEvent]
}>()

const textValue = computed(() => {
  if (props.value === null || props.value === undefined || props.value === '') return '-'
  return String(props.value)
})

const resolvedNumber = computed(() => props.numberValue ?? textValue.value)
const resolvedPrefixIcon = computed(() => props.prefixIcon ?? (props.type === 'text' ? 'flag-02' : 'zap'))
const prefixColorTokens: Record<VisBadgeColor, string> = {
  grey: 'var(--color-fg-tertiary)',
  red: 'var(--utility-red-500)',
  orange: 'var(--utility-orange-500)',
  yellow: 'var(--utility-yellow-500)',
  moss: 'var(--utility-moss-500)',
  green: 'var(--utility-green-500)',
  aqua: 'var(--utility-aqua-500)',
  cyan: 'var(--utility-cyan-500)',
  blue: 'var(--utility-blue-500)',
  purple: 'var(--utility-purple-500)',
  violet: 'var(--utility-violet-500)',
  scarlet: 'var(--utility-scarlet-500)',
  pink: 'var(--utility-pink-500)',
}
const resolvedPrefixColor = computed(() =>
  props.prefixColor ? prefixColorTokens[props.prefixColor] : undefined,
)
const resolvedBadgeColor = computed(() => resolveVisBadgeColor(props.badgeColor, props.badgeColorType, 'aqua'))
const resolvedBadgeType = computed(() => resolveVisBadgeType(props.badgeType))
</script>

<template>
  <div
    class="vis-table-item"
    :class="[`type-${type}`, `appearance-${appearance}`]"
  >
    <slot>
      <template v-if="type === 'tree'">
        <VisTableTreePrefix
          :level="treeLevel"
          :with-folder="treeWithFolder"
          :expanded="treeExpanded"
          @toggle="emit('tree-toggle', $event)"
        />
        <span v-if="prefix" class="vis-table-item__issue-icon" aria-hidden="true">
          <span class="vis-table-item__issue-icon-visual">
            <Icon :name="resolvedPrefixIcon" :size="12" decorative />
          </span>
        </span>
        <span class="vis-table-item__primary-text">{{ textValue }}</span>
        <VisBadge
          v-if="suffix"
          type="default"
          color="yellow"
          :label="suffixLabel"
        />
      </template>

      <template v-else-if="type === 'heading'">
        <span v-if="prefix" class="vis-table-item__issue-icon" aria-hidden="true">
          <span class="vis-table-item__issue-icon-visual">
            <Icon :name="resolvedPrefixIcon" :size="12" decorative />
          </span>
        </span>
        <VisTableLink :text="textValue" :href="href" />
        <VisBadge
          v-if="suffix"
          type="default"
          color="yellow"
          :label="suffixLabel"
        />
      </template>

      <template v-else-if="type === 'text'">
        <Icon
          v-if="prefix"
          class="vis-table-item__text-prefix"
          :name="resolvedPrefixIcon"
          :size="16"
          :style="resolvedPrefixColor ? { color: resolvedPrefixColor } : undefined"
          decorative
        />
        <span class="vis-table-item__text">{{ textValue }}</span>
      </template>

      <VisCheckbox
        v-else-if="type === 'checkbox'"
        :model-value="checked"
        :label="false"
        aria-label="选择行"
        @update:model-value="emit('update:checked', $event)"
      />

      <VisRadio
        v-else-if="type === 'radio'"
        :model-value="radioChecked"
        :label="false"
        aria-label="选择行"
        @update:model-value="emit('update:radioChecked', $event)"
      />

      <VisButton
        v-else-if="type === 'drag'"
        class="vis-table-item__drag"
        variant="text"
        size="sm"
        icon-only
        icon-name="dots-grid2"
        label="拖动排序"
        @pointerdown="emit('drag', $event)"
      />

      <VisButton
        v-else-if="type === 'shortcuts'"
        variant="text"
        size="sm"
        icon-only
        icon-name="star-01"
        label="快捷操作"
        @click="emit('shortcut')"
      />

      <VisRate
        v-else-if="type === 'rate'"
        :model-value="rateValue"
        allow-half
        readonly
      />

      <template v-else-if="type === 'actions'">
        <VisButton
          v-for="(action, index) in actions"
          :key="`${action.icon}-${index}`"
          variant="text"
          size="sm"
          icon-only
          :icon-name="action.icon"
          :label="action.label"
          :disabled="action.disabled"
          @click="emit('action-click', action, index)"
        />
      </template>

      <template v-else-if="type === 'number'">
        <strong class="vis-table-item__number">{{ resolvedNumber }}</strong>
        <VisTableTrendIcon :trend="trend" />
      </template>

      <div v-else-if="type === 'badge'" class="vis-table-item__badge-slot">
        <VisBadge
          class="vis-table-item__badge"
          :type="resolvedBadgeType"
          :color="resolvedBadgeColor"
          :size="badgeSize"
          :solid="badgeSolid"
          :dot-only="badgeDotOnly"
          :icon-only="badgeIconOnly"
          :icon-name="badgeIconName"
          :label="textValue"
        />
      </div>

      <VisTag v-else-if="type === 'tag'" :label="value == null ? tagLabel : textValue" />

      <VisAvatarLabel
        v-else-if="type === 'avatar'"
        class="vis-table-item__avatar"
        size="xs"
        :addition="avatarAddition"
        :title="avatarTitle || textValue"
        :subtitle="avatarSubtitle"
        :avatar-image-variant="avatarImageVariant"
      />
    </slot>
  </div>
</template>

<style scoped>
.vis-table-item {
  box-sizing: border-box;
  inline-size: 100%;
  block-size: var(--vis-table-row-height, var(--space-48));
  min-inline-size: 0;
  border-block-end: 1px solid var(--color-border-default);
  padding-inline: var(--vis-table-cell-padding-inline, var(--space-16));
  display: flex;
  align-items: center;
  gap: var(--space-8);
  color: var(--color-text-secondary);
  background: var(--color-bg-surface);
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  font-weight: 400;
  line-height: var(--font-text-md-line-height);
  letter-spacing: 0;
}

.vis-table-item:is(.type-tree, .type-heading) {
  gap: var(--space-4);
}

.vis-table-item.type-text {
  gap: var(--space-6);
}

.vis-table-item.appearance-grid {
  border-inline-start: 1px solid var(--color-border-default);
}

.vis-table-item:is(.type-checkbox, .type-radio, .type-drag, .type-shortcuts) {
  inline-size: var(--space-48);
  padding: 0;
  justify-content: center;
  flex: 0 0 var(--space-48);
}

.vis-table-item.type-number {
  justify-content: flex-end;
}

.vis-table-item__text,
.vis-table-item__primary-text {
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vis-table-item__primary-text {
  color: var(--color-text-primary);
  flex: 1 1 auto;
}

.vis-table-item__text-prefix {
  color: var(--color-fg-brand-primary);
  flex: 0 0 var(--space-16);
}

.vis-table-item__issue-icon {
  inline-size: var(--space-24);
  block-size: var(--space-24);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 var(--space-24);
}

.vis-table-item__issue-icon-visual {
  inline-size: var(--space-20);
  block-size: var(--space-20);
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-white);
  background: var(--utility-purple-500);
}

.vis-table-item__number {
  color: var(--color-text-primary);
  font-family: var(--font-family-data);
  font-size: var(--font-data-display-lg-size);
  font-weight: 500;
  line-height: var(--font-data-display-lg-line-height);
  font-variant-numeric: tabular-nums;
}

:deep(.vis-badge.vis-table-item__badge) {
  block-size: var(--space-24);
}

.vis-table-item__badge-slot {
  min-inline-size: 0;
  display: flex;
  align-items: flex-start;
  flex: 1 1 0;
}

.vis-table-item__avatar {
  min-inline-size: 0;
}

.vis-table-item.appearance-horizontal .vis-table-item__avatar {
  flex: 0 0 auto;
}

.vis-table-item.appearance-grid .vis-table-item__avatar {
  flex: 1 1 0;
}

.vis-table-item__drag {
  cursor: grab;
}

.vis-table-item__drag:active {
  cursor: grabbing;
}
</style>
