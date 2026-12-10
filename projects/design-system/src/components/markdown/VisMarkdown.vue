<script lang="ts">
import DOMPurify, { type Config as DOMPurifyConfig } from 'dompurify'
import { Marked, type MarkedExtension } from 'marked'
import {
  computed,
  defineComponent,
  h,
  Text,
  type Component,
  type PropType,
  type VNodeChild,
} from 'vue'

import VisCodeBlock from '../code-block/VisCodeBlock.vue'
import type { VisAiStatus } from '../../styles/state.types'
import { highlightCode } from './syntax-highlight'

export type VisMarkdownTheme = 'light' | 'dark'
export type VisMarkdownStreamStatus = 'loading' | 'done'
export type VisMarkdownIncompleteType =
  | 'link'
  | 'image'
  | 'html'
  | 'emphasis'
  | 'list'
  | 'table'
  | 'inline-code'
  | 'code'

export interface VisMarkdownTailConfig {
  content?: string
  component?: Component
}

export interface VisMarkdownStreamingOption {
  hasNextChunk?: boolean
  enableAnimation?: boolean
  tail?: boolean | VisMarkdownTailConfig
  incompleteMarkdownComponentMap?: Partial<Record<VisMarkdownIncompleteType, string>>
}

export type VisMarkdownComponentMap = Record<string, Component | string>

interface PreparedMarkdown {
  source: string
  incompleteTypes: VisMarkdownIncompleteType[]
}

const placeholderTagByType: Record<VisMarkdownIncompleteType, string> = {
  link: 'vis-md-incomplete-link',
  image: 'vis-md-incomplete-image',
  html: 'vis-md-incomplete-html',
  emphasis: 'vis-md-incomplete-emphasis',
  list: 'vis-md-incomplete-list',
  table: 'vis-md-incomplete-table',
  'inline-code': 'vis-md-incomplete-inline-code',
  code: 'vis-md-incomplete-code',
}

const placeholderTypeByTag = Object.fromEntries(
  Object.entries(placeholderTagByType).map(([type, tag]) => [tag, type]),
) as Record<string, VisMarkdownIncompleteType>

function escapeHtml(source: string): string {
  return source
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function countMatches(source: string, pattern: RegExp): number {
  return source.match(pattern)?.length ?? 0
}

function buildPlaceholder(type: VisMarkdownIncompleteType, streaming: VisMarkdownStreamingOption): string {
  const tagName = streaming.incompleteMarkdownComponentMap?.[type] ?? placeholderTagByType[type]
  return `<${tagName}></${tagName}>`
}

function prepareStreamingMarkdown(
  source: string,
  streaming: VisMarkdownStreamingOption,
): PreparedMarkdown {
  if (!streaming.hasNextChunk) {
    return { source, incompleteTypes: [] }
  }

  let nextSource = source
  const incompleteTypes: VisMarkdownIncompleteType[] = []

  const addPlaceholder = (type: VisMarkdownIncompleteType): void => {
    if (!incompleteTypes.includes(type)) {
      incompleteTypes.push(type)
      nextSource = `${nextSource}\n\n${buildPlaceholder(type, streaming)}`
    }
  }

  const fenceMatches = nextSource.match(/(^|\n)(```|~~~)/g) ?? []
  if (fenceMatches.length % 2 === 1) {
    const lastFence = fenceMatches[fenceMatches.length - 1]
    const fence = lastFence.includes('~~~') ? '~~~' : '```'
    nextSource = `${nextSource}\n${fence}`
    addPlaceholder('code')
  }

  if (countMatches(nextSource, /(^|[^\\])`/g) % 2 === 1) {
    nextSource = `${nextSource}\``
    addPlaceholder('inline-code')
  }

  if (/!\[[^\]\n]*(?:\]\([^\)\n]*)?$/.test(nextSource)) {
    nextSource = nextSource.replace(/!\[[^\]\n]*(?:\]\([^\)\n]*)?$/, '')
    addPlaceholder('image')
  } else if (/(^|[^!])\[[^\]\n]*(?:\]\([^\)\n]*)?$/.test(nextSource)) {
    nextSource = nextSource.replace(/(^|[^!])\[[^\]\n]*(?:\]\([^\)\n]*)?$/, '$1')
    addPlaceholder('link')
  }

  if (/<[a-z][\w-]*(?:\s[^<>]*)?$/i.test(nextSource)) {
    nextSource = nextSource.replace(/<[a-z][\w-]*(?:\s[^<>]*)?$/i, '')
    addPlaceholder('html')
  }

  const lines = nextSource.trimEnd().split('\n')
  const lastLine = lines[lines.length - 1] ?? ''
  if (lastLine.includes('|') && !/^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lastLine)) {
    addPlaceholder('table')
  }

  return { source: nextSource, incompleteTypes }
}

