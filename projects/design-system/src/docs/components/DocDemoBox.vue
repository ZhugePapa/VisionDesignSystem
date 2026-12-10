<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import type { Component, CSSProperties } from 'vue'

import { VisButton } from '../../components/button'
import VisCodeBlock from '../../components/code-block/VisCodeBlock.vue'
import VisConfigProvider from '../../components/config-provider/VisConfigProvider.vue'
import { CheckIcon } from '../../components/icons/generated/icons/CheckIcon'
import { ChevronDownIcon } from '../../components/icons/generated/icons/ChevronDownIcon'
import { ChevronUpIcon } from '../../components/icons/generated/icons/ChevronUpIcon'
import { Copy02Icon } from '../../components/icons/generated/icons/Copy02Icon'
import { Moon01Icon } from '../../components/icons/generated/icons/Moon01Icon'
import { RefreshCw01Icon } from '../../components/icons/generated/icons/RefreshCw01Icon'
import { SunIcon } from '../../components/icons/generated/icons/SunIcon'
import VisSegmented from '../../components/segmented/VisSegmented.vue'
import type { VisSegmentedOption, VisSegmentedValue } from '../../components/segmented/segmented.types'
import VisTooltip from '../../components/tooltip/VisTooltip.vue'
import { docPageContextKey } from '../doc-context'

defineOptions({
  name: 'DocDemoBox',
  inheritAttrs: false,
})

type DemoModule = { default: Component }

const demoComponentModules = import.meta.glob<DemoModule>('../../demos/examples/**/*.vue')
const demoSourceModules = import.meta.glob<string>('../../demos/examples/**/*.vue', {
  query: '?raw',
  import: 'default',
})

const props = withDefaults(
  defineProps<{
    name?: string
    codeName?: string
    title?: string
    description?: string
    surface?: 'canvas' | 'secondary' | 'dots'
    align?: 'stretch' | 'center' | 'top'
    padded?: boolean | string
    resettable?: boolean | string
    spec?: boolean | string
    bare?: boolean | string
    height?: number | string
    codeCollapsedHeight?: number | string
    codeLanguage?: string
    streamStatus?: string
  }>(),
  {
    name: '',
    codeName: undefined,
    title: undefined,
    description: undefined,
    surface: 'canvas',
    align: 'stretch',
    padded: true,
    resettable: false,
    spec: false,
    bare: false,
    height: undefined,
    codeCollapsedHeight: 360,
    codeLanguage: 'vue',
    streamStatus: undefined,
  },
)

const docContext = inject(docPageContextKey, undefined)

const activeTab = ref<'preview' | 'code'>('preview')
const localThemeOverride = ref<'light' | 'dark' | null>(null)
const resetSeed = ref(0)
const isResetSpinning = ref(false)
const copied = ref(false)
const stageHostRef = ref<HTMLElement | null>(null)
const codeContentRef = ref<HTMLElement | null>(null)
const lastPreviewHeight = ref(0)
const isCodeExpanded = ref(false)
const isCodeOverflowing = ref(false)
const codeNaturalHeight = ref(0)

const resolvedComponent = shallowRef<Component | null>(null)
const resolvedSource = ref('')
const loadError = ref('')

let copyTimer: ReturnType<typeof setTimeout> | undefined
let spinTimer: ReturnType<typeof setTimeout> | undefined
let codeResizeObserver: ResizeObserver | null = null

