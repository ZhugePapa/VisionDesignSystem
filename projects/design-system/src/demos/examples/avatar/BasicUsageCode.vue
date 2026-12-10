<script setup lang="ts">
import { VisAvatar } from 'vision-design-system'
</script>

<template>
  <VisAvatar type="image" size="xl" image-variant="06" badge="state" />
  <VisAvatar type="text" size="xl" text="林清远" badge="number" :badge-count="3" />
  <VisAvatar type="icon" size="xl" icon="user-03" shape-square />
</template>
