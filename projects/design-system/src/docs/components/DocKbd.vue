<script setup lang="ts">
/**
 * 文档站临时键盘键帽组件。
 * TODO: 设计系统后续新增本地 Kbd 组件后，直接在此处替换即可全局生效。
 */
defineOptions({
  name: 'DocKbd',
})
</script>

<template>
  <kbd class="doc-kbd"><slot /></kbd>
</template>

<style scoped>
.doc-kbd {
  box-sizing: border-box;
  min-inline-size: var(--space-24);
  min-block-size: 26px;
  padding: 2px var(--space-8);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  box-shadow:
    inset 0 -1px 0 var(--color-border-default),
    var(--shadow-default-xs);
  font-family: var(--font-family-text);
  font-size: var(--font-text-sm-size);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-text-sm-line-height);
  white-space: nowrap;
  user-select: none;
}
</style>
