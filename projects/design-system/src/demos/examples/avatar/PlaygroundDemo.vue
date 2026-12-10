<script setup lang="ts">
import { ref } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAvatar,
  VisCheckbox,
  VisSegmented,
  type VisAvatarBadge,
  type VisAvatarSize,
  type VisAvatarType,
  type VisSegmentedOption,
} from '../../../index'

const avatarType = ref<VisAvatarType>('image')
const avatarSize = ref<VisAvatarSize>('xl')
const badgeMode = ref<VisAvatarBadge>('none')
const shapeSquare = ref(false)

const typeOptions: VisSegmentedOption[] = [
  { value: 'image', label: '图片' },
  { value: 'text', label: '文字' },
  { value: 'icon', label: '图标' },
]

const sizeOptions: VisSegmentedOption[] = [
  { value: 'sm', label: 'sm' },
  { value: 'md', label: 'md' },
  { value: 'lg', label: 'lg' },
  { value: 'xl', label: 'xl' },
  { value: 'xxl', label: 'xxl' },
]

const badgeOptions: VisSegmentedOption[] = [
  { value: 'none', label: '无角标' },
  { value: 'dot', label: '红点' },
  { value: 'number', label: '数字' },
  { value: 'state', label: '在线' },
]
</script>

<template>
  <DocPlayground :max-width="640">
    <template #controls>
      <VisSegmented
        v-model="avatarType"
        :options="typeOptions"
        size="md"
        :icon="false"
        aria-label="头像内容形态"
      />

      <VisSegmented
        v-model="avatarSize"
        :options="sizeOptions"
        size="md"
        :icon="false"
        aria-label="头像尺寸"
      />

      <VisSegmented
        v-model="badgeMode"
        :options="badgeOptions"
        size="md"
        :icon="false"
        aria-label="头像角标类型"
      />

      <VisCheckbox v-model="shapeSquare">圆角方形</VisCheckbox>
    </template>

    <div class="avatar-playground-stage">
      <VisAvatar
        :type="avatarType"
        :size="avatarSize"
        :badge="badgeMode"
        :badge-count="3"
        :shape-square="shapeSquare"
        image-variant="06"
        text="林清远"
        icon="user-03"
      />
    </div>
  </DocPlayground>
</template>

<style scoped>
.avatar-playground-stage {
  inline-size: 100%;
  min-block-size: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
