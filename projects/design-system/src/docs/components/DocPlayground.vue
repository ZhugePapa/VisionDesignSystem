<script setup lang="ts">
import { computed, useSlots } from 'vue'

defineOptions({
  name: 'DocPlayground',
})

const props = withDefaults(
  defineProps<{
    /** 舞台内演示组件的最大宽度（px 数值或 CSS 长度；传入 'none' 铺满） */
    maxWidth?: number | string
    /** 舞台区域是否保留默认内边距 */
    padded?: boolean
    /** 舞台内部垂直对齐方式 */
    align?: 'center' | 'start'
  }>(),
  {
    maxWidth: 680,
    padded: true,
    align: 'center',
  },
)

const slots = useSlots()
const hasControls = computed(() => Boolean(slots.controls))

const stageInnerStyle = computed<Record<string, string>>(() => {
  if (props.maxWidth === 'none') {
    return { maxInlineSize: 'none' }
  }
  if (typeof props.maxWidth === 'number' && Number.isFinite(props.maxWidth)) {
    return { maxInlineSize: `${props.maxWidth}px` }
  }
  const raw = String(props.maxWidth ?? '').trim()
  if (!raw) return { maxInlineSize: '680px' }
  return { maxInlineSize: /^\d+(?:\.\d+)?$/.test(raw) ? `${raw}px` : raw }
})
</script>

<template>
  <div class="doc-playground">
    <div v-if="hasControls" class="doc-playground__controls">
      <slot name="controls" />
    </div>

    <div
      class="doc-playground__stage"
      :class="[`align-${align}`, { 'is-padded': padded }]"
    >
      <div class="doc-playground__stage-inner" :style="stageInnerStyle">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.doc-playground {
  inline-size: 100%;
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
}

.doc-playground__controls {
  flex: 0 0 auto;
  border-block-end: 1px solid var(--color-border-default);
  padding: var(--space-12) var(--space-20);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-12) var(--space-20);
  background: var(--color-bg-surface);
}

.doc-playground__stage {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
}

.doc-playground__stage.align-center {
  justify-content: center;
}

.doc-playground__stage.align-start {
  justify-content: flex-start;
}

.doc-playground__stage-inner {
  box-sizing: border-box;
  inline-size: 100%;
  margin-inline: auto;
}

.doc-playground__stage.is-padded .doc-playground__stage-inner {
  padding: var(--space-32) var(--space-24);
}
</style>
