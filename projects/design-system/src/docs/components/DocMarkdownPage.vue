<script setup lang="ts">
import { computed, provide } from 'vue'

import { ChevronLeftIcon } from '../../components/icons/generated/icons/ChevronLeftIcon'
import { ChevronRightIcon } from '../../components/icons/generated/icons/ChevronRightIcon'
import { VisMarkdown, type VisMarkdownComponentMap } from '../../components/markdown'
import { docPageContextKey, type DocApiSection } from '../doc-context'
import { normalizeDocMarkdown, parseDocFrontmatter } from '../doc-markdown'
import type { DemoPage, DemoPageId } from '../demo-pages'
import DocApiTable from './DocApiTable.vue'
import DocCallout from './DocCallout.vue'
import DocDemoBox from './DocDemoBox.vue'

defineOptions({ name: 'DocMarkdownPage' })

const props = withDefaults(
  defineProps<{
    pageId: DemoPageId
    fallbackTitle: string
    fallbackSubtitle?: string
    source: string
    theme: 'light' | 'dark'
    visionApiSections: DocApiSection[]
    elementApiSections: DocApiSection[]
    prevPage?: DemoPage | null
    nextPage?: DemoPage | null
  }>(),
  {
    fallbackSubtitle: '',
    prevPage: null,
    nextPage: null,
  },
)

const emit = defineEmits<{
  navigate: [pageId: DemoPageId]
}>()

const parsedDoc = computed(() => parseDocFrontmatter(props.source))
const normalizedBody = computed(() => normalizeDocMarkdown(parsedDoc.value.body))

const pageTitle = computed(() => parsedDoc.value.meta.title ?? props.fallbackTitle)
const pageSubtitle = computed(() => parsedDoc.value.meta.subtitle ?? props.fallbackSubtitle)
const pageDescription = computed(() => parsedDoc.value.meta.description ?? '')

const docComponents: VisMarkdownComponentMap = {
  'doc-demo': DocDemoBox,
  'doc-api': DocApiTable,
  'doc-note': DocCallout,
}

const docCustomTags = ['doc-demo', 'doc-api', 'doc-note']
const docPurifyConfig = {
  ADD_ATTR: [
    'name',
    'code-name',
    'title',
    'description',
    'surface',
    'align',
    'padded',
    'resettable',
    'height',
    'code-collapsed-height',
    'code-language',
    'tone',
    'scope',
    'id',
  ],
}

provide(docPageContextKey, {
  pageId: computed(() => props.pageId),
  theme: computed(() => props.theme),
  visionApiSections: computed(() => props.visionApiSections),
  elementApiSections: computed(() => props.elementApiSections),
})
</script>

<template>
  <div :key="pageId" class="doc-md-page">
    <header class="doc-md-page__header">
      <h1 class="doc-md-page__title">
        {{ pageSubtitle ? `${pageTitle} ${pageSubtitle}` : pageTitle }}
      </h1>
      <p v-if="pageDescription" class="doc-md-page__lede">
        {{ pageDescription }}
      </p>
    </header>

    <div class="doc-md-page__body">
      <VisMarkdown
        :content="normalizedBody"
        :theme="theme"
        :custom-tags="docCustomTags"
        :components="docComponents"
        :dompurify-config="docPurifyConfig"
        open-links-in-new-tab
      />
    </div>

    <nav v-if="prevPage || nextPage" class="doc-md-page__pager" aria-label="组件页翻页导航">
      <button
        v-if="prevPage"
        type="button"
        class="doc-md-page__pager-link"
        @click="emit('navigate', prevPage.id)"
      >
        <span class="doc-md-page__pager-label">
          <ChevronLeftIcon :size="16" decorative />
          上一篇
        </span>
        <strong class="doc-md-page__pager-title">
          {{ prevPage.title }}
          <span v-if="prevPage.subtitle">{{ prevPage.subtitle }}</span>
        </strong>
      </button>
      <span v-else />

      <button
        v-if="nextPage"
        type="button"
        class="doc-md-page__pager-link is-next"
        @click="emit('navigate', nextPage.id)"
      >
        <span class="doc-md-page__pager-label">
          下一篇
          <ChevronRightIcon :size="16" decorative />
        </span>
        <strong class="doc-md-page__pager-title">
          {{ nextPage.title }}
          <span v-if="nextPage.subtitle">{{ nextPage.subtitle }}</span>
        </strong>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.doc-md-page {
  inline-size: 100%;
  max-inline-size: var(--vis-content-width, 1000px);
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-40);
  animation: doc-md-enter var(--duration-considered) var(--ease-enter);
}

