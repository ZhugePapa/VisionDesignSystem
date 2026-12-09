<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import VisAccordion from '../../components/accordion/VisAccordion.vue'
import VisAccordionItem from '../../components/accordion/VisAccordionItem.vue'
import type {
  VisAccordionItemData,
  VisAccordionItemKey,
  VisAccordionSize,
  VisAccordionValue,
} from '../../components/accordion/accordion.types'
import VisBadge from '../../components/badge/VisBadge.vue'
import VisButton from '../../components/button/VisButton.vue'
import { CheckVerified01Icon } from '../../components/icons/generated/icons/CheckVerified01Icon'
import { GitBranch01Icon } from '../../components/icons/generated/icons/GitBranch01Icon'
import { ShieldTickIcon } from '../../components/icons/generated/icons/ShieldTickIcon'
import VisSegmented from '../../components/segmented/VisSegmented.vue'
import type { VisSegmentedOption } from '../../components/segmented/segmented.types'
import VisToggle from '../../components/toggle/VisToggle.vue'
import DemoShowcaseCard from '../shared/DemoShowcaseCard.vue'

const playgroundItems: VisAccordionItemData[] = [
  {
    key: 'baseline',
    title: '发布前基线校验规则',
    content:
      '在创建正式发布基线前，系统自动核查需求追溯完整性、代码评审通过率、单元测试覆盖率及制品校验摘要，全部满足后开放审批入口。',
  },
  {
    key: 'gate',
    title: '流水线门禁与审批策略',
    content:
      '质量门禁支持按分支策略分级配置。阻断级规则未通过时禁止合入主干，高风险发布节点需由架构师与质量负责人双重会签。',
  },
  {
    key: 'archive',
    title: '制品版本归档与回溯',
    content:
      '每次构建产物均绑定不可变摘要、源码提交号与环境指纹，支持按基线一键回溯任意历史交付版本及对应验证证据。',
  },
  {
    key: 'locked',
    title: '历史基线归档锁定（禁用项）',
    content: '已归档基线处于只读冻结状态，当前不可展开编辑。',
    disabled: true,
  },
]

const variantItems: VisAccordionItemData[] = [
  {
    key: 'commit',
    title: '提交信息规范检查',
    content: '要求提交标题关联有效工作项编号，便于自动生成版本变更清单。',
  },
  {
    key: 'scan',
    title: '静态代码与依赖安全扫描',
    content: '合并请求触发增量扫描，发现高危漏洞时在评审页行内标注并阻止合入。',
  },
  {
    key: 'deploy',
    title: '预发环境冒烟验证',
    content: '部署完成后自动执行关键路径回归用例，结果回写至发布单检查摘要。',
  },
]

const styleMode = ref<'bordered' | 'borderless'>('bordered')
const sizeMode = ref<VisAccordionSize>('md')
const multipleMode = ref(false)
const showIcon = ref(true)
const playgroundValue = ref<VisAccordionValue>('baseline')

const borderlessValue = ref<VisAccordionValue>('commit')
const noIconValue = ref<VisAccordionValue>('scan')
const composedValue = ref<VisAccordionValue>(['security', 'branch'])

const styleOptions: VisSegmentedOption[] = [
  { value: 'bordered', label: '带边框' },
  { value: 'borderless', label: '无边框' },
]

const sizeOptions: VisSegmentedOption[] = [
  { value: 'md', label: '默认 md' },
  { value: 'lg', label: '宽松 lg' },
]

watch(multipleMode, (isMultiple) => {
  if (isMultiple) {
    playgroundValue.value =
      playgroundValue.value == null
        ? []
        : Array.isArray(playgroundValue.value)
          ? playgroundValue.value
          : [playgroundValue.value]
  } else {
    playgroundValue.value = Array.isArray(playgroundValue.value)
      ? (playgroundValue.value[0] ?? null)
      : playgroundValue.value
  }
})

const expandedKeys = computed<VisAccordionItemKey[]>(() => {
  if (playgroundValue.value == null) return []
  return Array.isArray(playgroundValue.value) ? playgroundValue.value : [playgroundValue.value]
})

const activeSummary = computed(() => {
  if (expandedKeys.value.length === 0) return '全部收起'
  if (expandedKeys.value.length === 1) {
    const key = expandedKeys.value[0]
    return playgroundItems.find((item) => item.key === key)?.title ?? String(key)
  }
  return `已展开 ${expandedKeys.value.length} 项`
})

function collapseAll(): void {
  playgroundValue.value = multipleMode.value ? [] : null
}

