<script setup lang="ts">
import { ref } from 'vue'
import { VisAlert } from 'vision-design-system'

const visible = ref(true)
</script>

<template>
  <VisAlert
    v-model="visible"
    type="info"
    title="系统将于本周六凌晨进行例行维护"
    description
    description-text="维护窗口为 02:00–04:00，期间只读接口正常可用，变更发布将暂停提交。"
    actions
    closeable
  />
</template>
