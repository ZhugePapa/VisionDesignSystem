<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

import VisButton from '../button/VisButton.vue'
import Icon from '../icons/Icon.vue'
import { XCircleIcon } from '../icons/generated/icons/XCircleIcon'
import type { IconName } from '../icons/generated/names.generated'
import type {
  VisDatePickerShortcut,
  VisDatePickerState,
  VisDatePickerValue,
} from './date-picker.types'

type DaySelectType = 'none' | 'default' | 'start' | 'midst' | 'end'

interface DayCell {
  key: string
  date: Date
  day: number
  inCurrentMonth: boolean
  isToday: boolean
  isDisabled: boolean
  selectType: DaySelectType
}

const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六']

const props = withDefaults(
  defineProps<{
    modelValue?: VisDatePickerValue
    range?: boolean
    disabled?: boolean
    readonly?: boolean
    error?: string | boolean
    state?: VisDatePickerState
    placeholder?: string
    startPlaceholder?: string
    endPlaceholder?: string
    open?: boolean
    prefix?: boolean
    prefixIcon?: IconName
    showFooterShortcuts?: boolean
    shortcuts?: VisDatePickerShortcut[]
    disabledDate?: (date: Date) => boolean
    id?: string
    ariaLabel?: string
    ariaLabelledby?: string
    ariaDescribedby?: string
  }>(),
  {
    modelValue: null,
    range: false,
    disabled: false,
    readonly: false,
    error: false,
    state: 'default',
    placeholder: '请选择日期',
    startPlaceholder: '选择开始日期',
    endPlaceholder: '选择结束日期',
    open: undefined,
    prefix: true,
    prefixIcon: 'calendar',
    showFooterShortcuts: true,
    shortcuts: () => [
      { label: '最近 3 天', days: 3 },
      { label: '最近 7 天', days: 7 },
      { label: '最近 30 天', days: 30 },
    ],
    disabledDate: undefined,
  },
)

