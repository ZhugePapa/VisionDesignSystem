<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import VisButton from '../button/VisButton.vue'
import {
  VisDropdown,
  VisDropdownDivider,
  VisDropdownItem,
} from '../dropdown'
import { ChevronDownIcon } from '../icons/generated/icons/ChevronDownIcon'
import VisToggleButton from '../toggle-button/VisToggleButton.vue'
import type { VisAiStatus } from '../../styles/state.types'
import type {
  VisAiAttachmentItem,
  VisAiKey,
  VisAiSenderProps,
  VisAiSenderSpeed,
  VisAiSenderSkill,
  VisAiSenderSubmitPayload,
} from './ai.types'
import VisAiAttachment from './VisAiAttachment.vue'
import VisAiPromptComposer from './VisAiPromptComposer.vue'
import VisAiSenderAction from './VisAiSenderAction.vue'

defineOptions({ name: 'VisAiSender' })

const props = withDefaults(defineProps<VisAiSenderProps>(), {
  modelValue: '',
  attachments: () => [],
  attachmentsEnabled: true,
  disabled: false,
  loading: false,
  status: undefined,
  placeholder: '请描述您的问题',
  deepThinking: false,
  model: '',
  models: () => [
    { key: 'kimi-k3', label: 'Kimi K3', iconName: 'cube-01', supportsThinking: true },
    { key: 'deepseek-v4-flash', label: 'DeepSeek V4 Flash', iconName: 'cube-01', supportsThinking: true },
    { key: 'glm-5.2', label: 'GLM-5.2', iconName: 'cube-01', supportsThinking: true },
  ],
  modelSwitchable: true,
  speed: 'high',
  skill: '',
  skills: () => [
    {
      key: 'requirement-check',
      label: '需求规范检查',
      description: '识别需求中的模糊、缺失、冲突及不可验证问题。',
      iconName: 'file-search-02',
      color: 'aqua',
    },
    {
      key: 'requirement-breakdown',
      label: '需求智能拆解',
      description: '将系统需求拆解为软件需求、功能需求和研发任务。',
      iconName: 'paragraph-wrap',
      color: 'violet',
    },
    {
      key: 'requirement-trace',
      label: '需求关系追踪',
      description: '检查需求与设计、代码、测试的关联缺失。',
      iconName: 'line-chart-up-03',
      color: 'green',
    },
    {
      key: 'change-impact',
      label: '变更影响分析',
      description: '分析变更对模块、接口、测试、基线及交付的影响。',
      iconName: 'bar-line-chart',
      color: 'yellow',
    },
  ],
  submitOnEnter: true,
  maxLength: undefined,
  autoFocus: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:deepThinking': [value: boolean]
  'update:model': [value: VisAiKey]
  'update:speed': [value: VisAiSenderSpeed]
  'update:skill': [value: VisAiKey | '']
  submit: [payload: VisAiSenderSubmitPayload]
  stop: []
  attachmentRequest: []
  filesRequest: [files: File[]]
  documentRequest: []
  removeAttachment: [item: VisAiAttachmentItem]
  retryAttachment: [item: VisAiAttachmentItem]
  previewAttachment: [item: VisAiAttachmentItem]
}>()

const attachmentMenuOpen = ref(false)
const modelMenuOpen = ref(false)
const speedMenuOpen = ref(false)
let speedCloseTimer: ReturnType<typeof setTimeout> | undefined

const speedOptions: Array<{ value: VisAiSenderSpeed; label: string }> = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'ultra', label: '极高' },
]

const selectedModel = computed(() => props.models.find((item) => item.key === props.model))
const supportsDeepThinking = computed(() => selectedModel.value?.supportsThinking !== false)
const selectedSkill = computed(() => props.skills.find((item) => item.key === props.skill))
const selectedSpeedLabel = computed(
  () => speedOptions.find((item) => item.value === props.speed)?.label ?? '高',
)
const resolvedStatus = computed<VisAiStatus>(() => props.status ?? (props.loading ? 'streaming' : 'idle'))
const isBusy = computed(
  () => props.loading || resolvedStatus.value === 'thinking' || resolvedStatus.value === 'streaming',
)
const canSubmit = computed(
  () =>
    !props.disabled &&
    !isBusy.value &&
    props.attachments.every((item) => (
      !item.uploading
      && item.status !== 'uploading'
      && item.status !== 'parsing'
      && item.status !== 'error'
    )) &&
    (props.modelValue.trim().length > 0 || props.attachments.length > 0),
)

