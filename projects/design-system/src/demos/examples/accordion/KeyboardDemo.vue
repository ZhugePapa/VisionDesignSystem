<script setup lang="ts">
import { DocKeyboardInteractions, type DocKeyboardInteractionItem } from '../../../docs/components'

const interactions: DocKeyboardInteractionItem[] = [
  {
    keys: [['Tab'], ['Shift', 'Tab']],
    description: '进入或离开折叠面板组；收起面板内的可聚焦元素会被自动隔离，不会被聚焦。',
  },
  {
    keys: [['Enter'], ['Space']],
    description: '展开或收起当前聚焦的折叠项。',
  },
  {
    keys: [['ArrowDown'], ['ArrowUp']],
    description: '在同级面板标题间向下或向上移动焦点，支持首尾循环并自动跳过禁用项。',
  },
  {
    keys: [['Home'], ['End']],
    description: '快速聚焦到当前面板组的第一项或最后一项。',
  },
]
</script>

<template>
  <DocKeyboardInteractions :items="interactions" aria-label="折叠面板键盘操作说明" />
</template>