.doc-md-page__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.doc-md-page__title {
  margin: 0;
  color: var(--color-text-primary);
  font-family: var(--font-family-heading);
  font-size: var(--font-heading-h1-size);
  font-weight: 500;
  line-height: var(--font-heading-h1-line-height);
  letter-spacing: var(--font-tracking-display);
  text-wrap: balance;
}

.doc-md-page__lede {
  margin: 0;
  color: var(--color-text-secondary);
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  font-weight: 400;
  line-height: var(--font-text-md-line-height);
}

/* 文档文章正文排版（固定 1000px 内容宽度与 40px 章节节奏） */
.doc-md-page__body {
  min-inline-size: 0;
}

.doc-md-page__body :deep(.vis-markdown) {
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  color: var(--color-text-secondary);
}

.doc-md-page__body :deep(.vis-markdown > .doc-md-block) {
  inline-size: 100%;
  max-inline-size: none;
  min-inline-size: 0;
  margin-block-start: var(--space-40);
}

.doc-md-page__body :deep(.vis-markdown > .doc-md-block:first-child) {
  margin-block-start: 0;
}

.doc-md-page__body :deep(.vis-markdown > h2 + .doc-md-block),
.doc-md-page__body :deep(.vis-markdown > h3 + .doc-md-block),
.doc-md-page__body :deep(.vis-markdown > p + .doc-md-block) {
  margin-block-start: var(--space-12);
}

.doc-md-page__body :deep(.vis-markdown > h2) {
  margin: var(--space-40) 0 var(--space-12);
  scroll-margin-top: var(--space-24);
}

.doc-md-page__body :deep(.vis-markdown > h2:first-child) {
  margin-block-start: 0;
}

.doc-md-page__body :deep(.vis-markdown > h3) {
  margin: var(--space-24) 0 var(--space-8);
  scroll-margin-top: var(--space-24);
}

.doc-md-page__body :deep(.vis-markdown > p) {
  margin: 0 0 var(--space-12);
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.doc-md-page__body :deep(.vis-markdown > p:has(.doc-demo-box, .doc-api, .doc-callout)) {
  max-inline-size: none;
  margin: 0;
}

.doc-md-page__body :deep(.vis-markdown > ul),
.doc-md-page__body :deep(.vis-markdown > ol) {
  margin: 0 0 var(--space-12);
  padding-inline-start: var(--space-20);
  color: var(--color-text-secondary);
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.doc-md-page__body :deep(.vis-markdown > ul li),
.doc-md-page__body :deep(.vis-markdown > ol li) {
  line-height: var(--font-text-md-line-height);
}

.doc-md-page__body :deep(.vis-markdown .vis-code-block) {
  margin: 0;
  max-inline-size: none;
  max-width: none;
}

/* 底部上一篇 / 下一篇翻页导航 */
.doc-md-page__pager {
  border-block-start: 1px solid var(--color-border-default);
  padding-block-start: var(--space-24);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-12);
}

.doc-md-page__pager-link {
  box-sizing: border-box;
  min-inline-size: 0;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  padding: var(--space-12) var(--space-16);
  display: grid;
  gap: var(--space-4);
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  font: inherit;
  text-align: start;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color var(--duration-fast) var(--ease-standard),
    background-color var(--duration-fast) var(--ease-standard);
}

.doc-md-page__pager-link.is-next {
  justify-items: end;
  text-align: end;
}

.doc-md-page__pager-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--color-text-tertiary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.doc-md-page__pager-title {
  min-inline-size: 0;
  max-inline-size: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--font-text-md-size);
  font-weight: 500;
  line-height: var(--font-text-md-line-height);
}

.doc-md-page__pager-title span {
  margin-inline-start: var(--space-6);
  color: var(--color-text-tertiary);
  font-weight: 400;
}

@media (hover: hover) and (pointer: fine) {
  .doc-md-page__pager-link:hover {
    border-color: var(--color-border-strong);
    background: var(--color-bg-primary);
  }
}

.doc-md-page__pager-link:active {
  background: var(--color-bg-secondary);
}

.doc-md-page__pager-link:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: var(--focus-outline-offset);
}

@media (max-width: 640px) {
  .doc-md-page__pager {
    grid-template-columns: minmax(0, 1fr);
  }

  .doc-md-page__pager > span:empty {
    display: none;
  }
}

@keyframes doc-md-enter {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .doc-md-page {
    animation: none;
  }

  .doc-md-page__pager-link {
    transition: none;
  }
}
</style>
