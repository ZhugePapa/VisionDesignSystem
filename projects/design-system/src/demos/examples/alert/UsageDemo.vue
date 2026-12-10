<script setup lang="ts">
import { DocUsageTabs, type DocUsageTabItem } from '../../../docs/components'

const tabs: DocUsageTabItem[] = [
  {
    value: 'basic',
    label: '基础与描述',
    code: `<script setup lang="ts">
import { VisAlert } from 'vision-design-system'
<\/script>

<template>
  <VisAlert type="info" title="当前展示为近 7 天汇总数据" />

  <VisAlert
    type="warning"
    title="证书将在 7 天后到期"
    description
    description-text="请尽快更新域名 TLS 证书并重新下发至入口网关。"
  />
</template>`,
  },
  {
    value: 'interactive',
    label: '操作与关闭',
    code: `<script setup lang="ts">
import { ref } from 'vue'
import { VisAlert, VisButton } from 'vision-design-system'

const visible = ref(true)
<\/script>

<template>
  <VisAlert
    v-model="visible"
    type="danger"
    title="检测到高危依赖漏洞，已阻断合入"
    description
    description-text="请升级受影响的依赖版本并重新触发流水线验证。"
    actions
    closeable
    @detail="() => console.log('detail')"
    @after-leave="() => console.log('closed')"
  >
    <template #actions>
      <VisButton variant="link-color" size="md">查看扫描报告</VisButton>
    </template>
  </VisAlert>
</template>`,
  },
]
</script>

<template>
  <DocUsageTabs :tabs="tabs" aria-label="警告提示用例方式切换" />
</template>
