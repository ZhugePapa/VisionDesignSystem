<script setup lang="ts">
import DocKbd from './DocKbd.vue'

export interface DocKeyboardInteractionItem {
  /**
   * 触发按键定义：外层数组代表「或」关系的多个可选按键，内层数组代表「+」组合键。
   * 例如：[['Tab'], ['Shift', 'Tab']] -> [Tab] 或 [Shift] + [Tab]
   */
  keys: string[][]
  /** 该按键对应的交互行为说明 */
  description: string
}

defineOptions({
  name: 'DocKeyboardInteractions',
})

withDefaults(
  defineProps<{
    items: DocKeyboardInteractionItem[]
    ariaLabel?: string
  }>(),
  {
    ariaLabel: '键盘操作说明',
  },
)
</script>

<template>
  <div class="doc-kbd-list" role="region" :aria-label="ariaLabel">
    <dl class="doc-kbd-list__dl">
      <div
        v-for="(item, rowIndex) in items"
        :key="rowIndex"
        class="doc-kbd-list__row"
      >
        <dt class="doc-kbd-list__keys">
          <template v-for="(combo, comboIndex) in item.keys" :key="comboIndex">
            <span v-if="comboIndex > 0" class="doc-kbd-list__sep" aria-hidden="true">/</span>
            <span class="doc-kbd-list__combo">
              <template v-for="(keyName, keyIndex) in combo" :key="keyIndex">
                <span v-if="keyIndex > 0" class="doc-kbd-list__plus" aria-hidden="true">+</span>
                <DocKbd>{{ keyName }}</DocKbd>
              </template>
            </span>
          </template>
        </dt>
        <dd class="doc-kbd-list__desc">{{ item.description }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.doc-kbd-list {
  box-sizing: border-box;
  inline-size: 100%;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-default-xs);
  overflow: hidden;
}

.doc-kbd-list__dl {
  margin: 0;
  padding: 0;
}

.doc-kbd-list__row {
  box-sizing: border-box;
  padding: var(--space-16) var(--space-20);
  border-block-end: 1px solid var(--color-border-default);
  display: grid;
  grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
  align-items: center;
  gap: var(--space-16);
}

.doc-kbd-list__row:last-child {
  border-block-end: 0;
}

.doc-kbd-list__keys {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-6);
}

.doc-kbd-list__combo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
}

.doc-kbd-list__sep,
.doc-kbd-list__plus {
  color: var(--color-text-tertiary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
  user-select: none;
}

.doc-kbd-list__desc {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-text-md-line-height);
}

@media (max-width: 720px) {
  .doc-kbd-list__row {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-8);
  }
}
</style>
