<script setup lang="ts">
import { VisAvatar } from '../../../index'
</script>

<template>
  <div class="anatomy">
    <div class="anatomy__stage">
      <div class="anatomy__preview" inert aria-hidden="true">
        <div class="anatomy__unit">
          <VisAvatar
            type="image"
            size="xxl"
            image-variant="06"
            badge="number"
            :badge-count="3"
          />
          <div class="anatomy__meta">
            <p class="anatomy__title">林清远</p>
            <p class="anatomy__subtitle">linqingyuan · 架构师</p>
          </div>
        </div>
      </div>

      <!-- 标注层：仅用于展示，不参与交互 -->
      <div class="anatomy__layer" aria-hidden="true">
        <i class="ln ln--v" style="left: 28px; top: 56px; height: 22px" />
        <b class="mk" style="left: 19px; top: 78px">1</b>

        <i class="ln ln--h" style="left: -26px; top: 28px; width: 42px" />
        <b class="mk" style="left: -46px; top: 19px">2</b>

        <i class="ln ln--v" style="left: 50px; top: -22px; height: 22px" />
        <b class="mk" style="left: 41px; top: -42px">3</b>

        <i class="ln ln--v" style="left: 96px; top: -22px; height: 30px" />
        <b class="mk" style="left: 87px; top: -42px">4</b>

        <i class="ln ln--v" style="left: 146px; top: 48px; height: 30px" />
        <b class="mk" style="left: 137px; top: 78px">5</b>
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
  padding: var(--space-56) var(--space-80, 80px) var(--space-56);
  box-sizing: border-box;
}

.anatomy__stage {
  position: relative;
  flex: 0 0 220px;
  inline-size: 220px;
}

.anatomy__preview {
  pointer-events: none;
  user-select: none;
}

.anatomy__unit {
  display: inline-flex;
  align-items: center;
  gap: var(--space-12);
}

.anatomy__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.anatomy__title {
  margin: 0;
  color: var(--color-text-primary);
  font-family: var(--font-family-text);
  font-size: var(--font-text-lg-size);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-text-lg-line-height);
}

.anatomy__subtitle {
  margin: 0;
  color: var(--color-text-tertiary);
  font-family: var(--font-family-text);
  font-size: var(--font-text-md-size);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-text-md-line-height);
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
