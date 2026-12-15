<template>
  <div :class="bem()" :style="customStyle">
    <PickerSheet :visible="visible" :disabled="options.disabled" :valid="valid" :title="options.title || '选择日期'"
      :placeholder="options.placeholder || '请选择日期'" :text="text" @open="open" @cancel="cancel" @confirm="confirm">
      <template v-if="$slots.trigger" #trigger="slot"><slot name="trigger" v-bind="slot" /></template>
      <EliCalendar ref="calendar" v-bind="calendarOptions" v-model="draft" :mode="range ? 'range' : 'single'"
        @status="ready = $event" @change="onChoose" @error="onError" @month-change="$emit('month-change', $event)">
        <template v-if="$slots.day" #day="day"><slot name="day" v-bind="day" /></template>
      </EliCalendar>
      <label v-if="timed" :class="bem('time')">时间
        <input v-model="time" type="time" step="60" :min="minTime" :max="maxTime" />
      </label>
      <div v-if="range" :class="bem('range')" aria-live="polite">{{ draft[0] || '开始日期' }} 至 {{ draft[1] || '结束日期' }}</div>
    </PickerSheet>
  </div>
</template>

<script>
import { oneOf } from '../../utils/validator.js'
import { computed, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useOptions } from '../shared/data.js'
import { pickerEvents, pickerProps, usePicker } from '../shared/picker.js'
import PickerSheet from '../shared/PickerSheet.vue'
import EliCalendar from '../eli-calendar/eli-calendar.vue'
import { calendarProps, clampTime, isDay, pad, validTime } from '../eli-calendar/date.js'

const { name, bem } = createNamespace('date-picker')
export default {
  name, components: { EliCalendar, PickerSheet },
  props: {
    ...pickerProps, ...calendarProps, modelValue: [String, Array],
    mode: { type: String, validator: oneOf(['date', 'datetime', 'range']) },
  },
  emits: [...pickerEvents, 'month-change'],
  setup(props, { emit, expose }) {
    const options = useOptions('datePicker', props)
    const { visible, open, cancel, commit } = usePicker(options, emit)
    const timed = computed(() => options.value.mode === 'datetime')
    const range = computed(() => options.value.mode === 'range')
    const calendarOptions = computed(() => Object.fromEntries(Object.keys(calendarProps)
      .filter(key => key !== 'customStyle').map(key => [key, options.value[key]])))
    const calendar = ref(null)
    /** @type {import('vue').Ref<string | string[]>} */
    const draft = ref('')
    const ready = ref(false)
    const time = ref('')
    const detail = ref(null)
    const rangeDays = computed(() => {
      const value = props.modelValue
      return Array.isArray(value) && value.length === 2 && value.every(isDay) ? value : []
    })
    const text = computed(() => {
      const value = props.modelValue
      if (range.value) return rangeDays.value.join(' 至 ')
      if (typeof value !== 'string') return ''
      return (timed.value ? isDay(value.slice(0, 10)) && value[10] === ' ' && validTime(value.slice(11)) : isDay(value)) ? value : ''
    })
    watch([visible, text, range, timed], () => {
      const now = new Date()
      draft.value = range.value ? [...rangeDays.value] : text.value.slice(0, 10)
      time.value = text.value.slice(11) || `${pad(now.getHours())}:${pad(now.getMinutes())}`
      if (!visible.value) ready.value = false
      detail.value = null
    }, { immediate: true })
    const timeBound = key => computed(() => options.value[key]?.slice(0, 10) === draft.value ? options.value[key]?.slice(11) : undefined)
    const minTime = timeBound('minDate'), maxTime = timeBound('maxDate')
    const valid = computed(() => ready.value && (!timed.value || (validTime(time.value)
      && clampTime(draft.value, time.value, options.value) === time.value))
      && (!range.value || draft.value[0] <= draft.value[1]))
    function onChoose(value, data) {
      detail.value = data
      if (timed.value) time.value = clampTime(value, time.value, options.value)
    }
    function confirm() {
      if (valid.value) commit(timed.value ? `${draft.value} ${time.value}` : draft.value, detail.value)
    }
    function onError(...args) { emit('error', ...args) }
    expose({ open, cancel, reload: () => calendar.value?.reload() })
    return { bem, options, calendarOptions, calendar, range, timed, text, visible, open, cancel, ready,
      draft, time, minTime, maxTime, valid, onChoose, onError, confirm }
  },
}
</script>

<style scoped>
.eli-date-picker { min-width: 0; }
.eli-date-picker__time, .eli-date-picker__range { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .75rem 1rem; border-top: 1px solid var(--eli-color-divider); }
.eli-date-picker__range { justify-content: center; }
.eli-date-picker__time input { font: inherit; font-variant-numeric: tabular-nums; border: 1px solid var(--eli-color-border); background: var(--eli-color-bg-page); color: inherit; border-radius: var(--eli-radius-md); min-height: 2.5rem; padding: 0 .75rem; }
</style>
