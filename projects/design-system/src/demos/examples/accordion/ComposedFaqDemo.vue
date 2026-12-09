<script setup lang="ts">
import { ref } from 'vue'

import { VisAccordion, VisAccordionItem, type VisAccordionValue } from '../../../index'
import { CheckVerified01Icon } from '../../../components/icons/generated/icons/CheckVerified01Icon'
import { GitBranch01Icon } from '../../../components/icons/generated/icons/GitBranch01Icon'
import { ShieldTickIcon } from '../../../components/icons/generated/icons/ShieldTickIcon'

const openKeys = ref<VisAccordionValue>(['security', 'branch'])
</script>

<template>
  <div class="accordion-composed">
    <VisAccordion v-model="openKeys" multiple borderless size="lg">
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
</template>

<style scoped>
.accordion-composed {
  inline-size: 100%;
  max-inline-size: 680px;
  margin-inline: auto;
}

.accordion-composed code {
  border-radius: var(--radius-sm);
  padding: 1px 5px;
  background: var(--color-bg-secondary);
  color: var(--color-text-primary);
  font-family: var(--font-family-mono);
  font-size: 12px;
}
</style>
