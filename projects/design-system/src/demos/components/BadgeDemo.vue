<script setup lang="ts">
import { computed, ref } from 'vue'

import VisBadge from '../../components/badge/VisBadge.vue'
import type { VisBadgeColor, VisBadgeSize, VisBadgeVariantType } from '../../components/badge/badge.types'
import VisInput from '../../components/input/VisInput.vue'
import VisSegmented from '../../components/segmented/VisSegmented.vue'
import type { VisSegmentedOption } from '../../components/segmented/segmented.types'
import VisSelect from '../../components/select/VisSelect.vue'
import type { VisSelectOption } from '../../components/select/select.types'
import { VisTable } from '../../components/table'
import type { VisTableColumn, VisTableRowData } from '../../components/table/table.types'
import DemoShowcaseCard from '../shared/DemoShowcaseCard.vue'

type PlaygroundMode = 'default' | 'dot' | 'icon' | 'dot-only' | 'icon-only'

interface PaletteItem extends VisTableRowData {
  id: VisBadgeColor
  color: VisBadgeColor
  name: string
  usage: string
}

const paletteItems: PaletteItem[] = [
  { id: 'grey', color: 'grey', name: 'grey · 中性灰', usage: '未开始 / 已关闭 / 草稿' },
  { id: 'blue', color: 'blue', name: 'blue · 品牌蓝', usage: '进行中 / 主强调' },
  { id: 'aqua', color: 'aqua', name: 'aqua · 成功青', usage: '已完成 / 通过' },
  { id: 'green', color: 'green', name: 'green · 翠绿', usage: '健康 / 在线' },
  { id: 'cyan', color: 'cyan', name: 'cyan · 天青', usage: '规划中 / 排队中' },
  { id: 'orange', color: 'orange', name: 'orange · 警告橙', usage: '待验证 / 需关注' },
  { id: 'yellow', color: 'yellow', name: 'yellow · 琥珀黄', usage: '提示 / 待复核' },
  { id: 'red', color: 'red', name: 'red · 危险红', usage: '阻塞 / 失败 / 高危' },
  { id: 'moss', color: 'moss', name: 'moss · 苔绿', usage: '分类标签' },
  { id: 'purple', color: 'purple', name: 'purple · 靛紫', usage: '需求 / 研发分类' },
  { id: 'violet', color: 'violet', name: 'violet · 紫罗兰', usage: 'AI / 自动化能力' },
  { id: 'scarlet', color: 'scarlet', name: 'scarlet · 绯紫', usage: '专项标记' },
  { id: 'pink', color: 'pink', name: 'pink · 玫红', usage: '自定义分类' },
]

const playgroundStyle = ref<'soft' | 'solid'>('soft')
const playgroundMode = ref<PlaygroundMode>('dot')
const playgroundSize = ref<VisBadgeSize>('md')
const playgroundColor = ref<VisBadgeColor>('blue')
const playgroundLabel = ref('进行中')

const paletteStyle = ref<'soft' | 'solid'>('soft')
const paletteSize = ref<VisBadgeSize>('md')

const styleOptions: VisSegmentedOption[] = [
  { value: 'soft', label: '柔和 Soft' },
  { value: 'solid', label: '实心 Solid' },
]

const modeOptions: VisSegmentedOption[] = [
  { value: 'default', label: '文本' },
  { value: 'dot', label: '状态点' },
  { value: 'icon', label: '图标' },
  { value: 'dot-only', label: '纯圆点' },
  { value: 'icon-only', label: '纯图标' },
]

const sizeOptions: VisSegmentedOption[] = [
  { value: 'sm', label: 'sm · 20px' },
  { value: 'md', label: 'md · 24px' },
]

const colorSelectOptions: VisSelectOption[] = paletteItems.map((item) => ({
  value: item.color,
  label: item.name,
}))

const playgroundColorModel = computed({
  get: () => playgroundColor.value,
  set: (value: string | number | Array<string | number>) => {
    const resolved = Array.isArray(value) ? value[0] : value
    if (typeof resolved === 'string') {
      playgroundColor.value = resolved as VisBadgeColor
    }
  },
})

const isCompactMarkOnly = computed(
  () => playgroundMode.value === 'dot-only' || playgroundMode.value === 'icon-only',
)

const resolvedPlaygroundType = computed<VisBadgeVariantType>(() => {
  if (playgroundMode.value === 'dot') return 'dot'
  if (playgroundMode.value === 'icon') return 'icon'
  return 'default'
})

