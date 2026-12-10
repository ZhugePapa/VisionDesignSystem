<script setup lang="ts">
import { DocUsageTabs, type DocUsageTabItem } from '../../../docs/components'

const tabs: DocUsageTabItem[] = [
  {
    value: 'basic',
    label: '基础头像',
    code: `<script setup lang="ts">
import { VisAvatar } from 'vision-design-system'
<\/script>

<template>
  <VisAvatar type="image" size="md" image-variant="06" badge="state" />
  <VisAvatar type="text" size="md" text="林清远" badge="number" :badge-count="3" />
  <VisAvatar type="icon" size="md" icon="user-03" shape-square />
</template>`,
  },
  {
    value: 'group',
    label: '头像组',
    code: `<script setup lang="ts">
import { VisAvatarGroup, type VisAvatarGroupItem } from 'vision-design-system'

const members: VisAvatarGroupItem[] = [
  { variant: '01', alt: '林清远' },
  { variant: '02', alt: '陈思琪' },
  { variant: '03', alt: '周明轩' },
]
<\/script>

<template>
  <VisAvatarGroup size="md" :items="members" addition addition-label="+5" />
</template>`,
  },
  {
    value: 'label',
    label: '头像标签',
    code: `<script setup lang="ts">
import { VisAvatarLabel } from 'vision-design-system'
<\/script>

<template>
  <VisAvatarLabel
    size="lg"
    title="林清远"
    subtitle="linqingyuan"
    avatar-image-variant="06"
  />
</template>`,
  },
]
</script>

<template>
  <DocUsageTabs :tabs="tabs" aria-label="头像用例方式切换" />
</template>
