<script setup lang="ts">
import { ref } from 'vue'

import VisButton from '../../components/button/VisButton.vue'
import VisCard from '../../components/card/VisCard.vue'
import VisCodeBlock from '../../components/code-block/VisCodeBlock.vue'
import VisDivider from '../../components/divider/VisDivider.vue'

withDefaults(
  defineProps<{
    title: string
    description?: string
    code?: string
    codeLanguage?: string
    stageSurface?: 'canvas' | 'secondary'
    stageAlign?: 'stretch' | 'center'
    stagePadded?: boolean
  }>(),
  {
    description: undefined,
    code: undefined,
    codeLanguage: 'html',
    stageSurface: 'canvas',
    stageAlign: 'stretch',
    stagePadded: true,
  },
)

const codeVisible = ref(false)
</script>

<template>
  <VisCard class="demo-showcase-card" :interactive="false" :show-action="false">
    <header class="demo-showcase-card__header">
      <div class="demo-showcase-card__heading">
        <h3 class="demo-showcase-card__title">{{ title }}</h3>
        <p v-if="description" class="demo-showcase-card__description">{{ description }}</p>
      </div>

      <div v-if="$slots.extra || code" class="demo-showcase-card__extra">
        <slot name="extra" />
        <VisButton
          v-if="code"
          variant="text"
          size="sm"
          prefix
          icon-name="code-02"
          @click="codeVisible = !codeVisible"
        >
          {{ codeVisible ? '收起代码' : '查看代码' }}
        </VisButton>
      </div>
    </header>

    <VisDivider />

    <div
      class="demo-showcase-card__stage"
      :class="[
        `surface-${stageSurface}`,
        `align-${stageAlign}`,
        { 'is-padded': stagePadded },
      ]"
    >
      <slot />
    </div>

    <template v-if="$slots.controls">
      <VisDivider />
      <div class="demo-showcase-card__controls">
        <slot name="controls" />
      </div>
    </template>

    <template v-if="code && codeVisible">
      <VisDivider />
      <div class="demo-showcase-card__code">
        <VisCodeBlock
          :code="code"
          :language="codeLanguage"
          auto-height
          :heading="false"
          copy
        />
      </div>
    </template>
  </VisCard>
</template>

<style scoped>
.demo-showcase-card {
  inline-size: 100%;
  overflow: visible;
  border-radius: var(--radius-md);
  box-shadow: none;
}

.demo-showcase-card :deep(.vis-card__body) {
  overflow: visible;
}

.demo-showcase-card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-12) var(--space-16);
  padding: var(--space-16) var(--space-20);
}

.demo-showcase-card__heading {
  min-inline-size: 0;
  flex: 1 1 260px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.demo-showcase-card__title {
  margin: 0;
  color: var(--color-text-primary);
  font-size: var(--font-text-lg-size);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-text-lg-line-height);
}

.demo-showcase-card__description {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.demo-showcase-card__extra {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
  flex: 0 0 auto;
}

.demo-showcase-card__stage {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
}

.demo-showcase-card__stage.is-padded {
  padding: var(--space-24) var(--space-20);
}

.demo-showcase-card__stage.surface-canvas {
  background: var(--color-bg-surface);
}

.demo-showcase-card__stage.surface-secondary {
  background: var(--color-bg-secondary);
}

.demo-showcase-card__stage.align-center {
  align-items: center;
  justify-content: center;
  min-block-size: 132px;
}

.demo-showcase-card__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-12) var(--space-24);
  padding: var(--space-16) var(--space-20);
  background: var(--color-bg-primary);
  border-end-start-radius: var(--radius-md);
  border-end-end-radius: var(--radius-md);
}

.demo-showcase-card__code {
  padding: var(--space-16) var(--space-20);
  background: var(--color-bg-primary);
  border-end-start-radius: var(--radius-md);
  border-end-end-radius: var(--radius-md);
}

.demo-showcase-card__code :deep(.vis-code-block) {
  max-inline-size: none;
}
</style>