function mergeSanitizeConfig(
  customTags: string[],
  config?: DOMPurifyConfig,
): DOMPurifyConfig {
  const defaultTags = Object.values(placeholderTagByType)
  const extraTags = Array.isArray(config?.ADD_TAGS) ? config.ADD_TAGS : []
  const extraAttrs = Array.isArray(config?.ADD_ATTR) ? config.ADD_ATTR : []

  return {
    ...config,
    ADD_TAGS: [...new Set([...defaultTags, ...customTags, ...extraTags])],
    ADD_ATTR: [...new Set(['target', 'rel', 'class', 'data-language', ...extraAttrs])],
  }
}

function attributesFor(element: Element): Record<string, string | boolean> {
  const attrs: Record<string, string | boolean> = {}

  for (const attribute of Array.from(element.attributes)) {
    if (attribute.name === 'class') {
      attrs.class = attribute.value
      continue
    }

    if (attribute.name === 'checked') {
      attrs.checked = true
      continue
    }

    attrs[attribute.name] = attribute.value
  }

  return attrs
}

export default defineComponent({
  name: 'VisMarkdown',
  props: {
    content: {
      type: String,
      default: undefined,
    },
    components: {
      type: Object as PropType<VisMarkdownComponentMap>,
      default: () => ({}),
    },
    streaming: {
      type: Object as PropType<VisMarkdownStreamingOption>,
      default: () => ({}),
    },
    config: {
      type: Object as PropType<MarkedExtension>,
      default: () => ({ gfm: true }),
    },
    className: {
      type: String,
      default: '',
    },
    rootClassName: {
      type: String,
      default: '',
    },
    theme: {
      type: String as PropType<VisMarkdownTheme>,
      default: 'light',
    },
    openLinksInNewTab: {
      type: Boolean,
      default: false,
    },
    dompurifyConfig: {
      type: Object as PropType<DOMPurifyConfig>,
      default: undefined,
    },
    customTags: {
      type: Array as PropType<string[]>,
      default: () => [],
    },
    escapeRawHtml: {
      type: Boolean,
      default: false,
    },
    debug: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String as PropType<VisAiStatus>,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    const markdownSource = computed(() => props.content ?? String(slots.default?.()[0]?.children ?? ''))

    const preparedMarkdown = computed(() => {
      const source = props.escapeRawHtml ? escapeHtml(markdownSource.value) : markdownSource.value
      return prepareStreamingMarkdown(source, props.streaming)
    })

    const sanitizedHtml = computed(() => {
      const marked = new Marked({ gfm: true }, props.config)
      const parsed = marked.parse(preparedMarkdown.value.source, { async: false })
      return DOMPurify.sanitize(
        parsed,
        mergeSanitizeConfig(props.customTags, props.dompurifyConfig),
      )
    })

    const parsedNodes = computed(() => {
      if (typeof document === 'undefined') return []

      const template = document.createElement('template')
      template.innerHTML = sanitizedHtml.value
      return Array.from(template.content.childNodes)
    })

    const resolvedAiStatus = computed<VisAiStatus>(
      () => props.status ?? (props.streaming.hasNextChunk ? 'streaming' : 'done'),
    )

    const streamStatus = computed<VisMarkdownStreamStatus>(() =>
      props.status === 'thinking' || props.status === 'streaming' || props.streaming.hasNextChunk
        ? 'loading'
        : 'done',
    )

    function renderNode(node: ChildNode, index: number): VNodeChild {
      if (node.nodeType === Node.TEXT_NODE) {
        return h(Text, String(node.textContent ?? ''))
      }

      if (node.nodeType !== Node.ELEMENT_NODE) {
        return null
      }

      const element = node as Element
      const tagName = element.tagName.toLowerCase()
      const placeholderType = placeholderTypeByTag[tagName]

      if (placeholderType) {
        return h(
          placeholderType === 'table' || placeholderType === 'code' ? 'div' : 'span',
          {
            key: `${tagName}-${index}`,
            class: ['vis-markdown__incomplete', `vis-markdown__incomplete--${placeholderType}`],
            'data-type': placeholderType,
            'aria-hidden': 'true',
          },
        )
      }

      if (tagName === 'pre' && !props.components.pre && !props.components.code) {
        const onlyChild =
          element.children.length === 1 && element.children[0].tagName.toLowerCase() === 'code'
            ? element.children[0]
            : null
        if (onlyChild) {
          const source = String(onlyChild.textContent ?? '').replace(/\n$/, '')
          const codeClass = onlyChild.getAttribute('class') ?? ''
          const language = codeClass.match(/language-([a-z0-9_-]+)/i)?.[1] ?? ''

          return h(VisCodeBlock, {
            key: `${tagName}-${index}`,
            autoHeight: true,
            heading: Boolean(language),
            copy: true,
            language,
            code: source,
            class: 'vis-markdown__code-block',
          })
        }
      }

      const attrs = attributesFor(element)
      attrs.key = `${tagName}-${index}`

      if (tagName === 'a' && props.openLinksInNewTab) {
        const href = String(attrs.href ?? '')
        if (/^(?:https?:)?\/\//i.test(href)) {
          attrs.target = '_blank'
          attrs.rel = 'noopener noreferrer'
        }
      }

      const isCodeBlock = tagName === 'code' && element.parentElement?.tagName.toLowerCase() === 'pre'

      if (tagName === 'code') {
        const language = String(attrs.class ?? '').match(/language-([a-z0-9_-]+)/i)?.[1]
        if (language) {
          attrs['data-language'] = language
        }
      }

      const children = isCodeBlock
        ? highlightCode(String(element.textContent ?? ''), String(attrs['data-language'] ?? '')).map((token, tokenIndex) =>
          token.kind === 'plain'
            ? h(Text, token.value)
            : h(
              'span',
              {
                key: `${tagName}-${index}-syntax-${tokenIndex}`,
                class: ['vis-markdown__syntax', `vis-markdown__syntax--${token.kind}`],
              },
              token.value,
            ),
        )
        : Array.from(element.childNodes).map(renderNode)
      const mappedComponent = props.components[tagName]

      if (isCodeBlock && !mappedComponent) {
        const source = String(element.textContent ?? '').replace(/\n$/, '')
        const language = String(attrs['data-language'] ?? '')

        return h(VisCodeBlock, {
          key: `${tagName}-${index}`,
          autoHeight: true,
          heading: Boolean(language),
          copy: true,
          language,
          code: source,
          class: 'vis-markdown__code-block',
        })
      }

      if (tagName === 'table' && !mappedComponent) {
        return h('div', { key: `${tagName}-wrap-${index}`, class: 'vis-markdown__table-wrap' }, [
          h('table', attrs, children),
        ])
      }

      if (mappedComponent) {
        return h(mappedComponent, { ...attrs, streamStatus: streamStatus.value }, () => children)
      }

      return h(tagName, attrs, children)
    }

    function renderTail(): VNodeChild {
      const tail = props.streaming.tail
      if (!props.streaming.hasNextChunk || !tail) return null

      if (typeof tail === 'object' && tail.component) {
        return h(tail.component, { content: tail.content })
      }

      const content = typeof tail === 'object' ? (tail.content ?? '▋') : '▋'
      return h('span', { class: 'vis-markdown__tail', 'aria-hidden': 'true' }, content)
    }

    return () =>
      h(
        'div',
        {
          class: [
            'vis-markdown-root',
            props.rootClassName,
          ],
          'data-theme': props.theme === 'dark' ? 'dark' : undefined,
        },
        [
          h(
            'div',
            {
              class: [
                'vis-markdown',
                `vis-markdown--${props.theme}`,
                props.className,
                {
                  'vis-markdown--streaming': props.streaming.hasNextChunk,
                  'vis-markdown--animated': props.streaming.enableAnimation,
                },
              ],
              'data-stream-status': streamStatus.value,
              'data-status': resolvedAiStatus.value,
              'aria-busy': streamStatus.value === 'loading' ? 'true' : undefined,
            },
            [
              ...parsedNodes.value.map(renderNode),
              renderTail(),
              props.debug
                ? h('pre', { class: 'vis-markdown__debug' }, JSON.stringify(preparedMarkdown.value, null, 2))
                : null,
            ],
          ),
        ],
      )
  },
})
</script>

