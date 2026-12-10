<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { CSSProperties } from 'vue'

import {
  VisCodeBlock,
  VisTabs,
  type VisTabsItem,
  type VisTabsValue,
} from '../../index'

export interface DocUsageTabItem {
  value: string
  label: string
  code: string
  language?: string
}

defineOptions({
  name: 'DocUsageTabs',
})

const props = withDefaults(
  defineProps<{
    tabs: DocUsageTabItem[]
    ariaLabel?: string
  }>(),
  {
    ariaLabel: '用例方式切换',
  },
)

const activeTab = ref<string>(props.tabs[0]?.value ?? '')
const viewportRef = ref<HTMLElement | null>(null)
const panelRefs = new Map<string, HTMLElement>()
const animatedHeight = ref<number | null>(null)

let heightCleanupTimer: ReturnType<typeof setTimeout> | undefined

const tabItems = computed<VisTabsItem[]>(() =>
  props.tabs.map((tab) => ({
    value: tab.value,
    label: tab.label,
  })),
)

const viewportStyle = computed<CSSProperties>(() =>
  animatedHeight.value === null ? {} : { blockSize: `${animatedHeight.value}px` },
)

function setPanelRef(key: string, el: unknown): void {
  if (el instanceof HTMLElement) {
    panelRefs.set(key, el)
  } else {
    panelRefs.delete(key)
  }
}

async function handleTabChange(value: VisTabsValue): Promise<void> {
  const nextValue = String(value)
  if (!props.tabs.some((tab) => tab.value === nextValue) || nextValue === activeTab.value) {
    return
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion || !viewportRef.value) {
    activeTab.value = nextValue
    animatedHeight.value = null
    return
  }

  if (heightCleanupTimer) {
    clearTimeout(heightCleanupTimer)
    heightCleanupTimer = undefined
  }

  const fromHeight = Math.round(viewportRef.value.getBoundingClientRect().height)
  animatedHeight.value = fromHeight
  activeTab.value = nextValue

  await nextTick()
  const targetEl = panelRefs.get(nextValue)
  if (!targetEl) {
    animatedHeight.value = null
    return
  }

  // 强制回流以确保浏览器从旧高度启动过渡
  void viewportRef.value.offsetHeight
  animatedHeight.value = Math.round(targetEl.getBoundingClientRect().height)

  heightCleanupTimer = setTimeout(() => {
    animatedHeight.value = null
    heightCleanupTimer = undefined
  }, 320)
}

onBeforeUnmount(() => {
  if (heightCleanupTimer) {
    clearTimeout(heightCleanupTimer)
  }
})
</script>

<template>
  <div class="doc-usage-tabs">
    <VisTabs
      :model-value="activeTab"
      :items="tabItems"
      align="horizontal"
      :aria-label="ariaLabel"
      @update:model-value="handleTabChange"
    />

    <div
      ref="viewportRef"
      class="doc-usage-tabs__viewport"
      :style="viewportStyle"
    >
      <div
        v-for="tab in tabs"
        :key="tab.value"
        :ref="(el) => setPanelRef(tab.value, el)"
        class="doc-usage-tabs__panel"
        :class="{ 'is-active': activeTab === tab.value }"
        :aria-hidden="activeTab === tab.value ? undefined : 'true'"
        :inert="activeTab === tab.value ? undefined : true"
      >
        <VisCodeBlock
          class="doc-usage-tabs__code"
          :code="tab.code"
          :language="tab.language ?? 'vue'"
          auto-height
          heading
          copy
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.doc-usage-tabs {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.doc-usage-tabs__viewport {
  position: relative;
  overflow: hidden;
  transition: block-size var(--duration-considered) var(--ease-standard);
}

.doc-usage-tabs__panel {
  position: absolute;
  inset: 0 0 auto 0;
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(4px);
  transition:
    opacity var(--duration-fast) var(--ease-exit),
    transform var(--duration-fast) var(--ease-exit),
    visibility 0ms linear var(--duration-fast);
}

.doc-usage-tabs__panel.is-active {
  position: relative;
  z-index: 1;
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
  transition:
    opacity var(--duration-standard) var(--ease-enter),
    transform var(--duration-standard) var(--ease-enter),
    visibility 0ms linear 0ms;
}

.doc-usage-tabs__code {
  margin: 0;
}

@media (prefers-reduced-motion: reduce) {
  .doc-usage-tabs__viewport,
  .doc-usage-tabs__panel,
  .doc-usage-tabs__panel.is-active {
    transition: none;
  }

  .doc-usage-tabs__panel {
    transform: none;
  }
}
</style>