const emit = defineEmits<{
  (event: 'update:modelValue', value: VisDatePickerValue): void
  (event: 'change', value: VisDatePickerValue): void
  (event: 'update:open', value: boolean): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelId = useId()
const displayId = useId()
const isHovering = ref(false)
const isFieldFocused = ref(false)
const internalOpen = ref(false)
const focusedDate = ref<Date | null>(null)
const draftRangeStart = ref<Date | null>(null)
const draftRangeHoverEnd = ref<Date | null>(null)

function normalizeDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function sameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}/${month}/${day}`
}

function dateLabel(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

function parseDateString(value: string): Date | null {
  const match = value.trim().match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/)
  if (!match) return null
  const year = Number.parseInt(match[1], 10)
  const month = Number.parseInt(match[2], 10) - 1
  const day = Number.parseInt(match[3], 10)
  const date = new Date(year, month, day)
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null
  return normalizeDate(date)
}

function addDays(date: Date, days: number): Date {
  return normalizeDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days))
}

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

function compareDate(a: Date, b: Date): number {
  const aTime = normalizeDate(a).getTime()
  const bTime = normalizeDate(b).getTime()
  if (aTime === bTime) return 0
  return aTime > bTime ? 1 : -1
}

const selectedSingleDate = computed<Date | null>(() => {
  if (props.range) return null
  if (typeof props.modelValue !== 'string') return null
  return parseDateString(props.modelValue)
})

const selectedRangeDates = computed<[Date, Date] | null>(() => {
  if (!props.range) return null
  if (!Array.isArray(props.modelValue) || props.modelValue.length !== 2) return null
  const start = parseDateString(props.modelValue[0])
  const end = parseDateString(props.modelValue[1])
  if (!start || !end) return null
  return compareDate(start, end) <= 0 ? [start, end] : [end, start]
})

const activeRangeDates = computed<[Date, Date] | null>(() => {
  if (!props.range) return null
  if (draftRangeStart.value) {
    const start = draftRangeStart.value
    const hovered = draftRangeHoverEnd.value
    if (hovered && !sameDay(hovered, start)) return [start, hovered]
    return [start, start]
  }
  if (selectedRangeDates.value) return selectedRangeDates.value
  return null
})

function resolveInitialMonth(): Date {
  if (props.range) {
    if (selectedRangeDates.value) {
      return new Date(selectedRangeDates.value[0].getFullYear(), selectedRangeDates.value[0].getMonth(), 1)
    }
    if (draftRangeStart.value) return new Date(draftRangeStart.value.getFullYear(), draftRangeStart.value.getMonth(), 1)
  } else if (selectedSingleDate.value) {
    return new Date(selectedSingleDate.value.getFullYear(), selectedSingleDate.value.getMonth(), 1)
  }

  const today = normalizeDate(new Date())
  return new Date(today.getFullYear(), today.getMonth(), 1)
}

const leftMonth = ref<Date>(resolveInitialMonth())

const panelOpen = computed(() => {
  if (props.disabled || props.readonly) return false
  if (props.open !== undefined) return props.open
  return internalOpen.value
})

watch(
  () => [props.modelValue, props.range],
  () => {
    if (panelOpen.value) return
    leftMonth.value = resolveInitialMonth()
    if (!props.range) draftRangeStart.value = null
  },
)

const rightMonth = computed(() => addMonths(leftMonth.value, 1))

const isInvalid = computed(() => !props.disabled && (props.state === 'danger' || Boolean(props.error)))
const visualState = computed<'default' | 'hover' | 'focus' | 'danger' | 'disabled'>(() => {
  if (props.disabled) return 'disabled'
  if (isInvalid.value) return 'danger'
  if (panelOpen.value || isFieldFocused.value || props.state === 'focus') return 'focus'
  if ((props.state === 'hover' || isHovering.value) && !props.readonly) return 'hover'
  return 'default'
})

const hasSelection = computed(() => {
  if (props.range) {
    if (selectedRangeDates.value) return true
    return !!draftRangeStart.value
  }
  return !!selectedSingleDate.value
})

const controlClasses = computed(() => ({
  'is-range': props.range,
  'is-disabled': props.disabled,
  'is-readonly': props.readonly,
  'is-state-default': visualState.value === 'default',
  'is-state-hover': visualState.value === 'hover',
  'is-state-focus': visualState.value === 'focus',
  'is-state-danger': visualState.value === 'danger',
  'is-selected': hasSelection.value,
}))

const showClear = computed(() => {
  if (props.disabled || props.readonly || !hasSelection.value) return false
  return visualState.value === 'hover' || visualState.value === 'focus' || visualState.value === 'danger'
})
const describedBy = computed(() => [
  props.ariaDescribedby,
  (props.ariaLabel || props.ariaLabelledby) && hasSelection.value ? displayId : undefined,
].filter(Boolean).join(' ') || undefined)

const singleDisplayText = computed(() => {
  if (selectedSingleDate.value) return formatDate(selectedSingleDate.value)
  return props.placeholder
})

const rangeDisplayStartText = computed(() => {
  if (selectedRangeDates.value) return formatDate(selectedRangeDates.value[0])
  if (draftRangeStart.value) return formatDate(draftRangeStart.value)
  return props.startPlaceholder
})

const rangeDisplayEndText = computed(() => {
  if (selectedRangeDates.value) return formatDate(selectedRangeDates.value[1])
  return props.endPlaceholder
})

function emitValue(value: VisDatePickerValue): void {
  emit('update:modelValue', value)
  emit('change', value)
}

function setOpen(nextOpen: boolean): void {
  if (props.disabled || (nextOpen && props.readonly)) return

  if (props.open === undefined) internalOpen.value = nextOpen

  emit('update:open', nextOpen)

  if (!nextOpen) {
    draftRangeStart.value = null
    draftRangeHoverEnd.value = null
  } else if (props.range && selectedRangeDates.value) {
    draftRangeStart.value = null
    draftRangeHoverEnd.value = null
    leftMonth.value = new Date(selectedRangeDates.value[0].getFullYear(), selectedRangeDates.value[0].getMonth(), 1)
  }
}

function onControlClick(): void {
  const opening = !panelOpen.value
  if (opening) focusedDate.value = null
  setOpen(opening)
  if (opening) {
    void nextTick(() => {
      if (panelOpen.value) focusActiveDay()
    })
  }
}

function closeAndFocus(): void {
  setOpen(false)
  triggerRef.value?.focus({ preventScroll: true })
}

function onFocusOut(event: FocusEvent): void {
  if (panelOpen.value && event.relatedTarget instanceof Node && !rootRef.value?.contains(event.relatedTarget)) setOpen(false)
}

function onFieldFocusOut(event: FocusEvent): void {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) isFieldFocused.value = false
}

function onPointerEnter(): void {
  if (props.disabled) return
  isHovering.value = true
}

function onPointerLeave(): void {
  isHovering.value = false
}

function onDayHover(cell: DayCell): void {
  if (!props.range) return
  if (!draftRangeStart.value) return
  if (cell.isDisabled) return
  draftRangeHoverEnd.value = normalizeDate(cell.date)
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (!panelOpen.value) return
  const root = rootRef.value
  if (!root) return
  if (root.contains(event.target as Node)) return
  setOpen(false)
}

function onEscape(event: KeyboardEvent): void {
  if (!panelOpen.value || event.defaultPrevented) return
  event.preventDefault()
  event.stopPropagation()
  closeAndFocus()
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
})

function getSelectType(date: Date): DaySelectType {
  if (props.range) {
    const range = activeRangeDates.value
    if (!range) return 'none'

    const [start, end] = range
    const minDate = compareDate(start, end) <= 0 ? start : end
    const maxDate = compareDate(start, end) <= 0 ? end : start
    const compareWithMin = compareDate(date, minDate)
    const compareWithMax = compareDate(date, maxDate)

    if (sameDay(start, end)) {
      if (draftRangeStart.value && !draftRangeHoverEnd.value && sameDay(date, start)) return 'start'
      return sameDay(date, start) ? 'default' : 'none'
    }

    if (sameDay(date, start)) return 'start'
    if (sameDay(date, end)) return 'end'
    if (compareWithMin > 0 && compareWithMax < 0) return 'midst'
    return 'none'
  }

  if (selectedSingleDate.value && sameDay(date, selectedSingleDate.value)) return 'default'
  return 'none'
}

function buildMonthCells(monthDate: Date): DayCell[] {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const monthStart = new Date(year, month, 1)
  const offset = monthStart.getDay()
  const gridStart = addDays(monthStart, -offset)
  const today = normalizeDate(new Date())

  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index)
    const inCurrentMonth = date.getMonth() === month
    const selectType = inCurrentMonth ? getSelectType(date) : 'none'
    const isDisabled = !!props.disabledDate?.(date)

    return {
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      date,
      day: date.getDate(),
      inCurrentMonth,
      isToday: sameDay(date, today),
      isDisabled,
      selectType,
    }
  })
}

const leftMonthCells = computed(() => buildMonthCells(leftMonth.value))
const rightMonthCells = computed(() => buildMonthCells(rightMonth.value))
const calendars = computed(() => {
  const months = [{ month: leftMonth.value, cells: leftMonthCells.value }]
  if (props.range) months.push({ month: rightMonth.value, cells: rightMonthCells.value })
  return months
})
const activeDay = computed(() => {
  const days = calendars.value.flatMap(({ cells }) => cells.filter((cell) => cell.inCurrentMonth))
  const selected = selectedRangeDates.value?.[0] ?? selectedSingleDate.value
  return days.find((cell) => sameDay(cell.date, focusedDate.value))
    ?? days.find((cell) => !cell.isDisabled && sameDay(cell.date, selected))
    ?? days.find((cell) => !cell.isDisabled && cell.isToday)
    ?? days.find((cell) => !cell.isDisabled)
    ?? days[0]
})

function focusActiveDay(): void {
  const panel = panelRef.value
  const target = panel?.querySelector<HTMLButtonElement>('.vis-date-picker__day-cell[tabindex="0"]') ?? panel
  target?.focus()
}

function moveDayFocus(date: Date): void {
  const month = new Date(date.getFullYear(), date.getMonth(), 1)
  if (month < leftMonth.value) leftMonth.value = month
  else if (month > (props.range ? rightMonth.value : leftMonth.value)) {
    leftMonth.value = props.range ? addMonths(month, -1) : month
  }
  focusedDate.value = date
  void nextTick(focusActiveDay)
}

function onDayKeydown(event: KeyboardEvent, cell: DayCell): void {
  const day = cell.date
  const offsets: Record<string, number> = {
    ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
    Home: -day.getDay(), End: 6 - day.getDay(),
  }
  let nextDay: Date
  if (event.key === 'PageUp' || event.key === 'PageDown') {
    const delta = (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1)
    const month = addMonths(day, delta)
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    nextDay = new Date(month.getFullYear(), month.getMonth(), Math.min(day.getDate(), lastDay))
  } else {
    const offset = offsets[event.key]
    if (offset === undefined) return
    nextDay = addDays(day, offset)
  }
  event.preventDefault()
  moveDayFocus(nextDay)
}

function onDayFocus(cell: DayCell): void {
  if (cell.inCurrentMonth) focusedDate.value = cell.date
  onDayHover(cell)
}

function monthLabel(date: Date): string {
  return `${date.getMonth() + 1}月`
}

function yearLabel(date: Date): string {
  return `${date.getFullYear()}年`
}

function shiftByMonth(delta: number): void {
  leftMonth.value = addMonths(leftMonth.value, delta)
}

function shiftByYear(delta: number): void {
  leftMonth.value = addMonths(leftMonth.value, delta * 12)
}

function selectDay(cell: DayCell): void {
  if (props.disabled || cell.isDisabled) return

  const selectedDate = normalizeDate(cell.date)

  if (!props.range) {
    emitValue(formatDate(selectedDate))
    closeAndFocus()
    return
  }

  if (!draftRangeStart.value) {
    if (selectedRangeDates.value) emitValue(null)
    draftRangeStart.value = selectedDate
    draftRangeHoverEnd.value = null
    return
  }

  const start = draftRangeStart.value
  const next: [string, string] =
    compareDate(start, selectedDate) <= 0
      ? [formatDate(start), formatDate(selectedDate)]
      : [formatDate(selectedDate), formatDate(start)]
  emitValue(next)
  draftRangeStart.value = null
  draftRangeHoverEnd.value = null
  closeAndFocus()
}

function onTodayShortcut(): void {
  const today = normalizeDate(new Date())

  if (props.range) {
    const value: [string, string] = [formatDate(today), formatDate(today)]
    emitValue(value)
  } else {
    emitValue(formatDate(today))
  }

  leftMonth.value = new Date(today.getFullYear(), today.getMonth(), 1)
  closeAndFocus()
}

function onRangeShortcut(days: number): void {
  if (!props.range) return
  const today = normalizeDate(new Date())
  const start = addDays(today, -(days - 1))
  const value: [string, string] = [formatDate(start), formatDate(today)]
  emitValue(value)
  leftMonth.value = new Date(start.getFullYear(), start.getMonth(), 1)
  closeAndFocus()
}

function onClear(): void {
  if (props.disabled || props.readonly) return
  draftRangeStart.value = null
  draftRangeHoverEnd.value = null
  emitValue(null)
  triggerRef.value?.focus({ preventScroll: true })
}

function cellClasses(cell: DayCell): Record<string, boolean> {
  return {
    'is-not-current': !cell.inCurrentMonth,
    'is-today': cell.isToday,
    'is-disabled': cell.isDisabled,
    'is-select-default': cell.selectType === 'default',
    'is-select-start': cell.selectType === 'start',
    'is-select-midst': cell.selectType === 'midst',
    'is-select-end': cell.selectType === 'end',
    'is-interactive': !cell.isDisabled,
  }
}
</script>

<template>
  <div
    ref="rootRef"
    class="vis-date-picker"
    :class="{ 'is-open': panelOpen }"
    :data-state="panelOpen ? 'open' : 'closed'"
    :data-disabled="disabled ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    @keydown.esc="onEscape"
    @focusout="onFocusOut"
  >
    <div
      class="vis-date-picker__field"
      @pointerenter="onPointerEnter"
      @pointerleave="onPointerLeave"
      @focusin="isFieldFocused = true"
      @focusout="onFieldFocusOut"
    >
      <button
        :id="id"
        ref="triggerRef"
        class="vis-date-picker__control"
        :class="[controlClasses, { 'has-clear': showClear }]"
        type="button"
        :disabled="disabled"
        :aria-readonly="readonly ? 'true' : undefined"
        :aria-invalid="isInvalid ? 'true' : undefined"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="describedBy"
        aria-haspopup="dialog"
        :aria-expanded="panelOpen"
        :aria-controls="panelOpen ? panelId : undefined"
        @click="onControlClick"
      >
        <span v-if="prefix" class="vis-date-picker__prefix" aria-hidden="true">
          <Icon :name="prefixIcon" :size="16" decorative />
        </span>

        <span :id="displayId" class="vis-date-picker__display">
          <template v-if="range">
            <span class="vis-date-picker__text vis-date-picker__text--start">{{ rangeDisplayStartText }}</span>
            <span class="vis-date-picker__separator">至</span>
            <span class="vis-date-picker__text vis-date-picker__text--end" :class="{ 'is-placeholder': !selectedRangeDates }">
              {{ rangeDisplayEndText }}
            </span>
          </template>

          <span v-else class="vis-date-picker__text">{{ singleDisplayText }}</span>
        </span>
      </button>

      <button v-if="showClear" class="vis-date-picker__clear" type="button" aria-label="清空日期" @click="onClear">
        <XCircleIcon :size="16" decorative />
      </button>
    </div>

    <Transition name="vis-date-picker-fade">
      <div
        v-if="panelOpen"
        :id="panelId"
        ref="panelRef"
        class="vis-date-picker__panel"
      :class="{ 'is-range': range }"
      role="dialog"
      :aria-label="range ? '选择日期范围' : '选择日期'"
      tabindex="-1"
    >
      <div class="vis-date-picker__panel-content" :class="{ 'is-range': range }">
        <template v-for="({ month, cells }, index) in calendars" :key="index">
          <div v-if="index > 0" class="vis-date-picker__range-divider" aria-hidden="true" />

          <div class="vis-date-picker__calendar">
            <div class="vis-date-picker__header">
              <VisButton class="vis-date-picker__nav-button" variant="text" size="md" icon-only icon-name="chevron-left-double" label="上一年" @click="shiftByYear(-1)" />
              <VisButton class="vis-date-picker__nav-button" variant="text" size="md" icon-only icon-name="chevron-left" label="上个月" @click="shiftByMonth(-1)" />
              <div :id="panelId + '-month-' + index" class="vis-date-picker__header-title" aria-live="polite">
                <span>{{ yearLabel(month) }}</span>
                <span>{{ monthLabel(month) }}</span>
              </div>
              <VisButton class="vis-date-picker__nav-button" variant="text" size="md" icon-only icon-name="chevron-right" label="下个月" @click="shiftByMonth(1)" />
              <VisButton class="vis-date-picker__nav-button" variant="text" size="md" icon-only icon-name="chevron-right-double" label="下一年" @click="shiftByYear(1)" />
            </div>

            <div role="grid" :aria-labelledby="panelId + '-month-' + index" :aria-multiselectable="range || undefined">
              <div class="vis-date-picker__week-row" role="row">
                <span
                  v-for="weekday in weekdayLabels"
                  :key="weekday"
                  class="vis-date-picker__week-cell"
                  role="columnheader"
                  :aria-label="'星期' + weekday"
                >{{ weekday }}</span>
              </div>

              <div v-for="week in 6" :key="week" class="vis-date-picker__day-grid" role="row">
                <div v-for="cell in cells.slice((week - 1) * 7, week * 7)" :key="cell.key" role="gridcell" :aria-selected="cell.selectType !== 'none'">
                  <button
                    type="button"
                    class="vis-date-picker__day-cell"
                    :class="cellClasses(cell)"
                    :data-today="cell.isToday ? '' : undefined"
                    :data-selected="cell.selectType !== 'none' ? '' : undefined"
                    :data-edge="cell.selectType === 'start' || cell.selectType === 'end' ? cell.selectType : undefined"
                    :data-in-range="cell.selectType === 'midst' ? '' : undefined"
                    :data-outside="!cell.inCurrentMonth ? '' : undefined"
                    :data-disabled="cell.isDisabled ? '' : undefined"
                    :aria-disabled="cell.isDisabled || undefined"
                    :aria-current="cell.isToday ? 'date' : undefined"
                    :aria-label="dateLabel(cell.date)"
                    :tabindex="cell === activeDay ? 0 : -1"
                    @click="selectDay(cell)"
                    @focus="onDayFocus(cell)"
                    @keydown="onDayKeydown($event, cell)"
                    @mouseenter="onDayHover(cell)"
                  >
                    <span class="vis-date-picker__day-band">
                      <span class="vis-date-picker__day-bubble">{{ cell.day }}</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <div v-if="showFooterShortcuts" class="vis-date-picker__footer" :class="{ 'is-range': range }">
        <template v-if="range">
          <VisButton
            v-for="shortcut in shortcuts"
            :key="shortcut.label"
            class="vis-date-picker__shortcut-chip"
            variant="text"
            size="sm"
            @click="onRangeShortcut(shortcut.days)"
          >
            {{ shortcut.label }}
          </VisButton>
          <span class="vis-date-picker__footer-spacer" />
          <VisButton class="vis-date-picker__shortcut-link" variant="text" size="sm">更多</VisButton>
        </template>

        <template v-else>
          <VisButton class="vis-date-picker__today-button" variant="link-color" size="md" @click="onTodayShortcut">今天</VisButton>
        </template>
      </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.vis-date-picker {
  position: relative;
  inline-size: fit-content;
  max-inline-size: 100%;
  font-family: var(--font-family-sans);
  font-variant-numeric: tabular-nums;
}

.vis-date-picker__field {
  position: relative;
  max-inline-size: 100%;
  display: inline-flex;
}

.vis-date-picker__control {
  box-sizing: border-box;
  inline-size: 240px;
  max-inline-size: 100%;
  block-size: var(--space-32);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-default);
  background: var(--color-bg-surface);
  padding: 0 var(--space-12);
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
  font: inherit;
  text-align: start;
  cursor: pointer;
  transition:
    border-color var(--duration-fast) var(--ease-standard),
    background-color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

.vis-date-picker__control.has-clear {
  padding-inline-end: calc(var(--space-12) + var(--space-16) + var(--space-8));
}

.vis-date-picker__display {
  min-inline-size: 0;
  display: inline-flex;
  align-items: center;
  flex: 1 1 auto;
  gap: var(--space-8);
}

.vis-date-picker__control.is-range {
  inline-size: 320px;
}

.vis-date-picker__control.is-disabled {
  background: var(--color-bg-secondary);
  border-color: var(--color-border-default);
  cursor: not-allowed;
}

.vis-date-picker__control.is-readonly {
  background: var(--color-bg-secondary);
  cursor: default;
}

@media (hover: hover) and (pointer: fine) {
  .vis-date-picker__control:hover:not(.is-disabled, .is-readonly, .is-state-focus, .is-state-danger) {
    background: var(--color-bg-surface);
    border-color: var(--color-border-strong);
  }
}

.vis-date-picker__control.is-state-hover:not(.is-disabled, .is-readonly, .is-state-focus, .is-state-danger) {
  background: var(--color-bg-surface);
  border-color: var(--color-border-strong);
}

.vis-date-picker__control.is-state-focus:not(.is-disabled) {
  background: var(--color-bg-surface);
  border-color: var(--color-border-brand);
  box-shadow: var(--focus-field-ring-brand);
}

.vis-date-picker__control:is(.is-state-danger, [aria-invalid="true"]):not(.is-disabled) {
  background: var(--color-bg-surface);
  border-color: var(--color-border-danger);
}

.vis-date-picker__control:is(.is-state-danger, [aria-invalid="true"]):focus-visible:not(.is-disabled) {
  box-shadow: var(--focus-field-ring-danger);
}

.vis-date-picker__prefix {
  inline-size: var(--space-16);
  block-size: var(--space-16);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: var(--color-fg-tertiary);
}

.vis-date-picker__text {
  min-inline-size: 0;
  flex: 1 0 0;
  color: var(--color-text-tertiary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vis-date-picker__control.is-selected .vis-date-picker__text {
  color: var(--color-text-primary);
}

.vis-date-picker__control.is-selected .vis-date-picker__text--end.is-placeholder {
  color: var(--color-text-tertiary);
}

.vis-date-picker__control.is-disabled .vis-date-picker__text,
.vis-date-picker__control.is-disabled .vis-date-picker__separator,
.vis-date-picker__control.is-disabled .vis-date-picker__prefix {
  color: var(--color-text-disabled);
}

.vis-date-picker__separator {
  inline-size: 22px;
  flex: 0 0 auto;
  color: var(--color-text-secondary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 400;
  text-align: center;
}

.vis-date-picker__clear {
  position: absolute;
  inset-inline-end: var(--space-12);
  inset-block-start: 50%;
  z-index: 1;
  inline-size: var(--space-16);
  block-size: var(--space-16);
  border: 0;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transform: translateY(-50%);
  color: var(--color-fg-tertiary);
  background: transparent;
  cursor: pointer;
}

@media (hover: hover) and (pointer: fine) {
  .vis-date-picker__clear:hover {
    color: var(--color-fg-secondary);
  }
}

.vis-date-picker__control:focus-visible {
  outline: 0;
  border-color: var(--color-border-brand);
  box-shadow: var(--focus-field-ring-brand);
}

.vis-date-picker__clear:focus-visible,
.vis-date-picker__day-cell:focus-visible {
  outline: var(--focus-outline-width) solid var(--focus-outline);
  outline-offset: -2px;
}

.vis-date-picker__panel {
  position: absolute;
  inset-inline-start: 0;
  inset-block-start: calc(100% + var(--space-4));
  z-index: 40;
  background: var(--color-bg-surface);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-default-md);
  display: inline-flex;
  flex-direction: column;
  align-items: stretch;
  overflow: hidden;
}

.vis-date-picker__panel:not(.is-range) {
  inline-size: 312px;
}

.vis-date-picker__panel.is-range {
  inline-size: 625px;
}

.vis-date-picker__panel-content {
  display: inline-flex;
  align-items: flex-start;
  block-size: 352px;
  padding: var(--space-16);
}

.vis-date-picker__panel-content.is-range {
  gap: var(--space-16);
}

.vis-date-picker__range-divider {
  inline-size: 1px;
  block-size: calc(var(--space-40) * 8);
  background: var(--color-border-default);
}

.vis-date-picker__calendar {
  inline-size: 280px;
  display: inline-flex;
  flex-direction: column;
  align-items: stretch;
}

.vis-date-picker__header {
  block-size: var(--space-40);
  display: inline-flex;
  align-items: center;
}

.vis-date-picker__nav-button {
  inline-size: var(--space-32);
  block-size: var(--space-32);
  border-radius: var(--radius-sm);
}

.vis-date-picker__header-title {
  flex: 1 0 0;
  min-inline-size: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding-inline: var(--space-16);
  gap: calc(var(--space-4) + 2px);
}

.vis-date-picker__header-title > span {
  flex: 0 0 auto;
  padding-inline: var(--space-8);
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
}

.vis-date-picker__week-row {
  display: grid;
  grid-template-columns: repeat(7, var(--space-40));
}

.vis-date-picker__week-cell {
  inline-size: var(--space-40);
  block-size: var(--space-40);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 500;
}

.vis-date-picker__day-grid {
  display: grid;
  grid-template-columns: repeat(7, var(--space-40));
}

.vis-date-picker__day-cell {
  inline-size: var(--space-40);
  block-size: var(--space-40);
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.vis-date-picker__day-band {
  inline-size: var(--space-32);
  block-size: var(--space-32);
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}

.vis-date-picker__day-bubble {
  inline-size: var(--space-32);
  block-size: var(--space-32);
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-primary);
  font-size: var(--font-text-md-size);
  line-height: var(--font-text-md-line-height);
  font-weight: 400;
}

.vis-date-picker__day-cell.is-not-current .vis-date-picker__day-bubble {
  color: var(--color-text-tertiary);
}

.vis-date-picker__day-cell.is-today .vis-date-picker__day-bubble {
  color: var(--color-text-brand-primary);
  font-weight: 500;
}

.vis-date-picker__day-cell.is-today:not(.is-not-current):not(.is-disabled):not(.is-select-default):not(.is-select-start):not(.is-select-end):not(.is-select-midst) .vis-date-picker__day-band {
  background: var(--color-fg-brand-subtle);
  border-radius: var(--radius-full);
}

.vis-date-picker__day-cell.is-select-default .vis-date-picker__day-bubble,
.vis-date-picker__day-cell.is-select-start .vis-date-picker__day-bubble,
.vis-date-picker__day-cell.is-select-end .vis-date-picker__day-bubble {
  background: var(--color-fg-brand-primary);
  color: var(--color-text-white);
  font-weight: 400;
}

.vis-date-picker__day-cell.is-select-default.is-today .vis-date-picker__day-bubble,
.vis-date-picker__day-cell.is-select-start.is-today .vis-date-picker__day-bubble,
.vis-date-picker__day-cell.is-select-end.is-today .vis-date-picker__day-bubble {
  font-weight: 500;
}

.vis-date-picker__day-cell.is-select-midst .vis-date-picker__day-band {
  inline-size: var(--space-40);
  border-radius: 0;
  background: var(--color-bg-secondary);
}

.vis-date-picker__day-cell.is-select-start {
  justify-content: flex-end;
}

.vis-date-picker__day-cell.is-select-start .vis-date-picker__day-band {
  inline-size: 36px;
  justify-content: flex-start;
  background: var(--color-bg-secondary);
  border-radius: 0;
}

.vis-date-picker__day-cell.is-select-end {
  justify-content: flex-start;
}

.vis-date-picker__day-cell.is-select-end .vis-date-picker__day-band {
  inline-size: 36px;
  justify-content: flex-end;
  background: var(--color-bg-secondary);
  border-radius: 0;
}

.vis-date-picker__day-cell.is-disabled {
  cursor: not-allowed;
}

.vis-date-picker__day-cell.is-disabled .vis-date-picker__day-band {
  background: var(--color-bg-secondary);
}

.vis-date-picker__day-cell.is-disabled .vis-date-picker__day-bubble {
  color: var(--color-text-disabled);
}

.vis-date-picker__day-cell.is-disabled.is-select-start .vis-date-picker__day-bubble,
.vis-date-picker__day-cell.is-disabled.is-select-end .vis-date-picker__day-bubble,
.vis-date-picker__day-cell.is-disabled.is-select-default .vis-date-picker__day-bubble {
  background: var(--color-bg-secondary);
}

@media (hover: hover) and (pointer: fine) {
  .vis-date-picker__day-cell.is-interactive:not(.is-disabled):not(.is-select-default):not(.is-select-start):not(.is-select-end):not(.is-select-midst):hover .vis-date-picker__day-bubble {
    background: var(--color-fg-brand-primary);
    color: var(--color-text-white);
  }
}

.vis-date-picker__footer {
  block-size: 44px;
  border-top: 1px solid var(--color-border-default);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-12) var(--space-16);
}

.vis-date-picker__footer.is-range {
  block-size: 48px;
  justify-content: flex-start;
  gap: var(--space-8);
}

.vis-date-picker__today-button {
  --vis-button-fg: var(--color-text-brand-primary);
  --vis-button-link-base: var(--color-text-brand-primary);

  flex: 1 0 0;
}

.vis-date-picker__shortcut-chip,
.vis-date-picker__shortcut-link {
  --vis-button-height: var(--space-24);
  --vis-button-font-size: var(--font-text-sm-size);
  --vis-button-line-height: var(--font-text-sm-line-height);
  --vis-button-padding-inline: var(--space-8);
  --vis-button-font-weight: 400;
  --vis-button-fg: var(--color-text-secondary);
}

.vis-date-picker__footer-spacer {
  flex: 1 0 0;
  min-inline-size: 0;
}

.vis-date-picker-fade-enter-active {
  transform-origin: top left;
  transition:
    opacity var(--duration-fast) var(--ease-enter),
    transform var(--duration-fast) var(--ease-enter);
}

.vis-date-picker-fade-leave-active {
  transform-origin: top left;
  transition:
    opacity var(--duration-fast) var(--ease-exit),
    transform var(--duration-fast) var(--ease-exit);
}

.vis-date-picker-fade-enter-from,
.vis-date-picker-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .vis-date-picker__control,
  .vis-date-picker-fade-enter-active,
  .vis-date-picker-fade-leave-active {
    transition: none;
  }
}
</style>