const playgroundCode = computed(() => {
  const attrs = [
    'v-model="activeValue"',
    ':items="items"',
    multipleMode.value ? 'multiple' : '',
    sizeMode.value === 'lg' ? 'size="lg"' : '',
    styleMode.value === 'borderless' ? 'borderless' : '',
    !showIcon.value ? ':icon="false"' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return `<VisAccordion ${attrs} />`
})

const variantsCode = `<!-- 无边框，适合嵌入卡片、侧栏或页面 FAQ -->
<VisAccordion v-model="activeKey" :items="items" borderless />

<!-- 隐藏左侧图标，用于轻量问答或属性分组 -->
<VisAccordion v-model="activeKey" :items="items" :icon="false" />`

const composedCode = `<VisAccordion v-model="openKeys" multiple borderless size="lg">
  <VisAccordionItem item-key="security" title="分支保护与安全门禁">
    <template #leading><ShieldTickIcon :size="16" decorative /></template>
    主干分支强制开启评审人数与安全扫描校验，未通过时自动拦截合入。
  </VisAccordionItem>
  <VisAccordionItem item-key="branch" title="版本分支命名与清理策略">
    <template #leading><GitBranch01Icon :size="16" decorative /></template>
    发布分支统一以 release/ 前缀命名，上线归档 14 天后自动清理。
  </VisAccordionItem>
</VisAccordion>`
</script>

<template>
  <div class="vis-demo-page">
    <DemoShowcaseCard
      title="交互演练场"
      description="支持容器自适应全宽、单选互斥或多项同时展开（multiple）、md / lg 尺寸、无边框与禁用态；闭合面板自动 inert 防焦点穿透，支持 ↑ / ↓ / Home / End 方向键导航。"
      :code="playgroundCode"
      stage-surface="secondary"
    >
      <template #extra>
        <VisBadge color="blue" size="sm" :label="`当前：${activeSummary}`" />
      </template>

      <div class="demo-accordion-stage">
        <VisAccordion
          v-model="playgroundValue"
          :items="playgroundItems"
          :multiple="multipleMode"
          :size="sizeMode"
          :borderless="styleMode === 'borderless'"
          :icon="showIcon"
        />
      </div>

      <template #controls>
        <div class="demo-control">
          <span class="demo-control__label">外观样式</span>
          <VisSegmented
            v-model="styleMode"
            :options="styleOptions"
            :icon="false"
            aria-label="折叠面板外观样式"
          />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">尺寸</span>
          <VisSegmented
            v-model="sizeMode"
            :options="sizeOptions"
            :icon="false"
            aria-label="折叠面板尺寸"
          />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">多项展开</span>
          <VisToggle v-model="multipleMode" aria-label="切换是否允许多项同时展开" />
        </div>

        <div class="demo-control">
          <span class="demo-control__label">左侧图标</span>
          <VisToggle v-model="showIcon" aria-label="切换左侧图标显示" />
        </div>

        <VisButton
          variant="secondary"
          size="md"
          :disabled="expandedKeys.length === 0"
          @click="collapseAll"
        >
          全部收起
        </VisButton>
      </template>
    </DemoShowcaseCard>

    <DemoShowcaseCard
      title="无边框与无图标变体"
      description="无边框模式仅保留项间细分割线，避免多层边框嵌套；隐藏左侧图标适合空间紧凑的只读信息分组。"
      :code="variantsCode"
    >
      <div class="demo-two-col">
        <div class="demo-variant-box">
          <div class="demo-variant-box__header">
            <span class="demo-variant-box__title">无边框模式</span>
            <VisBadge color="grey" size="sm" label="borderless" />
          </div>
          <VisAccordion v-model="borderlessValue" :items="variantItems" borderless />
        </div>

        <div class="demo-variant-box">
          <div class="demo-variant-box__header">
            <span class="demo-variant-box__title">隐藏左侧图标</span>
            <VisBadge color="grey" size="sm" label=":icon=&quot;false&quot;" />
          </div>
          <VisAccordion v-model="noIconValue" :items="variantItems" :icon="false" />
        </div>
      </div>
    </DemoShowcaseCard>

    <DemoShowcaseCard
      title="声明式组合与宽松 FAQ 尺寸（size=&quot;lg&quot;）"
      description="直接使用多个 VisAccordionItem 组合，自动通过上下文共享展开状态、尺寸、边框与方向键导航，并支持 #leading 与富文本内容插槽。"
      :code="composedCode"
    >
      <div class="demo-accordion-stage">
        <VisAccordion v-model="composedValue" multiple borderless size="lg">
          <VisAccordionItem item-key="security" title="分支保护与安全门禁">
            <template #leading>
              <ShieldTickIcon :size="16" decorative />
            </template>
            主干分支强制开启至少 2 名评审人批准与依赖漏洞扫描，发现阻断级问题时自动拦截合入并附带修复建议。
          </VisAccordionItem>

          <VisAccordionItem item-key="branch" title="版本分支命名与自动清理策略">
            <template #leading>
              <GitBranch01Icon :size="16" decorative />
            </template>
            发布分支统一以 <code>release/</code> 前缀命名，完成基线归档并稳定运行 14 天后由自动化任务安全清理。
          </VisAccordionItem>

          <VisAccordionItem item-key="audit" title="发布证据链与合规审计留痕">
            <template #leading>
              <CheckVerified01Icon :size="16" decorative />
            </template>
            每次变更的评审记录、流水线报告与制品 SHA-256 摘要会自动固化为只读审计包，支持一键导出核验。
          </VisAccordionItem>
        </VisAccordion>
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

.demo-accordion-stage {
  inline-size: 100%;
  max-inline-size: 680px;
  margin-inline: auto;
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

.demo-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-24);
  align-items: start;
}

.demo-variant-box {
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.demo-variant-box__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
}

.demo-variant-box__title {
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
  font-weight: 500;
  line-height: var(--font-text-md-line-height);
}

@media (max-width: 780px) {
  .demo-two-col {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
