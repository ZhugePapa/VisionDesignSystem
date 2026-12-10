<script setup lang="ts">
import { DocKeyboardInteractions, type DocKeyboardInteractionItem } from '../../../docs/components'

const interactions: DocKeyboardInteractionItem[] = [
  {
    keys: [['Tab'], ['Shift', 'Tab']],
    description: '头像默认为静态展示元素不参与聚焦；当外层包裹为按钮、链接或下拉触发器时，将焦点移入或移出该触发器。',
  },
  {
    keys: [['Enter'], ['Space']],
    description: '当头像作为可点击触发器（如打开个人名片或账户菜单）时，激活对应操作。',
  },
]
</script>

<template>
  <DocKeyboardInteractions :items="interactions" aria-label="头像键盘操作说明" />
</template>