const paletteColumns: VisTableColumn[] = [
  { key: 'name', label: '色板名称', width: 170 },
  { key: 'default', label: '文本', width: 120 },
  { key: 'dot', label: '状态点', width: 130 },
  { key: 'icon', label: '图标', width: 130 },
  { key: 'mark', label: '纯圆点 / 纯图标', width: 140 },
  { key: 'usage', label: '建议语义', minWidth: 160 },
]

const workflowStatuses: Array<{ color: VisBadgeColor; label: string }> = [
  { color: 'grey', label: '未开始' },
  { color: 'cyan', label: '规划中' },
  { color: 'blue', label: '进行中' },
  { color: 'orange', label: '待验证' },
  { color: 'aqua', label: '已完成' },
  { color: 'red', label: '阻塞' },
]

const playgroundCode = computed(() => {
  const attrs = [
    `color="${playgroundColor.value}"`,
    !isCompactMarkOnly.value ? `size="${playgroundSize.value}"` : '',
    playgroundMode.value === 'dot' || playgroundMode.value === 'icon'
      ? `type="${playgroundMode.value}"`
      : '',
    playgroundStyle.value === 'solid' && playgroundMode.value !== 'dot-only' ? 'solid' : '',
    playgroundMode.value === 'dot-only' ? 'dot-only' : '',
    playgroundMode.value === 'icon-only' ? 'icon-only' : '',
    playgroundMode.value === 'icon' || playgroundMode.value === 'icon-only'
      ? 'icon-name="check-circle"'
      : '',
    `label="${playgroundLabel.value || '状态'}"`,
  ]
    .filter(Boolean)
    .join(' ')

  return `<VisBadge ${attrs} />`
})

const statusExampleCode = `<VisBadge color="grey" type="dot" size="md" label="未开始" />
<VisBadge color="cyan" type="dot" size="md" label="规划中" />
<VisBadge color="blue" type="dot" size="md" label="进行中" />
<VisBadge color="orange" type="dot" size="md" label="待验证" />
<VisBadge color="aqua" type="dot" size="md" label="已完成" />
<VisBadge color="red" type="dot" size="md" label="阻塞" />`
</script>

