<script setup lang="ts">
import { computed, provide } from 'vue'
import { ElConfigProvider } from 'element-plus'

import { visionConfigKey } from './config-provider.context'
import type { ResolvedVisConfig, VisConfigProviderProps } from './config-provider.types'

defineOptions({
  name: 'VisConfigProvider',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<VisConfigProviderProps>(), {
  namespace: 'vis-el',
  zIndex: 3000,
  locale: undefined,
  theme: 'light',
  density: 'default',
  teleportTo: 'body',
})

const resolvedConfig = computed<ResolvedVisConfig>(() => ({
  namespace: props.namespace,
  zIndex: props.zIndex,
  teleportTo: props.teleportTo,
  theme: props.theme,
  density: props.density,
}))

provide(visionConfigKey, resolvedConfig)
</script>

<template>
  <ElConfigProvider :namespace="namespace" :z-index="zIndex" :locale="locale">
    <div v-bind="$attrs" class="vision-theme" :data-theme="theme" :data-density="density">
      <slot />
    </div>
  </ElConfigProvider>
</template>
