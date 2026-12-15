<template>
  <div :class="bem()" :style="customStyle" :aria-busy="loading">
    <div :class="bem('heading')">
      <button type="button" aria-label="上个月" :disabled="!canMove(-1)" @click="move(-1)">‹</button>
      <strong aria-live="polite">{{ month.slice(0, 4) }} 年 {{ Number(month.slice(5)) }} 月</strong>
      <button type="button" aria-label="下个月" :disabled="!canMove(1)" @click="move(1)">›</button>
    </div>
    <div :class="bem('grid')">
      <span v-for="day in '一二三四五六日'" :key="day" :class="bem('weekday')">{{ day }}</span>
      <span v-for="i in offset" :key="'blank' + i" />
      <button v-for="day in days" :key="day.date" :class="[bem('day'), { 'is-between': day.between }]"
        type="button" :disabled="day.disabled" :aria-pressed="day.selected" :aria-current="day.date === now ? 'date' : undefined"
        :aria-label="[day.date, day.label].filter(Boolean).join(' ')" @click="choose(day)">
        <slot name="day" v-bind="day"><span>{{ day.number }}</span><small v-if="day.label">{{ day.label }}</small></slot>
      </button>
    </div>
    <div v-if="loading" role="status" :class="bem('notice')">加载中…</div>
    <div v-else-if="error" role="alert" :class="bem('notice')">加载失败 <button type="button" @click="reload">重试</button></div>
  </div>
</template>

<script>
import { oneOf } from '../../utils/validator.js'
import { computed, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useListSource, useOptions } from '../shared/data.js'
import { calendarProps, dayDisabled, daysInMonth, isDay, moveMonth, pad, today } from './date.js'

const { name, bem } = createNamespace('calendar')
export default {
  name,
  props: {
    ...calendarProps, modelValue: [String, Array],
    mode: { type: String, validator: oneOf(['single', 'range']) },
  },
  emits: ['update:modelValue', 'change', 'month-change', 'error', 'status'],
  setup(props, { emit, expose }) {
    const options = useOptions('calendar', props)
    const now = today()
    const range = computed(() => options.value.mode === 'range')
    const selected = computed(() => (range.value
      ? Array.isArray(props.modelValue) ? props.modelValue.slice(0, 2) : []
      : [props.modelValue]).filter(isDay))
    const month = ref(now.slice(0, 7))
    watch([() => selected.value.join(','), () => options.value.minDate, () => options.value.maxDate], () => {
      let date = selected.value.at(-1) || now
      const { minDate, maxDate } = options.value
      if (minDate && date < minDate.slice(0, 10)) date = minDate.slice(0, 10)
      if (maxDate && date > maxDate.slice(0, 10)) date = maxDate.slice(0, 10)
      if (isDay(date)) month.value = date.slice(0, 7)
    }, { immediate: true })
    const query = computed(() => ({ month: month.value }))
    const { rows, loading, error, reload } = useListSource(options, query, () => [], emit)
    const meta = computed(() => {
      const { date = 'date', label = 'label', disabled = 'disabled' } = options.value.fields || {}
      return new Map(rows.value.filter(Boolean).map(raw => [raw[date], {
        raw, label: raw[label], disabled: raw[disabled],
      }]))
    })
    const offset = computed(() => (new Date(`${month.value}-01T00:00:00Z`).getUTCDay() + 6) % 7)
    const days = computed(() => Array.from({ length: daysInMonth(month.value) }, (_, i) => {
      const date = `${month.value}-${pad(i + 1)}`
      const item = meta.value.get(date)
      return {
        date, number: i + 1, label: item?.label, raw: item?.raw,
        selected: selected.value.includes(date),
        between: range.value && date > selected.value[0] && date < selected.value[1],
        disabled: loading.value || !!error.value || dayDisabled(date, options.value, item),
      }
    }))
    function canMove(delta) {
      const next = moveMonth(month.value, delta)
      const { minDate, maxDate, disabled } = options.value
      return !disabled && isDay(next + '-01') && (!minDate || next >= minDate.slice(0, 7)) && (!maxDate || next <= maxDate.slice(0, 7))
    }
    function move(delta) {
      if (!canMove(delta)) return
      month.value = moveMonth(month.value, delta)
      emit('month-change', month.value)
    }
    function choose(day) {
      if (day.disabled) return
      const start = selected.value.length === 1 && selected.value[0]
      const value = range.value ? (start ? [start, day.date].sort() : [day.date]) : day.date
      emit('update:modelValue', value)
      emit('change', value, { date: day.date, raw: day.raw, complete: !range.value || value.length === 2 })
    }
    // DatePicker must not commit a stale date before the month has finished loading.
    const ready = computed(() => !loading.value && !error.value && selected.value.length === (range.value ? 2 : 1)
      && selected.value.every(date => !dayDisabled(date, options.value, meta.value.get(date))))
    watch(ready, value => emit('status', value), { immediate: true })
    expose({ reload })
    return { bem, now, month, days, offset, loading, error, reload, canMove, move, choose }
  },
}
</script>

<style scoped>
.eli-calendar { background: var(--eli-color-bg-card); color: var(--eli-color-text-primary); padding: .5rem; border-radius: var(--eli-radius-lg); font-size: var(--eli-font-size-md); }
.eli-calendar__heading { display: flex; align-items: center; justify-content: space-between; font-size: var(--eli-font-size-lg); }
.eli-calendar button { font: inherit; cursor: pointer; color: inherit; background: none; border: 0; padding: 0; }
.eli-calendar__heading button { width: 2.75rem; height: 2.75rem; font-size: 1.5rem; }
.eli-calendar__grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: .25rem; text-align: center; }
.eli-calendar__weekday { padding: .5rem 0; font-size: var(--eli-font-size-sm); color: var(--eli-color-text-regular); }
.eli-calendar__day { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: var(--eli-calendar-day-height, 2.75rem); line-height: 1.3; }
.eli-calendar__day small { max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: .6875rem; }
.eli-calendar__day[aria-current] { color: var(--eli-picker-accent, var(--eli-color-primary)); text-decoration: underline; text-underline-offset: .1875rem; }
.eli-calendar__day.is-between { background: var(--eli-picker-highlight, var(--eli-color-bg-page)); }
.eli-calendar__day[aria-pressed="true"] { background: var(--eli-picker-accent, var(--eli-color-primary)); color: var(--eli-picker-contrast, white); border-radius: var(--eli-radius-md); }
.eli-calendar button:disabled { opacity: .4; cursor: not-allowed; }
.eli-calendar button:focus-visible { outline: .125rem solid currentColor; outline-offset: -.1875rem; }
.eli-calendar__notice { text-align: center; padding: .5rem; }
.eli-calendar__notice button { color: var(--eli-picker-accent, var(--eli-color-primary)); padding: .375rem; }
</style>