<template>
  <div class="vis-demo-page">
    <DemoShowcaseCard
      title="交互演练场"
      description="用于表达对象状态、数量角标或分类标记。通过下方原生控件组合风格、形态、尺寸与颜色。"
      :code="playgroundCode"
      stage-surface="secondary"
      stage-align="center"
    >
      <div class="demo-badge-preview">
        <VisBadge
          :color="playgroundColor"
          :size="playgroundSize"
          :type="resolvedPlaygroundType"
          :solid="playgroundStyle === 'solid'"
          :dot-only="playgroundMode === 'dot-only'"
          :icon-only="playgroundMode === 'icon-only'"
          icon-name="check-circle"
          :label="playgroundLabel || '状态'"
        />
      </div>

      <template #controls>
        <div class="demo-control">
          <span class="demo-control__label">填充风格</span>
          <VisSegmented
            v-model="playgroundStyle"
            :options="styleOptions"
            :icon="false"
            :disabled="playgroundMode === 'dot-only'"
            aria-label="徽标填充风格"
          />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">展示形态</span>
          <VisSegmented
            v-model="playgroundMode"
            :options="modeOptions"
            :icon="false"
            aria-label="徽标展示形态"
          />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">尺寸</span>
          <VisSegmented
            v-model="playgroundSize"
            :options="sizeOptions"
            :icon="false"
            :disabled="isCompactMarkOnly"
            aria-label="徽标尺寸"
          />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">颜色</span>
          <VisSelect
            v-model="playgroundColorModel"
            :options="colorSelectOptions"
            :width="180"
            aria-label="徽标颜色"
          />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">文本</span>
          <VisInput
            v-model="playgroundLabel"
            class="demo-badge-input"
            :disabled="isCompactMarkOnly"
            placeholder="输入标签文案"
            aria-label="徽标文案"
          />
        </div>
      </template>
    </DemoShowcaseCard>

    <DemoShowcaseCard
      title="常见业务语义组合"
      description="遵循 DevSecOps 业务组件规范中的状态色映射，确保同一状态在列表、详情与审批区视觉一致。"
      :code="statusExampleCode"
    >
      <div class="demo-badge-groups">
        <div class="demo-badge-group">
          <span class="demo-badge-group__label">工作项状态（状态点）</span>
          <div class="demo-badge-row">
            <VisBadge
              v-for="item in workflowStatuses"
              :key="item.label"
              :color="item.color"
              type="dot"
              size="md"
              :label="item.label"
            />
          </div>
        </div>

        <div class="demo-badge-group">
          <span class="demo-badge-group__label">高强调与图标态</span>
          <div class="demo-badge-row">
            <VisBadge color="aqua" type="icon" size="md" icon-name="check-circle" label="门禁通过" />
            <VisBadge color="orange" type="icon" size="md" icon-name="clock" label="等待审批" />
            <VisBadge color="red" type="icon" size="md" icon-name="alert-triangle" solid label="构建阻断" />
            <VisBadge color="violet" type="icon" size="md" icon-name="code-02" label="AI 生成" />
            <VisBadge color="blue" size="sm" solid label="12" />
            <VisBadge color="green" dot-only label="在线" />
          </div>
        </div>
      </div>
    </DemoShowcaseCard>

    <DemoShowcaseCard
      title="全色板速查"
      description="使用原生表格呈现全部 13 组语义色板，通过右上角分段控件一键切换柔和/实心与尺寸，无需横向滚动。"
      :stage-padded="false"
    >
      <template #extra>
        <VisSegmented
          v-model="paletteStyle"
          :options="styleOptions"
          :icon="false"
          aria-label="切换色板填充风格"
        />
        <VisSegmented
          v-model="paletteSize"
          :options="sizeOptions"
          :icon="false"
          aria-label="切换色板尺寸"
        />
      </template>

      <div class="demo-badge-table-wrap">
        <VisTable
          :data="paletteItems"
          :columns="paletteColumns"
          row-key="id"
          aria-label="徽标色板对照表"
        >
          <template #cell-name="{ row }">
            <div class="demo-badge-color-cell">
              <VisBadge :color="(row as unknown as PaletteItem).color" dot-only />
              <span>{{ (row as unknown as PaletteItem).name }}</span>
            </div>
          </template>

          <template #cell-default="{ row }">
            <div class="demo-badge-cell">
              <VisBadge
                :color="(row as unknown as PaletteItem).color"
                :size="paletteSize"
                :solid="paletteStyle === 'solid'"
                label="标签"
              />
            </div>
          </template>

          <template #cell-dot="{ row }">
            <div class="demo-badge-cell">
              <VisBadge
                :color="(row as unknown as PaletteItem).color"
                :size="paletteSize"
                type="dot"
                :solid="paletteStyle === 'solid'"
                label="状态"
              />
            </div>
          </template>

          <template #cell-icon="{ row }">
            <div class="demo-badge-cell">
              <VisBadge
                :color="(row as unknown as PaletteItem).color"
                :size="paletteSize"
                type="icon"
                icon-name="check-circle"
                :solid="paletteStyle === 'solid'"
                label="图标"
              />
            </div>
          </template>

          <template #cell-mark="{ row }">
            <div class="demo-badge-cell">
              <VisBadge :color="(row as unknown as PaletteItem).color" dot-only label="状态点" />
              <VisBadge
                :color="(row as unknown as PaletteItem).color"
                icon-only
                icon-name="check"
                :solid="paletteStyle === 'solid'"
                label="图标标记"
              />
            </div>
          </template>
        </VisTable>
      </div>
    </DemoShowcaseCard>
  </div>
</template>

<style scoped>
.vis-demo-page {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  min-inline-size: 0;
}

.demo-badge-preview {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: var(--space-40);
}

.demo-badge-input {
  inline-size: 160px;
}

.demo-control {
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
}

.demo-control__label {
  color: var(--color-text-secondary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
  white-space: nowrap;
}

.demo-badge-groups {
  display: flex;
  flex-direction: column;
  gap: var(--space-20);
}

.demo-badge-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.demo-badge-group__label {
  color: var(--color-text-tertiary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.demo-badge-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-12);
}

.demo-badge-table-wrap {
  padding: var(--space-16) var(--space-20);
}

.demo-badge-color-cell {
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
  color: var(--color-text-primary);
  font-size: var(--font-text-sm-size);
  white-space: nowrap;
}

.demo-badge-cell {
  display: inline-flex;
  align-items: center;
  gap: var(--space-12);
}
</style>