<style>
.vis-markdown {
  color: var(--color-text-secondary);
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-text-md-line-height);
  letter-spacing: var(--font-tracking-body);
  inline-size: 100%;
}

.vis-markdown p,
.vis-markdown div,
.vis-markdown span,
.vis-markdown li {
  overflow-wrap: break-word;
  word-break: break-word;
}

.vis-markdown h1,
.vis-markdown h2,
.vis-markdown h3,
.vis-markdown h4,
.vis-markdown h5,
.vis-markdown h6 {
  color: var(--color-text-primary);
  font-family: var(--font-family-heading);
  letter-spacing: var(--font-tracking-body);
  margin: var(--space-24) 0 var(--space-8) 0;
}

.vis-markdown h1,
.vis-markdown h2,
.vis-markdown h3 {
  font-weight: var(--font-weight-semibold);
  letter-spacing: var(--font-tracking-display);
  text-wrap: balance;
}

.vis-markdown h4,
.vis-markdown h5,
.vis-markdown h6 {
  font-weight: var(--font-weight-semibold);
}

.vis-markdown h1 {
  margin: var(--space-40) 0 var(--space-16) 0;
  font-size: var(--font-heading-h1-size);
  line-height: var(--font-heading-h1-line-height);
}

.vis-markdown h2 {
  margin: var(--space-40) 0 var(--space-16) 0;
  font-size: var(--font-heading-h2-size);
  line-height: var(--font-heading-h2-line-height);
}

