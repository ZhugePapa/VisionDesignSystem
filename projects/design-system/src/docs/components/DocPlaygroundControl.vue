<script setup lang="ts">
defineOptions({
  name: 'DocPlaygroundControl',
})

defineProps<{
  label: string
}>()
</script>

<template>
  <div class="doc-playground-control">
    <span class="doc-playground-control__label">{{ label }}</span>
    <slot />
  </div>
</template>

<style scoped>
.doc-playground-control {
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
  color: var(--color-text-tertiary);
  font-size: var(--font-text-md-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-text-md-line-height);
  white-space: nowrap;
}

.doc-playground-control__label {
  flex: 0 0 auto;
}
</style>
