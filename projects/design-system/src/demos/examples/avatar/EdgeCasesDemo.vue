<script setup lang="ts">
import { ref } from 'vue'

import { DocPlayground } from '../../../docs/components'
import {
  VisAvatar,
  VisAvatarGroup,
  VisAvatarLabel,
  VisSegmented,
  type VisAvatarGroupItem,
  type VisAvatarSize,
  type VisSegmentedOption,
} from '../../../index'

type AvatarEdgeKey = 'sizes-text' | 'shapes' | 'group' | 'label-overflow'

const activeCase = ref<AvatarEdgeKey>('sizes-text')

const caseOptions: VisSegmentedOption[] = [
  { value: 'sizes-text', label: '全尺寸与文字截断' },
  { value: 'shapes', label: '多形态与方形' },
  { value: 'group', label: '头像组堆叠' },
  { value: 'label-overflow', label: '标签长文案截断' },
]

const allSizes: VisAvatarSize[] = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl']

const groupMembers: VisAvatarGroupItem[] = [
  { variant: '01', alt: '林清远' },
  { variant: '02', alt: '陈思琪' },
  { variant: '03', alt: '周明轩' },
  { variant: '04', alt: '苏晚晴' },
]
</script>

<template>
  <DocPlayground :max-width="640">
    <template #controls>
      <div class="avatar-edge-controls">
        <VisSegmented
          v-model="activeCase"
          :options="caseOptions"
          size="md"
          :icon="false"
          aria-label="头像内容边界切换"
        />

        <p v-if="activeCase === 'sizes-text'" class="avatar-edge-controls__desc">
          提供 <code>xxs</code>（16px）至 <code>xxl</code>（56px）共 7 档尺寸；文字头像在 <code>xxs</code> / <code>xs</code> / <code>sm</code> 自动取首字，其余尺寸展示前两个字符，避免拥挤溢出。
        </p>
        <p v-else-if="activeCase === 'shapes'" class="avatar-edge-controls__desc">
          圆形头像用于人物身份标识，开启 <code>shapeSquare</code> 切换为圆角方形后更适合团队空间、应用或系统机器人标识。
        </p>
        <p v-else-if="activeCase === 'group'" class="avatar-edge-controls__desc">
          <code>VisAvatarGroup</code> 按尺寸自动计算重叠间距并叠加 2px 白色外描边，超出展示上限的成员统一收口为末尾余量项（如 <code>+5</code>）。
        </p>
        <p v-else class="avatar-edge-controls__desc">
          <code>VisAvatarLabel</code> 在窄容器内自动触发单行省略截断，避免长姓名、长邮箱或超长岗位说明撑破列表与卡片布局。
        </p>
      </div>
    </template>

    <div class="avatar-edge-stage">
      <div v-if="activeCase === 'sizes-text'" class="avatar-edge-row">
        <div v-for="sz in allSizes" :key="sz" class="avatar-edge-cell">
          <VisAvatar type="text" :size="sz" text="诸葛亮" />
          <span class="avatar-edge-caption">{{ sz }}</span>
        </div>
      </div>

      <div v-else-if="activeCase === 'shapes'" class="avatar-edge-pairs">
        <div class="avatar-edge-row">
          <VisAvatar type="image" size="xl" image-variant="02" />
          <VisAvatar type="text" size="xl" text="周明轩" />
          <VisAvatar type="icon" size="xl" icon="user-03" />
        </div>
        <div class="avatar-edge-row">
          <VisAvatar type="image" size="xl" image-variant="02" shape-square />
          <VisAvatar type="text" size="xl" text="研发组" shape-square />
          <VisAvatar type="icon" size="xl" icon="code-02" shape-square />
        </div>
      </div>

      <div v-else-if="activeCase === 'group'" class="avatar-edge-groups">
        <div class="avatar-edge-cell">
          <VisAvatarGroup size="lg" shape="round" :items="groupMembers" addition addition-label="+5" />
          <span class="avatar-edge-caption">圆形堆叠</span>
        </div>
        <div class="avatar-edge-cell">
          <VisAvatarGroup size="lg" shape="square" :items="groupMembers" addition addition-label="+5" />
          <span class="avatar-edge-caption">方形堆叠</span>
        </div>
      </div>

      <div v-else class="avatar-edge-labels">
        <div class="avatar-edge-label-box">
          <VisAvatarLabel
            size="lg"
            title="张大山"
            subtitle="zhangdashan"
            avatar-image-variant="01"
          />
        </div>
        <div class="avatar-edge-label-box">
          <VisAvatarLabel
            size="lg"
            title="欧阳端木青云"
            subtitle="ouyang.duanmu.qingyun@vision-design-system.internal"
            avatar-image-variant="07"
          />
        </div>
      </div>
    </div>
  </DocPlayground>
</template>

<style scoped>
.avatar-edge-controls {
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-12);
}

.avatar-edge-controls__desc {
  margin: 0;
  min-block-size: calc(var(--font-text-md-line-height) * 2);
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
}

.avatar-edge-controls__desc code {
  display: inline-block;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-sm);
  padding: 0 var(--space-6);
  background: var(--color-bg-primary);
  color: var(--color-text-secondary);
  font-family: var(--font-family-mono);
  font-size: var(--font-code-sm-size);
  line-height: var(--font-code-sm-line-height);
}

.avatar-edge-stage {
  inline-size: 100%;
  min-block-size: 136px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-edge-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: center;
  gap: var(--space-24);
}

.avatar-edge-pairs {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-20);
}

.avatar-edge-groups {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-48);
}

.avatar-edge-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-8);
}

.avatar-edge-caption {
  color: var(--color-text-tertiary);
  font-size: var(--font-text-sm-size);
  line-height: var(--font-text-sm-line-height);
}

.avatar-edge-labels {
  inline-size: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-24);
}

.avatar-edge-label-box {
  inline-size: 240px;
  padding: var(--space-12) var(--space-16);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background: var(--color-bg-primary);
  box-sizing: border-box;
  overflow: hidden;
}

.avatar-edge-label-box :deep(.vis-avatar-label) {
  inline-size: 100%;
}
</style>
