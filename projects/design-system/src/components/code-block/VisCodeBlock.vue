<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { VisButton } from '../button'
import { highlightCodeLines } from '../markdown/syntax-highlight'
import { VisScrollShadow } from '../scroll-shadow'

export type VisCodeBlockType = 'default' | 'show_more'
export type VisCodeBlockSize = 'sm' | 'md'

const props = withDefaults(
  defineProps<{
    type?: VisCodeBlockType
    size?: VisCodeBlockSize
    collapsed?: boolean
    autoHeight?: boolean
    heading?: boolean
    copy?: boolean
    language?: string
    code?: string
  }>(),
  {
    type: 'default',
    size: 'md',
    collapsed: false,
    autoHeight: false,
    heading: false,
    copy: true,
    language: 'Javascript',
    code: '',
  },
)

const isCollapsed = ref(props.collapsed)

watch(
  () => props.collapsed,
  (nextCollapsed) => {
    isCollapsed.value = nextCollapsed
  },
)

function toggleCollapsed(): void {
  isCollapsed.value = !isCollapsed.value
}

const isShowMore = computed(() => props.type === 'show_more')
const isCollapsedVariant = computed(() => isShowMore.value && isCollapsed.value)

const containerHeight = computed<string>(() => {
  if (props.autoHeight) return 'auto'
  if (!isShowMore.value) return '264px'
  if (!isCollapsed.value) return '854px'
  return '400px'
})

const codeIsScrollable = computed(() => isShowMore.value)

/* ------------------------------------------------------------------ */
/* Syntax highlighting (unified engine shared with VisMarkdown)        */
/* ------------------------------------------------------------------ */

const codeLines = computed(() => highlightCodeLines(props.code ?? '', props.language))

/* ------------------------------------------------------------------ */
/* Copy to clipboard                                                   */
/* ------------------------------------------------------------------ */

const copyStatus = ref<'idle' | 'success' | 'error'>('idle')
let copyResetTimer: ReturnType<typeof setTimeout> | undefined

function setCopyStatus(status: 'success' | 'error'): void {
  copyStatus.value = status
  if (copyResetTimer) clearTimeout(copyResetTimer)
  copyResetTimer = setTimeout(() => {
    copyStatus.value = 'idle'
    copyResetTimer = undefined
  }, 2000)
}

async function copyCode(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.code)
    setCopyStatus('success')
  } catch {
    setCopyStatus('error')
  }
}

onBeforeUnmount(() => {
  if (copyResetTimer) clearTimeout(copyResetTimer)
})

defineOptions({ name: 'VisCodeBlock' })
</script>

<template>
  <div
    class="vis-code-block"
    :class="[`type-${type}`, `size-${size}`, { 'is-collapsed': isCollapsedVariant, 'is-expanded': !isCollapsedVariant }]"
    :data-state="isCollapsed ? 'closed' : 'open'"
    :style="{ height: containerHeight }"
  >
    <p v-if="heading" class="vis-code-block__heading">{{ language }}</p>

    <!-- Code area: VisScrollShadow when fixed-height, plain div when auto -->
    <VisScrollShadow
      v-if="codeIsScrollable"
      variant="primary"
      :size="60"
      class="vis-code-block__code vis-code-block__code--scroll"
    >
      <pre
        class="vis-code-block__pre"
        tabindex="0"
        :aria-label="`${language || '源码'}代码块`"
      ><code><span
        v-for="(line, i) in codeLines"
        :key="i"
        class="vis-code-block__line"
      ><span
          v-for="(token, j) in line"
          :key="j"
          :class="`tok-${token.kind}`"
        >{{ token.value }}</span></span></code></pre>
    </VisScrollShadow>

    <div v-else class="vis-code-block__code vis-code-block__code--auto">
      <pre
        class="vis-code-block__pre"
        tabindex="0"
        :aria-label="`${language || '源码'}代码块`"
      ><code><span
        v-for="(line, i) in codeLines"
        :key="i"
        class="vis-code-block__line"
      ><span
          v-for="(token, j) in line"
          :key="j"
          :class="`tok-${token.kind}`"
        >{{ token.value }}</span></span></code></pre>
    </div>

    <!-- Copy button (absolute top-right) -->
    <div v-if="copy" class="vis-code-block__copy">
      <VisButton
        class="vis-code-block__copy-button"
        variant="text"
        size="md"
        icon-only
        icon-name="copy-05"
        :label="copyStatus === 'success' ? '已复制' : copyStatus === 'error' ? '复制失败' : '复制'"
        @click="copyCode"
      />
    </div>

    <!-- Collapse / expand toggle (absolute bottom-center, show_more only) -->
    <div v-if="isShowMore && copy" class="vis-code-block__toggle">
      <VisButton
        variant="secondary"
        prefix
        :icon-name="isCollapsed ? 'chevron-down-double' : 'chevron-up-double'"
        :label="isCollapsed ? '查看更多' : '收起更多'"
        :aria-expanded="!isCollapsed"
        @click="toggleCollapsed"
      >
        {{ isCollapsed ? '查看更多' : '收起更多' }}
      </VisButton>
    </div>
  </div>
