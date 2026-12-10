<script setup lang="ts">
import { VisAccordion, VisAccordionItem } from '../../../index'
import { File06Icon } from '../../../components/icons/generated/icons/File06Icon'
</script>

<template>
  <div class="anatomy">
    <div class="anatomy__stage">
      <div class="anatomy__preview" inert aria-hidden="true">
        <VisAccordion default-value="a">
          <VisAccordionItem item-key="a" title="发布前基线校验">
            <template #leading><File06Icon :size="16" decorative /></template>
            校验通过后开放审批入口。
          </VisAccordionItem>
        </VisAccordion>
      </div>

      <!-- 标注层：仅用于展示，不参与交互 -->
      <div class="anatomy__layer" aria-hidden="true">
        <i class="ln ln--h" style="left: -20px; top: 24px; width: 45px" />
        <b class="mk" style="left: -40px; top: 15px">1</b>

        <i class="ln ln--v" style="left: 65px; top: -14px; height: 39px" />
        <b class="mk" style="left: 56px; top: -34px">2</b>

        <i class="ln ln--h" style="left: 455px; top: 24px; width: 45px" />
        <b class="mk" style="left: 500px; top: 15px">3</b>

        <i class="ln ln--v" style="left: 548px; top: 1px; height: 48px" />
        <i class="ln ln--h" style="left: 543px; top: 1px; width: 10px" />
        <i class="ln ln--h" style="left: 543px; top: 49px; width: 10px" />
        <b class="mk" style="left: 556px; top: 15px">4</b>

        <i class="ln ln--h" style="left: -20px; top: 60px; width: 61px" />
        <b class="mk" style="left: -40px; top: 51px">5</b>

        <i class="ln ln--v" style="left: 240px; top: 100%; height: 16px" />
        <b class="mk" style="left: 231px; top: calc(100% + 16px)">6</b>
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
  padding: var(--space-40) var(--space-80, 80px) var(--space-48);
  box-sizing: border-box;
}

.anatomy__stage {
  position: relative;
  flex: 0 0 480px;
  inline-size: 480px;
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