const globalTheme = computed<'light' | 'dark'>(() => docContext?.theme.value ?? 'light')
const effectiveTheme = computed<'light' | 'dark'>(() => localThemeOverride.value ?? globalTheme.value)
const isLocalOverrideActive = computed(
  () => localThemeOverride.value !== null && localThemeOverride.value !== globalTheme.value,
)
const isPadded = computed(() => props.padded !== false && props.padded !== 'false')
const isSpecMode = computed(() => props.spec === true || props.spec === 'true' || props.spec === '')
const isBareMode = computed(() => props.bare === true || props.bare === 'true' || props.bare === '')
const isResettable = computed(
  () => !isSpecMode.value && (props.resettable === true || props.resettable === 'true'),
)
const showHeader = computed(() => !isSpecMode.value || Boolean(props.title || props.description))
const resolvedHeight = computed(() => {
  if (typeof props.height === 'number' && Number.isFinite(props.height)) {
    return `${props.height}px`
  }
  const raw = String(props.height ?? '').trim()
  if (!raw) return isSpecMode.value || isBareMode.value ? 'auto' : '420px'
  return /^\d+(?:\.\d+)?$/.test(raw) ? `${raw}px` : raw
})
const resolvedHeightPx = computed(() => {
  if (typeof props.height === 'number' && Number.isFinite(props.height) && props.height > 0) {
    return props.height
  }
  const raw = String(props.height ?? '').trim()
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 420
})
const resolvedCodeCollapsedPx = computed(() => {
  if (lastPreviewHeight.value > 0) {
    return lastPreviewHeight.value
  }
  if (!isSpecMode.value && !isBareMode.value) {
    return resolvedHeightPx.value
  }
  if (typeof props.codeCollapsedHeight === 'number' && Number.isFinite(props.codeCollapsedHeight)) {
    return props.codeCollapsedHeight
  }
  const parsed = Number.parseFloat(String(props.codeCollapsedHeight ?? ''))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 360
})
const resolvedCodeCollapsedHeight = computed(() => `${resolvedCodeCollapsedPx.value}px`)
const codeLineCount = computed(() => (resolvedSource.value ? resolvedSource.value.split('\n').length : 0))
const shouldCollapseCode = computed(() => isCodeOverflowing.value && !isCodeExpanded.value)
const codeViewportStyle = computed<CSSProperties>(() => {
  if (!isCodeOverflowing.value) return {}
  if (shouldCollapseCode.value) {
    return { maxBlockSize: `${resolvedCodeCollapsedPx.value}px` }
  }
  return codeNaturalHeight.value > 0
    ? { maxBlockSize: `${codeNaturalHeight.value}px` }
    : {}
})

const viewOptions = computed<VisSegmentedOption[]>(() => [
  { value: 'preview', label: '预览', iconName: 'eye' },
  { value: 'code', label: '代码', iconName: 'code-02', disabled: !resolvedSource.value },
])

const normalizedPath = computed(() => {
  const cleaned = props.name.trim().replace(/^\/+/, '').replace(/\.vue$/i, '')
  return cleaned ? `../../demos/examples/${cleaned}.vue` : ''
})

const normalizedSourcePath = computed(() => {
  const target = (props.codeName ?? props.name).trim().replace(/^\/+/, '').replace(/\.vue$/i, '')
  return target ? `../../demos/examples/${target}.vue` : ''
})

watch(
  [normalizedPath, normalizedSourcePath],
  async ([path, sourcePath]) => {
    loadError.value = ''
    resolvedComponent.value = null
    resolvedSource.value = ''
    isCodeExpanded.value = false
    isCodeOverflowing.value = false
    codeNaturalHeight.value = 0

    if (!path) {
      loadError.value = '未指定示例名称（name 属性为空）。'
      return
    }

    const componentLoader = demoComponentModules[path]
    const sourceLoader = demoSourceModules[sourcePath] ?? demoSourceModules[path]

    if (!componentLoader) {
      loadError.value = `未找到演示示例：${props.name}`
      return
    }

    try {
      const [mod, source] = await Promise.all([
        componentLoader(),
        sourceLoader ? sourceLoader() : Promise.resolve(''),
      ])
      if (path !== normalizedPath.value || sourcePath !== normalizedSourcePath.value) return
      resolvedComponent.value = mod.default
      resolvedSource.value = source.trimEnd()
    } catch {
      if (path !== normalizedPath.value || sourcePath !== normalizedSourcePath.value) return
      loadError.value = `加载演示示例失败：${props.name}`
    }
  },
  { immediate: true },
)

watch(globalTheme, () => {
  localThemeOverride.value = null
})

function blurPointerTrigger(event: MouseEvent): void {
  if (event.detail > 0 && event.currentTarget instanceof HTMLElement) {
    event.currentTarget.blur()
  }
}

function handleTabChange(value: VisSegmentedValue): void {
  const nextTab = value === 'code' ? 'code' : 'preview'
  if (nextTab === 'code' && stageHostRef.value) {
    const measured = Math.round(stageHostRef.value.getBoundingClientRect().height)
    if (measured > 0) {
      lastPreviewHeight.value = measured
    }
  }
  activeTab.value = nextTab
}

function toggleLocalTheme(event: MouseEvent): void {
  blurPointerTrigger(event)
  const next = effectiveTheme.value === 'dark' ? 'light' : 'dark'
  localThemeOverride.value = next === globalTheme.value ? null : next
}