.vis-markdown h3 {
  margin: var(--space-32) 0 var(--space-12) 0;
  font-size: var(--font-heading-h3-size);
  line-height: var(--font-heading-h3-line-height);
}

.vis-markdown h2 + h3 {
  margin-top: var(--space-16);
}

.vis-markdown h4 {
  font-size: var(--font-heading-h4-size);
  line-height: var(--font-heading-h4-line-height);
}

.vis-markdown h5 {
  font-size: var(--font-heading-h5-size);
  line-height: var(--font-heading-h5-line-height);
}

.vis-markdown h6 {
  font-size: var(--font-heading-h6-size);
  line-height: var(--font-heading-h6-line-height);
}

.vis-markdown > :first-child {
  margin-top: 0;
}

.vis-markdown > :last-child {
  margin-bottom: 0;
}

.vis-markdown p {
  margin: 0 0 var(--space-16) 0;
}

.vis-markdown ul,
.vis-markdown ol {
  margin: 0 0 var(--space-20) 0;
  padding: 0 0 0 var(--space-20);
}

.vis-markdown li > ul,
.vis-markdown li > ol {
  margin: var(--space-8) 0 0 0;
}

.vis-markdown ol > li {
  list-style: decimal;
}

.vis-markdown ul > li {
  list-style: disc;
}

.vis-markdown li {
  color: var(--color-text-secondary);
  margin: 0 0 var(--space-8) 0;
  position: relative;
}

.vis-markdown li:last-child {
  margin-bottom: 0;
}

.vis-markdown li::marker {
  color: var(--color-fg-tertiary);
  font-size: var(--font-text-md-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-text-md-line-height);
}

.vis-markdown hr {
  border: 0;
  border-top: 1px solid var(--color-border-default);
  margin: var(--space-32) 0;
}

.vis-markdown__table-wrap {
  box-sizing: border-box;
  inline-size: 100%;
  margin: var(--space-16) 0 var(--space-24) 0;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  overflow-x: auto;
}

.vis-markdown__table-wrap > table,
.vis-markdown > table {
  inline-size: 100%;
  min-inline-size: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: var(--color-bg-surface);
}

.vis-markdown > table {
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  margin: var(--space-16) 0 var(--space-24) 0;
  overflow: hidden;
}

.vis-markdown__table-wrap thead,
.vis-markdown > table thead {
  background-color: var(--color-bg-primary);
}

.vis-markdown__table-wrap tbody,
.vis-markdown__table-wrap tbody tr,
.vis-markdown > table tbody,
.vis-markdown > table tbody tr {
  background-color: var(--color-bg-surface);
}

.vis-markdown__table-wrap tbody tr,
.vis-markdown > table tbody tr {
  transition: background-color var(--duration-fast) var(--ease-standard);
}

@media (hover: hover) and (pointer: fine) {
  .vis-markdown__table-wrap tbody tr:hover,
  .vis-markdown > table tbody tr:hover {
    background-color: var(--color-bg-secondary);
  }
}

.vis-markdown__table-wrap th,
.vis-markdown__table-wrap td,
.vis-markdown > table th,
.vis-markdown > table td {
  border: 0;
  border-block-end: 1px solid var(--color-border-default);
  padding: var(--space-12) var(--vis-table-cell-padding-inline, var(--space-16));
  vertical-align: top;
}

.vis-markdown__table-wrap tbody tr:last-child > td,
.vis-markdown > table tbody tr:last-child > td {
  border-block-end: 0;
}

.vis-markdown__table-wrap th,
.vis-markdown > table th {
  color: var(--color-text-primary);
  font-weight: var(--font-weight-medium);
  text-align: left;
  white-space: nowrap;
}

.vis-markdown__table-wrap td,
.vis-markdown > table td {
  color: var(--color-text-secondary);
}

