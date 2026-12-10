<script setup lang="ts">
import { computed, inject } from 'vue'

import { highlightCode } from '../../components/markdown/syntax-highlight'
import { VisTable, type VisTableColumn, type VisTableRowData } from '../../components/table'
import { VisTag } from '../../components/tag'
import { docPageContextKey, type DocApiColumn, type DocApiSection } from '../doc-context'

defineOptions({
  name: 'DocApiTable',
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    name?: string
    scope?: 'all' | 'vision' | 'element'
    streamStatus?: string
  }>(),
  {
    name: undefined,
    scope: 'all',
    streamStatus: undefined,
  },
)

const docContext = inject(docPageContextKey, undefined)

const groups = computed<Array<{ key: string; title: string; sections: DocApiSection[] }>>(() => {
  const vision = docContext?.visionApiSections.value ?? []
  const element = docContext?.elementApiSections.value ?? []
  const list: Array<{ key: string; title: string; sections: DocApiSection[] }> = []

  if (props.scope !== 'element' && vision.length > 0) {
    list.push({ key: 'vision', title: 'Vision API', sections: vision })
  }
  if (props.scope !== 'vision' && element.length > 0) {
    list.push({ key: 'element', title: 'Element API', sections: element })
  }
  return list
})

const columnWidthMap: Record<string, number> = {
  api: 188,
  elementApi: 176,
  type: 256,
  defaultValue: 136,
}

function toVisTableColumns(columns: DocApiColumn[]): VisTableColumn[] {
  return columns.map((column) => ({
    key: column.key,
    prop: column.key,
    label: column.label,
    width: columnWidthMap[column.key],
    minWidth: column.key === 'description' ? 220 : undefined,
    showOverflowTooltip: false,
    className: `doc-api__col doc-api__col--${column.key}`,
  }))
}

function toVisTableRows(section: DocApiSection): VisTableRowData[] {
  return section.rows.map((row, index) => ({
    id: `${section.title}-${row.api}-${index}`,
    ...row,
  }))
}
</script>

<template>
  <div class="doc-api">
    <section
      v-for="group in groups"
      :key="group.key"
      class="doc-api__major"
    >
      <h3 class="doc-api__major-title">{{ group.title }}</h3>

      <div
        v-for="section in group.sections"
        :key="section.title"
        class="doc-api__group"
      >
        <h6 class="doc-api__subtitle">{{ section.title }}</h6>

        <VisTable
          class="doc-api__table"
          :columns="toVisTableColumns(section.columns)"
          :data="toVisTableRows(section)"
          appearance="horizontal"
          row-key="id"
          :aria-label="section.title"
        >
          <template
            v-for="(column, columnIndex) in section.columns"
            :key="column.key"
            #[`cell-${column.key}`]="{ row }"
          >
            <VisTag
              v-if="columnIndex === 0"
              class="doc-api__tag"
              size="sm"
              :label="String(row[column.key] ?? '-')"
            />
            <span v-else-if="column.key !== 'description'" class="doc-api__code">
              <span
                v-for="(token, tokenIndex) in highlightCode(String(row[column.key] ?? '-'), 'ts')"
                :key="tokenIndex"
                :class="token.kind === 'plain' ? undefined : `vis-markdown__syntax--${token.kind}`"
              >{{ token.value }}</span>
            </span>
            <span v-else class="doc-api__desc">{{ row.description }}</span>
          </template>
        </VisTable>
      </div>
    </section>
  </div>
</template>

<style scoped>
.doc-api {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-40);
  min-inline-size: 0;
}

.doc-api__major {
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  min-inline-size: 0;
}

.doc-api__major-title {
  margin: 0;
  color: var(--color-text-primary);
  font-family: var(--font-family-heading);
  font-size: var(--font-heading-h5-size);
  font-weight: var(--font-weight-semibold);
  line-height: var(--font-heading-h5-line-height);
  letter-spacing: var(--font-tracking-body);
  text-wrap: balance;
  scroll-margin-top: var(--space-24);
}

.doc-api__group {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  min-inline-size: 0;
}

.doc-api__subtitle {
  margin: 0;
  color: var(--color-text-primary);
  font-family: var(--font-family-heading);
  font-size: var(--font-heading-h6-size);
  font-weight: var(--font-weight-semibold);
  line-height: var(--font-heading-h6-line-height);
  letter-spacing: var(--font-tracking-body);
}

.doc-api__table {
  border-radius: var(--radius-md);
}

.doc-api__table.vis-table :deep(.vis-el-table__body-wrapper td.vis-el-table__cell) {
  block-size: auto;
  vertical-align: top;
}

.doc-api__table.vis-table :deep(.vis-el-table__body-wrapper td.vis-el-table__cell .cell) {
  block-size: auto;
  min-block-size: calc(var(--vis-table-row-height, var(--space-48)) - 1px);
  align-items: flex-start;
  white-space: normal;
  line-height: var(--font-text-md-line-height);
}

.doc-api__table.vis-table :deep(.vis-table-item) {
  block-size: auto;
  min-block-size: calc(var(--vis-table-row-height, var(--space-48)) - 1px);
  padding-block: var(--space-12);
  align-items: flex-start;
  white-space: normal;
}

.doc-api__tag {
  font-family: var(--font-family-mono);
  font-variant-ligatures: none;
  max-inline-size: 100%;
  white-space: nowrap;
}

.doc-api__desc {
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  overflow-wrap: anywhere;
}

.doc-api__code {
  display: inline;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--color-syntax-default);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-md-size);
  line-height: var(--font-code-md-line-height);
  font-variant-ligatures: none;
  overflow-wrap: anywhere;
}

.doc-api__code .vis-markdown__syntax--comment {
  color: var(--color-syntax-comment);
  font-style: italic;
}

.doc-api__code .vis-markdown__syntax--punctuation,
.doc-api__code .vis-markdown__syntax--operator {
  color: var(--color-syntax-default);
}

.doc-api__code .vis-markdown__syntax--string {
  color: var(--color-syntax-string);
}

.doc-api__code .vis-markdown__syntax--number,
.doc-api__code .vis-markdown__syntax--constant,
.doc-api__code .vis-markdown__syntax--builtin {
  color: var(--color-syntax-constant);
}

.doc-api__code .vis-markdown__syntax--keyword {
  color: var(--color-syntax-keyword);
}

.doc-api__code .vis-markdown__syntax--type {
  color: var(--color-syntax-type);
}

.doc-api__code .vis-markdown__syntax--function {
  color: var(--color-syntax-entity);
}

.doc-api__code .vis-markdown__syntax--property,
.doc-api__code .vis-markdown__syntax--attribute {
  color: var(--color-syntax-variable);
}

.doc-api__code .vis-markdown__syntax--tag {
  color: var(--color-syntax-tag);
}
</style>