function resetDemo(event: MouseEvent): void {
  blurPointerTrigger(event)
  resetSeed.value += 1
  isResetSpinning.value = true
  if (spinTimer) clearTimeout(spinTimer)
  spinTimer = setTimeout(() => {
    isResetSpinning.value = false
  }, 300)
}

async function copySource(event: MouseEvent): Promise<void> {
  blurPointerTrigger(event)
  if (!resolvedSource.value) return

  try {
    await navigator.clipboard.writeText(resolvedSource.value)
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    // clipboard unavailable
  }
}

function disconnectCodeObserver(): void {
  codeResizeObserver?.disconnect()
  codeResizeObserver = null
}

function measureCodeOverflow(): void {
  const el = codeContentRef.value
  if (!el) {
    isCodeOverflowing.value = false
    codeNaturalHeight.value = 0
    return
  }
  codeNaturalHeight.value = Math.ceil(el.scrollHeight)
  isCodeOverflowing.value = codeNaturalHeight.value > resolvedCodeCollapsedPx.value + 24
}

watch(
  activeTab,
  (tab) => {
    if (tab !== 'code') {
      isCodeExpanded.value = false
      codeNaturalHeight.value = 0
      return
    }
    // 首帧按行数做同步预判，避免长代码切到代码视图瞬间高度闪烁后再折叠
    isCodeOverflowing.value = codeLineCount.value > Math.floor(resolvedCodeCollapsedPx.value / 22)
  },
)

watch(
  [codeContentRef, resolvedSource, resolvedCodeCollapsedPx],
  async ([el]) => {
    disconnectCodeObserver()
    if (!el || activeTab.value !== 'code') return
    await nextTick()
    measureCodeOverflow()
    if (typeof ResizeObserver !== 'undefined') {
      codeResizeObserver = new ResizeObserver(measureCodeOverflow)
      codeResizeObserver.observe(el)
    }
  },
  { flush: 'post' },
)

function toggleCodeExpanded(event: MouseEvent): void {
  blurPointerTrigger(event)
  isCodeExpanded.value = !isCodeExpanded.value
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
  if (spinTimer) clearTimeout(spinTimer)
  disconnectCodeObserver()
})
</script>