function submit(): void {
  if (!canSubmit.value) return

  emit('submit', {
    value: props.modelValue,
    model: props.model || undefined,
    speed: props.speed,
    skill: props.skill || undefined,
    deepThinking: supportsDeepThinking.value && props.deepThinking,
    attachments: props.attachments,
  })
}

function chooseModel(key: VisAiKey): void {
  const item = props.models.find((model) => model.key === key)
  if (!item || item.disabled) return
  emit('update:model', key)
  modelMenuOpen.value = false
}

function chooseSkill(item: VisAiSenderSkill): void {
  if (item.disabled) return
  emit('update:skill', item.key)
  attachmentMenuOpen.value = false
}

function chooseSpeed(speed: VisAiSenderSpeed): void {
  emit('update:speed', speed)
  speedMenuOpen.value = false
  modelMenuOpen.value = false
}

function openSpeedMenu(): void {
  if (speedCloseTimer) clearTimeout(speedCloseTimer)
  speedMenuOpen.value = true
}

function scheduleSpeedMenuClose(): void {
  if (speedCloseTimer) clearTimeout(speedCloseTimer)
  speedCloseTimer = setTimeout(() => {
    speedMenuOpen.value = false
  }, 120)
}

function removeAttachment(item: VisAiAttachmentItem): void {
  emit('removeAttachment', item)
}

function retryAttachment(item: VisAiAttachmentItem): void {
  if (props.disabled || props.loading) return
  emit('retryAttachment', item)
}

function toggleAttachmentMenu(toggle: () => void, event: MouseEvent): void {
  toggle()
  const trigger = event.currentTarget
  if (trigger instanceof HTMLElement) trigger.blur()
}

watch(modelMenuOpen, (open) => {
  if (!open) speedMenuOpen.value = false
})

watch(supportsDeepThinking, (supported) => {
  if (!supported && props.deepThinking) emit('update:deepThinking', false)
})

onBeforeUnmount(() => {
  if (speedCloseTimer) clearTimeout(speedCloseTimer)
})
</script>

