<script setup lang="ts">
import { DocKeyboardInteractions, type DocKeyboardInteractionItem } from '../../../docs/components'

const interactions: DocKeyboardInteractionItem[] = [
  {
    keys: [['Tab'], ['Shift', 'Tab']],
    description: '依次在提示内的操作按钮（如「忽略」「查看详情」）与关闭按钮之间移动焦点。',
  },
  {
    keys: [['Enter'], ['Space']],
    description: '触发当前聚焦的操作按钮，或激活关闭按钮以隐藏当前提示。',
  },
]
</script>

<template>
  <DocKeyboardInteractions :items="interactions" aria-label="警告提示键盘操作说明" />
</template>