<template>
  <section
    class="doc-demo-box"
    :class="{ 'is-spec': isSpecMode, 'is-bare': isBareMode }"
    :data-view="isSpecMode ? 'preview' : activeTab"
  >
    <div v-if="showHeader" class="doc-demo-box__header">
      <div v-if="title || !isSpecMode" class="doc-demo-box__bar">
        <h2 v-if="title" class="doc-demo-box__title">{{ title }}</h2>
        <span v-else class="doc-demo-box__spacer" aria-hidden="true" />

        <div v-if="!isSpecMode" class="doc-demo-box__actions">
          <VisTooltip
            v-if="isResettable && activeTab === 'preview'"
            content="重置演示状态"
            position="top"
            trigger="hover"
          >
            <VisButton
              class="doc-demo-box__tool"
              :class="{ 'is-spinning': isResetSpinning }"
              variant="text"
              size="md"
              icon-only
              label="重置当前演示状态"
              @click="resetDemo"
            >
              <template #icon>
                <RefreshCw01Icon :size="16" decorative />
              </template>
            </VisButton>
          </VisTooltip>

          <VisTooltip
            :content="effectiveTheme === 'dark' ? '切换此演示为亮色' : '切换此演示为暗色'"
            position="top"
            trigger="hover"
          >
            <VisButton
              class="doc-demo-box__tool"
              :class="{ 'is-active': isLocalOverrideActive }"
              variant="text"
              size="md"
              icon-only
              :aria-pressed="effectiveTheme === 'dark'"
              :label="effectiveTheme === 'dark' ? '切换此演示为亮色模式' : '切换此演示为暗色模式'"
              @click="toggleLocalTheme"
            >
              <template #icon>
                <Moon01Icon v-if="effectiveTheme === 'dark'" :size="16" decorative />
                <SunIcon v-else :size="16" decorative />
              </template>
            </VisButton>
          </VisTooltip>

          <VisTooltip
            v-if="resolvedSource"
            :content="copied ? '已复制源码' : '复制示例代码'"
            position="top"
            trigger="hover"
          >
            <VisButton
              class="doc-demo-box__tool"
              variant="text"
              size="md"
              icon-only
              :label="copied ? '已复制示例代码' : '复制示例代码'"
              @click="copySource"
            >
              <template #icon>
                <CheckIcon v-if="copied" :size="16" decorative />
                <Copy02Icon v-else :size="16" decorative />
              </template>
            </VisButton>
          </VisTooltip>

          <VisSegmented
            class="doc-demo-box__segmented"
            :model-value="activeTab"
            :options="viewOptions"
            size="md"
            aria-label="演示视图切换"
            @update:model-value="handleTabChange"
          />
        </div>
      </div>

      <p v-if="description" class="doc-demo-box__description">{{ description }}</p>
    </div>

    <div
      class="doc-demo-box__card"
      :data-theme="effectiveTheme"
      :style="{
        '--doc-demo-height': resolvedHeight,
        '--doc-demo-code-height': resolvedCodeCollapsedHeight,
      }"
    >
      <Transition name="doc-demo-view" mode="out-in">
        <div
          v-if="isSpecMode || activeTab === 'preview'"
          key="preview"
          ref="stageHostRef"
          class="doc-demo-box__stage"
          :class="[
            `surface-${surface}`,
            `align-${align}`,
            { 'is-padded': isPadded },
          ]"
        >
          <VisConfigProvider
            class="doc-demo-box__provider"
            :theme="effectiveTheme"
            :teleport-to="stageHostRef ?? 'body'"
          >
            <p v-if="loadError" class="doc-demo-box__error">{{ loadError }}</p>
            <component
              :is="resolvedComponent"
              v-else-if="resolvedComponent"
              :key="`${name}-${resetSeed}`"
            />
          </VisConfigProvider>
        </div>

        <div
          v-else
          key="code"
          class="doc-demo-box__code"
          :class="{
            'is-collapsible': isCodeOverflowing,
            'is-collapsed': shouldCollapseCode,
            'is-expanded': isCodeOverflowing && isCodeExpanded,
          }"
        >
          <div class="doc-demo-box__code-viewport" :style="codeViewportStyle">
            <div ref="codeContentRef" class="doc-demo-box__code-content">
              <VisCodeBlock
                :code="resolvedSource"
                :language="codeLanguage"
                auto-height
                :heading="false"
                :copy="false"
              />
            </div>
          </div>

          <div
            v-if="isCodeOverflowing"
            class="doc-demo-box__code-footer"
          >
            <VisButton
              class="doc-demo-box__code-toggle"
              variant="secondary"
              size="md"
              suffix
              :aria-expanded="isCodeExpanded ? 'true' : 'false'"
              @click="toggleCodeExpanded"
            >
              {{ isCodeExpanded ? '收起代码' : `展开全部 ${codeLineCount} 行` }}
              <template #suffix>
                <ChevronUpIcon v-if="isCodeExpanded" :size="16" decorative />
                <ChevronDownIcon v-else :size="16" decorative />
              </template>
            </VisButton>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.doc-demo-box {
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.doc-demo-box.is-spec {
  margin-block-end: var(--space-20);
}

.doc-demo-box.is-bare .doc-demo-box__card {
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overflow: visible;
}

.doc-demo-box.is-bare .doc-demo-box__stage {
  min-block-size: auto;
  background: transparent;
}

.doc-demo-box.is-bare .doc-demo-box__stage.is-padded :deep(.doc-demo-box__provider) {
  padding: 0;
}

.doc-demo-box__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.doc-demo-box__bar {
  min-block-size: var(--space-32);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
}

.doc-demo-box__title {
  margin: 0;
  min-inline-size: 0;
  flex: 1 1 200px;
  color: var(--color-text-primary);
  font-family: var(--font-family-heading);
  font-size: var(--font-heading-h3-size);
  font-weight: var(--font-weight-semibold);
  line-height: var(--font-heading-h3-line-height);
  letter-spacing: var(--font-tracking-display);
  text-wrap: balance;
  scroll-margin-top: var(--space-24);
}

.doc-demo-box__spacer {
  flex: 1 1 auto;
}

.doc-demo-box__description {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-text-md-line-height);
}

.doc-demo-box__actions {
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
  flex: 0 0 auto;
}

.doc-demo-box__tool.is-active {
  --vis-button-bg: var(--color-fg-brand-subtle);
  --vis-button-fg: var(--color-fg-brand-primary);
}

.doc-demo-box__tool.is-active :deep(.vis-button__icon) {
  color: currentColor;
}