.vis-markdown strong {
  color: var(--color-text-primary);
  font-weight: var(--font-weight-medium);
}

.vis-markdown blockquote {
  background-color: var(--color-bg-primary);
  border: 1px solid var(--color-border-default);
  border-left: var(--space-4) solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  margin: var(--space-16) 0 var(--space-24) 0;
  padding: var(--space-12) var(--space-16);
}

.vis-markdown pre:not(.vis-code-block__pre),
.vis-markdown code {
  overflow-wrap: break-word;
  white-space: pre-wrap;
  word-break: break-word;
}

.vis-markdown pre:not(.vis-code-block__pre) {
  margin: var(--space-16) 0 var(--space-24) 0;
  overflow-x: auto;
}

.vis-markdown pre:not(.vis-code-block__pre) code {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  display: block;
  font-family: var(--font-family-mono);
  font-size: var(--font-code-md-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-code-md-line-height);
  font-variant-ligatures: none;
  margin: 0;
  padding: var(--space-16);
}

.vis-markdown .vis-code-block {
  max-width: none;
  margin: var(--space-16) 0 var(--space-24) 0;
}

.vis-markdown__syntax--comment {
  color: var(--color-syntax-comment);
  font-style: italic;
}

.vis-markdown__syntax--punctuation {
  color: var(--color-syntax-default);
}

.vis-markdown__syntax--string {
  color: var(--color-syntax-string);
}

.vis-markdown__syntax--number {
  color: var(--color-syntax-constant);
}

.vis-markdown__syntax--keyword {
  color: var(--color-syntax-keyword);
}

.vis-markdown__syntax--type {
  color: var(--color-syntax-type);
}

.vis-markdown__syntax--constant {
  color: var(--color-syntax-constant);
}

.vis-markdown__syntax--function {
  color: var(--color-syntax-entity);
}

.vis-markdown__syntax--property {
  color: var(--color-syntax-variable);
}

.vis-markdown__syntax--operator {
  color: var(--color-syntax-default);
}

.vis-markdown__syntax--tag {
  color: var(--color-syntax-tag);
}

.vis-markdown__syntax--attribute {
  color: var(--color-syntax-variable);
}

.vis-markdown__syntax--builtin {
  color: var(--color-syntax-constant);
}

.vis-markdown code:not(pre code) {
  box-sizing: border-box;
  display: inline-block;
  background-color: var(--color-bg-primary);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-code-sm-line-height);
  font-variant-ligatures: none;
  margin-inline: 2px;
  padding: 0 var(--space-6);
  vertical-align: baseline;
}

.vis-markdown img {
  block-size: auto;
  border-radius: var(--radius-sm);
  margin: var(--space-8) 0;
  max-inline-size: 100%;
}

.vis-markdown a {
  border-radius: var(--radius-sm);
  color: var(--color-text-brand-primary);
  position: relative;
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-standard);
}

.vis-markdown a:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: var(--focus-outline-offset);
}

@media (hover: hover) and (pointer: fine) {
  .vis-markdown a:hover {
    color: color-mix(in oklab, var(--color-text-brand-primary) 90%, var(--color-text-primary));
    text-decoration: underline;
  }
}

.vis-markdown__tail {
  animation: vis-markdown-tail-blink 1s steps(2, start) infinite;
  color: var(--color-text-secondary);
  display: inline;
  font-size: inherit;
  line-height: inherit;
}

.vis-markdown__incomplete {
  background: var(--color-bg-secondary);
  border-radius: var(--radius-sm);
  display: inline-block;
  inline-size: 4.5em;
  block-size: 1em;
  margin-inline: var(--space-4);
  vertical-align: -0.12em;
}

.vis-markdown__incomplete--table,
.vis-markdown__incomplete--code {
  block-size: var(--space-48);
  display: block;
  inline-size: min(100%, var(--space-384));
  margin: 0 0 var(--space-12) 0;
}

.vis-markdown--animated > * {
  animation: vis-markdown-fade-in var(--duration-standard) var(--ease-enter);
}

.vis-markdown__debug {
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  line-height: var(--font-code-sm-line-height);
  margin-top: var(--space-16);
  overflow: auto;
  padding: var(--space-12);
}

@keyframes vis-markdown-fade-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes vis-markdown-tail-blink {
  0%,
  45% {
    opacity: 1;
  }

  46%,
  100% {
    opacity: 0.2;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vis-markdown tbody tr,
  .vis-markdown a {
    transition: none;
  }

  .vis-markdown--animated > *,
  .vis-markdown__tail {
    animation: none;
  }
}
</style>