<template>
  <div
    class="vis-ai-sender"
    :class="{
      'is-disabled': disabled,
      'is-loading': isBusy,
      'has-attachments': attachments.length > 0,
    }"
    :data-status="resolvedStatus"
    :aria-busy="isBusy ? 'true' : undefined"
  >
    <div
      v-if="attachments.length"
      class="vis-ai-sender__attachments"
      aria-label="已添加的附件"
    >
      <VisAiAttachment
        v-for="item in attachments"
        :key="String(item.key)"
        :item-key="item.key"
        :name="item.name"
        :type="item.type"
        :extension="item.extension"
        :file-icon-type="item.fileIconType"
        :size="item.size"
        :url="item.url"
        :alt="item.alt"
        :uploading="item.uploading"
        :progress="item.progress"
        :status="item.status"
        :error="item.error"
        :removable="item.removable !== false && !disabled && !isBusy"
        @remove="removeAttachment(item)"
        @retry="retryAttachment(item)"
        @preview="emit('previewAttachment', item)"
      />
    </div>

    <div class="vis-ai-sender__editor">
      <VisAiPromptComposer
        :model-value="modelValue"
        :skill="selectedSkill"
        :placeholder="selectedSkill ? '' : placeholder"
        :disabled="disabled"
        :readonly="isBusy"
        :max-length="maxLength"
        :auto-focus="autoFocus"
        @update:model-value="emit('update:modelValue', $event)"
        @submit="submitOnEnter && submit()"
        @remove-skill="emit('update:skill', '')"
        @files="emit('filesRequest', $event)"
        @skill-request="attachmentMenuOpen = true"
      />
    </div>

    <footer class="vis-ai-sender__footer">
      <div class="vis-ai-sender__tools vis-ai-sender__tools-left">
        <VisDropdown
          v-model:open="attachmentMenuOpen"
          class="vis-ai-sender__attachment-dropdown"
        >
          <template #trigger="{ toggle }">
            <VisButton
              class="vis-ai-sender__attachment-trigger"
              :class="{ 'is-open': attachmentMenuOpen }"
              variant="text"
              size="md"
              icon-only
              icon-name="plus"
              label="添加内容"
              :disabled="disabled || isBusy || !attachmentsEnabled"
              @click="toggleAttachmentMenu(toggle, $event)"
            />
          </template>

          <VisDropdownItem
            type="icon"
            icon-name="attachment-01"
            label="文件和图片"
            @select="emit('attachmentRequest'); attachmentMenuOpen = false"
          />
          <VisDropdownItem
            type="icon"
            icon-name="file-check-02"
            label="生成文档"
            @select="emit('documentRequest'); attachmentMenuOpen = false"
          />
          <VisDropdownItem
            type="icon"
            icon-name="book-open-01"
            label="更多技能"
            arrow
          />
          <VisDropdownDivider />
          <VisDropdownItem
            v-for="item in skills"
            :key="String(item.key)"
            class="vis-ai-sender__skill-option"
            :class="`color-${item.color ?? 'aqua'}`"
            type="icon"
            :icon-name="item.iconName"
            :label="item.label"
            :description="true"
            :description-text="item.description"
            :disabled="item.disabled"
            @select="chooseSkill(item)"
          />
        </VisDropdown>

        <VisToggleButton
          v-if="supportsDeepThinking"
          :model-value="deepThinking"
          size="md"
          icon-name="atom-02"
          :suffix="false"
          label="深度思考"
          :disabled="disabled || isBusy"
          @update:model-value="emit('update:deepThinking', $event)"
        />

      </div>

      <div class="vis-ai-sender__tools vis-ai-sender__tools-right">
        <VisDropdown v-model:open="modelMenuOpen" class="vis-ai-sender__model-dropdown">
          <template #trigger="{ toggle }">
            <button
              class="vis-ai-sender__model-trigger"
              type="button"
              :disabled="disabled || isBusy"
              :aria-haspopup="modelSwitchable ? 'menu' : undefined"
              :aria-expanded="modelSwitchable ? modelMenuOpen : undefined"
              @click="modelSwitchable && toggle()"
            >
              <span>{{ selectedModel?.label ?? '选择模型' }}</span>
              <span v-if="selectedModel" class="vis-ai-sender__model-speed">{{ selectedSpeedLabel }}</span>
              <ChevronDownIcon v-if="modelSwitchable" :size="16" decorative />
            </button>
          </template>

          <VisDropdownItem
            v-for="item in models"
            :key="String(item.key)"
            type="icon"
            :icon-name="item.iconName ?? 'cube-01'"
            :label="item.label"
            :disabled="item.disabled"
            @select="chooseModel(item.key)"
          />
          <VisDropdownItem
            type="icon"
            icon-name="dots-horizontal"
            label="更多模型"
            arrow
          />
          <VisDropdownDivider />
          <VisDropdown
            v-model:open="speedMenuOpen"
            class="vis-ai-sender__speed-dropdown"
            @mouseenter="openSpeedMenu"
            @mouseleave="scheduleSpeedMenuClose"
            @focusin="openSpeedMenu"
            @focusout="scheduleSpeedMenuClose"
          >
            <template #trigger>
              <VisDropdownItem
                type="icon"
                icon-name="zap-fast"
                label="速率"
                suffix
                arrow
                @select="openSpeedMenu"
              >
                <template #suffix>{{ selectedSpeedLabel }}</template>
              </VisDropdownItem>
            </template>

            <VisDropdownItem
              v-for="option in speedOptions"
              :key="option.value"
              :label="option.label"
              @select="chooseSpeed(option.value)"
            />
          </VisDropdown>
        </VisDropdown>

        <VisAiSenderAction
          :loading="isBusy"
          :disabled="disabled || (!isBusy && !canSubmit)"
          @submit="submit"
          @stop="emit('stop')"
        />
      </div>
    </footer>
  </div>
</template>

<style scoped>
.vis-ai-sender {
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 320px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  padding: var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  color: var(--color-text-primary);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-default-sm);
  transition:
    border-color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

@media (hover: hover) and (pointer: fine) {
  .vis-ai-sender:hover:not(.is-disabled) {
    border-color: var(--color-border-strong);
  }
}

.vis-ai-sender:focus-within:not(.is-disabled) {
  border-color: transparent;
  background:
    linear-gradient(var(--color-bg-surface), var(--color-bg-surface)) padding-box,
    var(--gradient-ai-100) border-box;
  box-shadow: var(--shadow-default-md);
}