.doc-demo-box__tool.is-spinning :deep(.vis-icon) {
  animation: doc-demo-spin var(--duration-considered) var(--ease-standard);
}

.doc-demo-box__segmented {
  flex: 0 0 auto;
}

.doc-demo-box__card {
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-default-xs);
  overflow: hidden;
  transition:
    background-color var(--duration-standard) var(--ease-standard),
    border-color var(--duration-standard) var(--ease-standard),
    color var(--duration-standard) var(--ease-standard);
}

.doc-demo-box:not(.is-spec):not(.is-bare) .doc-demo-box__card {
  min-block-size: var(--doc-demo-code-height, var(--doc-demo-height, 420px));
}

.doc-demo-box__stage {
  position: relative;
  min-inline-size: 0;
  min-block-size: var(--doc-demo-height, 420px);
  display: flex;
  flex-direction: column;
  color: var(--color-text-primary);
}

.doc-demo-box__stage.surface-canvas,
.doc-demo-box__stage.surface-secondary {
  background: var(--color-bg-surface);
}

.doc-demo-box__stage.surface-dots {
  background-color: var(--color-bg-canvas);
  background-image: radial-gradient(
    color-mix(in oklab, var(--color-border-strong) 55%, transparent) 1px,
    transparent 1px
  );
  background-size: 16px 16px;
}

.doc-demo-box__stage :deep(.doc-demo-box__provider) {
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  flex: 1 0 auto;
  min-block-size: var(--doc-demo-height, 420px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: transparent;
}

.doc-demo-box__stage.is-padded :deep(.doc-demo-box__provider) {
  padding: var(--space-32) var(--space-24);
}

.doc-demo-box__stage:not(.is-padded) :deep(.doc-demo-box__provider) {
  justify-content: flex-start;
}

.doc-demo-box__stage.align-top :deep(.doc-demo-box__provider) {
  justify-content: flex-start;
}

.doc-demo-box__stage.align-center :deep(.doc-demo-box__provider) {
  align-items: center;
  justify-content: center;
}

.doc-demo-box__error {
  margin: 0;
  color: var(--color-text-danger-primary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.doc-demo-box__code {
  position: relative;
  min-inline-size: 0;
  min-block-size: var(--doc-demo-code-height, var(--doc-demo-height, 420px));
  display: flex;
  flex-direction: column;
  background: var(--color-bg-primary);
}

.doc-demo-box__code-viewport {
  min-inline-size: 0;
  overflow: hidden;
  transition: max-block-size var(--duration-considered) var(--ease-standard);
}

.doc-demo-box__code.is-collapsed .doc-demo-box__code-viewport {
  max-block-size: var(--doc-demo-code-height, 360px);
}

.doc-demo-box__code-content {
  min-inline-size: 0;
}

.doc-demo-box__code.is-collapsible .doc-demo-box__code-content {
  padding-block-end: 72px;
}

.doc-demo-box .doc-demo-box__code :deep(.vis-code-block) {
  max-inline-size: none;
  max-width: none;
  margin: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.doc-demo-box__code-footer {
  position: absolute;
  inset-inline: 0;
  inset-block-end: 0;
  z-index: 2;
  box-sizing: border-box;
  inline-size: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-40) var(--space-16) var(--space-16);
  background: linear-gradient(
    to bottom,
    transparent 0%,
    color-mix(in oklab, var(--color-bg-primary) 88%, transparent) 46%,
    var(--color-bg-primary) 78%
  );
  pointer-events: none;
}

.doc-demo-box__code-toggle {
  pointer-events: auto;
  filter: drop-shadow(0 1px 2px var(--color-effect-shadow-grey));
}

.doc-demo-view-enter-active {
  transition:
    opacity var(--duration-fast) var(--ease-enter),
    transform var(--duration-fast) var(--ease-enter);
}

.doc-demo-view-leave-active {
  transition:
    opacity var(--duration-fast) var(--ease-exit),
    transform var(--duration-fast) var(--ease-exit);
}

.doc-demo-view-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.doc-demo-view-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@keyframes doc-demo-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .doc-demo-box__card,
  .doc-demo-box__code-viewport,
  .doc-demo-view-enter-active,
  .doc-demo-view-leave-active {
    transition: none;
  }

  .doc-demo-view-enter-from,
  .doc-demo-view-leave-to {
    transform: none;
  }

  .doc-demo-box__tool.is-spinning :deep(.vis-icon) {
    animation: none;
  }
}
</style>
