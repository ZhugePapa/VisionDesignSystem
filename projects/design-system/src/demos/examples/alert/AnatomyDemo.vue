<script setup lang="ts">
import { VisAlert } from '../../../index'
</script>

<template>
  <div class="anatomy">
    <div class="anatomy__stage">
      <div class="anatomy__preview" inert aria-hidden="true">
        <VisAlert
          type="primary"
          title="已开启全新制品签名校验流程"
          description
          description-text="正式构建产物将自动生成 SBOM 清单与摘要记录。"
          actions
          closeable
        />
      </div>

      <!-- 标注层：仅用于展示，不参与交互 -->
      <div class="anatomy__layer" aria-hidden="true">
        <i class="ln ln--h" style="left: -20px; top: 27px; width: 38px" />
        <b class="mk" style="left: -40px; top: 18px">1</b>

        <i class="ln ln--v" style="left: 112px; top: -18px; height: 38px" />
        <b class="mk" style="left: 103px; top: -38px">2</b>

        <i class="ln ln--h" style="left: -20px; top: 55px; width: 68px" />
        <b class="mk" style="left: -40px; top: 46px">3</b>

        <i class="ln ln--v" style="left: 108px; top: calc(100% - 22px); height: 40px" />
        <b class="mk" style="left: 99px; top: calc(100% + 18px)">4</b>

        <i class="ln ln--h" style="left: 500px; top: 32px; width: 40px" />
        <b class="mk" style="left: 540px; top: 23px">5</b>

        <i class="ln ln--v" style="left: 340px; top: 100%; height: 18px" />
        <b class="mk" style="left: 331px; top: calc(100% + 18px)">6</b>
      </div>
    </div>
  </div>
</template>

<style scoped>
.anatomy {
  inline-size: 100%;
  display: flex;
  justify-content: center;
  overflow-x: auto;
  padding: var(--space-48) var(--space-80, 80px) var(--space-48);
  box-sizing: border-box;
}

.anatomy__stage {
  position: relative;
  flex: 0 0 520px;
  inline-size: 520px;
}

.anatomy__preview {
  pointer-events: none;
  user-select: none;
}

.anatomy__layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.mk {
  position: absolute;
  inline-size: 20px;
  block-size: 20px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--utility-pink-500);
  color: var(--color-text-white);
  font-size: var(--font-text-sm-size);
  font-weight: var(--font-weight-semibold);
  line-height: 1;
}

.ln {
  position: absolute;
  background: var(--utility-pink-500);
}

.ln--h {
  block-size: 1px;
}

.ln--v {
  inline-size: 1px;
}
</style>