.vis-ai-sender.is-disabled {
  border-color: var(--color-border-default);
  color: var(--color-text-disabled);
  background: var(--color-bg-secondary);
  cursor: not-allowed;
}

.vis-ai-sender__attachments {
  inline-size: 100%;
  min-inline-size: 0;
  display: flex;
  align-items: flex-start;
  gap: var(--space-8);
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.vis-ai-sender__attachments::-webkit-scrollbar {
  display: none;
}

.vis-ai-sender__attachments > * {
  flex: 0 0 auto;
}

.vis-ai-sender__editor {
  min-block-size: 44px;
  display: flex;
  align-items: flex-start;
  overflow: hidden;
}

.vis-ai-sender__footer {
  min-block-size: var(--space-32);
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.vis-ai-sender__tools {
  min-inline-size: 0;
  display: flex;
  align-items: center;
  gap: var(--space-8);
}

.vis-ai-sender__tools-right {
  margin-inline-start: auto;
}

.vis-ai-sender__model-trigger {
  box-sizing: border-box;
  block-size: var(--space-32);
  border: 0;
  border-radius: var(--radius-sm);
  padding-inline: var(--space-8);
  display: inline-flex;
  align-items: center;
  gap: var(--space-6);
  color: var(--color-text-secondary);
  background: transparent;
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  white-space: nowrap;
  cursor: pointer;
}

@media (hover: hover) and (pointer: fine) {
  .vis-ai-sender__model-trigger:hover:not(:disabled) {
    background: var(--color-bg-tertiary);
  }
}

.vis-ai-sender__model-trigger:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: 1px;
}

.vis-ai-sender__model-trigger:disabled {
  color: var(--color-text-disabled);
  cursor: not-allowed;
}

.vis-ai-sender__model-speed {
  color: var(--color-text-tertiary);
}

.vis-ai-sender__attachment-trigger.is-open {
  --vis-button-bg: var(--color-bg-secondary);
}

.vis-ai-sender__attachment-trigger :deep(.vis-button__icon) {
  transition: transform var(--duration-fast) var(--ease-standard);
}

.vis-ai-sender__attachment-trigger.is-open :deep(.vis-button__icon) {
  transform: rotate(45deg);
}

.vis-ai-sender__skill-option.color-aqua :deep(.vis-dropdown-item__icon) {
  color: var(--utility-aqua-500);
}

.vis-ai-sender__skill-option.color-violet :deep(.vis-dropdown-item__icon) {
  color: var(--utility-violet-500);
}

.vis-ai-sender__skill-option.color-green :deep(.vis-dropdown-item__icon) {
  color: var(--utility-green-500);
}

.vis-ai-sender__skill-option.color-yellow :deep(.vis-dropdown-item__icon) {
  color: var(--utility-yellow-500);
}

.vis-ai-sender__attachment-dropdown :deep(.vis-dropdown) {
  inset-block-start: auto;
  inset-block-end: var(--space-40);
  inline-size: 331px;
}

.vis-ai-sender__model-dropdown :deep(.vis-dropdown) {
  inset-block-start: auto;
  inset-block-end: var(--space-40);
  inset-inline-start: auto;
  inset-inline-end: 0;
  inline-size: 228px;
  overflow: visible;
}

.vis-ai-sender__model-dropdown :deep(.vis-dropdown__list) {
  padding-block: var(--space-6);
}

.vis-ai-sender__speed-dropdown {
  position: relative;
  inline-size: 100%;
  display: block;
}

.vis-ai-sender__speed-dropdown::after {
  position: absolute;
  inset-block: 0;
  inset-inline-end: -8px;
  inline-size: 8px;
  content: '';
}

.vis-ai-sender__speed-dropdown :deep(.vis-dropdown) {
  inset-block-start: 0;
  inset-block-end: auto;
  inset-inline-start: calc(100% + 7px);
  z-index: 21;
  inline-size: var(--space-96);
  overflow: hidden;
}

@media (max-width: 640px) {
  .vis-ai-sender {
    min-inline-size: 0;
  }

  .vis-ai-sender__tools {
    gap: var(--space-4);
  }

  .vis-ai-sender__model-speed {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vis-ai-sender,
  .vis-ai-sender__attachment-trigger :deep(.vis-button__icon) {
    transition: none;
  }
}
</style>
