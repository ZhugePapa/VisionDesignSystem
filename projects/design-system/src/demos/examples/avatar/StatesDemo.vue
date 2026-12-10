<script setup lang="ts">
import { computed, ref } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAvatar,
  VisSegmented,
  type VisAvatarBadge,
  type VisAvatarState,
  type VisSegmentedOption,
} from '../../../index'

type AvatarStateMode = 'default' | 'hover' | 'dot' | 'number' | 'state'

const activeState = ref<AvatarStateMode>('default')

const stateOptions: VisSegmentedOption[] = [
  { value: 'default', label: '默认' },
  { value: 'hover', label: '悬停' },
  { value: 'dot', label: '红点角标' },
  { value: 'number', label: '数字角标' },
  { value: 'state', label: '在线状态' },
]

const stateNotes: Record<AvatarStateMode, string> = {
  default: '默认态下图片头像带细微内描边，文字与图标头像采用浅灰表面与边框。',
  hover: '悬停态下图片头像叠加柔和暗色遮罩，文字与图标头像背景切换为次级底色。',
  dot: '红点角标位于右上角，用于轻量提醒存在未读通知但不强调具体条数。',
  number: '数字角标位于右上角，适合展示待处理消息或未读提醒的具体数量。',
  state: '绿色在线状态点固定于右下角，用于传达成员当前在线或活跃状态。',
}

const avatarState = computed<VisAvatarState>(() => (activeState.value === 'hover' ? 'hover' : 'default'))
const avatarBadge = computed<VisAvatarBadge>(() => {
  if (activeState.value === 'dot' || activeState.value === 'number' || activeState.value === 'state') {
    return activeState.value
  }
  return 'none'
})
</script>

<template>
  <DocPlayground :max-width="560">
    <template #controls>
      <div class="avatar-states-controls">
        <VisSegmented
          v-model="activeState"
          :options="stateOptions"
          size="md"
          :icon="false"
          aria-label="头像状态切换"
        />
        <p class="avatar-states-controls__desc">{{ stateNotes[activeState] }}</p>
      </div>
    </template>

    <div class="avatar-states-stage">
      <VisAvatar
        type="image"
        size="xl"
        image-variant="06"
        :state="avatarState"
        :badge="avatarBadge"
        :badge-count="5"
      />
      <VisAvatar
        type="text"
        size="xl"
        text="林清远"
        :state="avatarState"
        :badge="avatarBadge"
        :badge-count="5"
      />
      <VisAvatar
        type="icon"
        size="xl"
        icon="user-03"
        :state="avatarState"
        :badge="avatarBadge"
        :badge-count="5"
      />
    </div>
  </DocPlayground>
</template>

<style scoped>
.avatar-states-controls {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-12);
}

.avatar-states-controls__desc {
  margin: 0;
  min-block-size: var(--font-text-md-line-height);
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.avatar-states-stage {
  inline-size: 100%;
  min-block-size: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-32);
}
</style>