</template>

<style scoped>
.vis-code-block {
  --vis-code-font-size: var(--font-code-md-size);
  --vis-code-line-height: var(--font-code-md-line-height);

  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-12);
  padding: var(--space-16);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  overflow: clip;
  width: 100%;
  max-width: 900px;
}

.vis-code-block.size-sm {
  --vis-code-font-size: var(--font-code-sm-size);
  --vis-code-line-height: var(--font-code-sm-line-height);
}

/* ---------- Heading ---------- */
.vis-code-block__heading {
  margin: 0;
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  color: var(--color-text-tertiary);
  white-space: nowrap;
  flex-shrink: 0;
}

/* ---------- Code area ---------- */
.vis-code-block__code {
  position: relative;
  width: 100%;
  min-width: 0;
}

.vis-code-block__code--scroll {
  flex: 1 0 0;
  min-height: 1px;
}

.vis-code-block__code--auto {
  flex-shrink: 0;
}

.vis-code-block__pre {
  margin: 0;
  border-radius: var(--radius-sm);
  font-family: var(--font-family-mono);
  font-size: var(--vis-code-font-size);
  line-height: var(--vis-code-line-height);
  font-variant-ligatures: none;
  color: var(--color-text-secondary);
  white-space: pre-wrap;
  word-break: break-word;
}

.vis-code-block__pre:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: -2px;
}

.vis-code-block__line {
  display: block;
}

/* ---------- Syntax highlight tokens ---------- */
.tok-keyword { color: var(--color-syntax-keyword); }
.tok-type { color: var(--color-syntax-type); }
.tok-number { color: var(--color-syntax-constant); }
.tok-comment { color: var(--color-syntax-comment); font-style: italic; }
.tok-operator { color: var(--color-syntax-default); }
.tok-string { color: var(--color-syntax-string); }
.tok-constant { color: var(--color-syntax-constant); }
.tok-function { color: var(--color-syntax-entity); }
.tok-property { color: var(--color-syntax-variable); }
.tok-variable { color: var(--color-syntax-variable); }
.tok-builtin { color: var(--color-syntax-constant); }
.tok-tag { color: var(--color-syntax-tag); }
.tok-attribute { color: var(--color-syntax-variable); }
.tok-punctuation { color: var(--color-syntax-default); }
.tok-plain { color: var(--color-syntax-default); }

/* ---------- Copy button ---------- */
.vis-code-block__copy {
  position: absolute;
  top: 9px;
  right: 9px;
  z-index: 2;
  inline-size: var(--space-32);
  block-size: var(--space-32);
  display: flex;
  align-items: center;
  justify-content: center;
}

.vis-code-block__copy :deep(.vis-button.vis-code-block__copy-button) {
  --vis-button-fg: var(--color-fg-tertiary);
  --vis-button-height: var(--space-32);
  --vis-button-icon-size: var(--space-16);

  inline-size: var(--space-32);
  block-size: var(--space-32);
}

/* ---------- Toggle button ---------- */
.vis-code-block__toggle {
  position: absolute;
  bottom: 11px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  filter: drop-shadow(0 1px 1px var(--color-effect-shadow-grey));
}
</style>
