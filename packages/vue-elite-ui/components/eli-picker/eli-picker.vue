<template>
  <div :class="bem()" :style="options.customStyle">
    <PickerSheet :visible="visible" :text="text" :disabled="options.disabled" :title="options.title || '请选择'"
      :placeholder="options.placeholder ?? '请选择'" :valid="valid" @open="open" @cancel="cancel" @confirm="confirm">
      <template v-if="$slots.trigger" #trigger="slot"><slot name="trigger" v-bind="slot" /></template>
      <div v-if="loading" :class="bem('status')" role="status">正在加载选项…</div>
      <div v-else-if="error" :class="bem('status')" role="alert">选项加载失败 <button type="button" @click="retry">重试</button></div>
      <div v-else-if="!items.length" :class="bem('status')" role="status"><slot name="empty">暂无选项</slot></div>
      <div v-else ref="list" :class="bem('list')">
        <button v-for="item in items" :key="item.value" type="button" :class="bem('option')" :disabled="item.disabled"
          :aria-pressed="draft === item.value" @click="draft = item.value">
          <slot name="option" :item="item.raw" :label="item.label" :selected="draft === item.value">{{ item.label }}</slot>
          <svg v-if="draft === item.value" aria-hidden="true" width="1.25rem" height="1.25rem" viewBox="0 0 20 20" fill="none">
            <path d="m4 10 4 4 8-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </PickerSheet>
  </div>
</template>

<script>
import { computed, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { dataProps, useListSource, useOptions } from '../shared/data.js'
import { pickerEvents, pickerProps, usePicker } from '../shared/picker.js'
import PickerSheet from '../shared/PickerSheet.vue'

const { name, bem } = createNamespace('picker')
export default {
  name, components: { PickerSheet },
  props: { ...pickerProps, ...dataProps, modelValue: { type: [String, Number], default: '' } },
  emits: pickerEvents,
  setup(props, { emit, expose }) {
    const options = useOptions('picker', props)
    const { visible, open, cancel, commit } = usePicker(options, emit)
    const { rows, loading, error, reload } = useListSource(options, computed(() => ({})), () => [], emit)
    const items = computed(() => {
      const { label = 'label', value = 'value', disabled = 'disabled' } = options.value.fields || {}
      const result = []
      for (const raw of rows.value) {
        const id = typeof raw === 'object' ? raw?.[value] : raw
        if (id === '' || !(typeof id === 'string' || Number.isFinite(id))) continue
        result.push({ value: id, label: String(raw?.[label] ?? id), disabled: !!raw?.[disabled], raw })
      }
      return result
    })
    const list = ref(null), draft = ref(props.modelValue)
    watch([visible, () => props.modelValue], () => { draft.value = props.modelValue })
    watch([list, items, () => props.modelValue], () => {
      const selected = list.value?.querySelector?.('[aria-pressed="true"]')
      if (selected) list.value.scrollTop = selected.offsetTop - (list.value.clientHeight - selected.clientHeight) / 2
    }, { flush: 'post' })
    const text = computed(() => items.value.find(item => item.value === props.modelValue)?.label || '')
    const current = computed(() => items.value.find(item => item.value === draft.value && !item.disabled))
    const valid = computed(() => !!current.value && !loading.value && !error.value)
    function retry(event) {
      // The retry button disappears during loading. Keep Esc and Tab inside the sheet.
      event.currentTarget?.closest('[role="dialog"]')?.focus({ preventScroll: true })
      reload()
    }
    function confirm() {
      if (!valid.value) return
      const { value, label, raw } = current.value
      commit(value, { value, label, raw })
    }
    expose({ open, cancel, reload })
    return { bem, options, visible, open, cancel, confirm, text, draft, valid, items, list, loading, error, retry }
  },
}
</script>

<style scoped>
.eli-picker { min-width: 0; }
.eli-picker__list { position: relative; max-height: var(--eli-picker-max-height); overflow-y: auto; overscroll-behavior: contain; }
.eli-picker__option, .eli-picker__status button {
  border: 0; background: none; color: inherit; font: inherit; cursor: pointer; padding: .75rem 1rem;
}
.eli-picker__option {
  display: flex; align-items: center; justify-content: space-between; gap: .75rem; width: 100%;
  min-height: 3rem; text-align: start; overflow-wrap: anywhere; border-bottom: 1px solid var(--eli-color-divider);
}
.eli-picker__option svg { flex: none; }
.eli-picker__option[aria-pressed="true"] {
  background: var(--eli-picker-highlight, var(--eli-color-bg-page)); font-weight: 600;
  color: var(--eli-picker-accent, var(--eli-color-primary));
}
.eli-picker__option:disabled { opacity: .45; cursor: not-allowed; }
.eli-picker__status { display: flex; justify-content: center; align-items: center; min-height: 8rem; color: var(--eli-color-text-regular); }
.eli-picker__status button { color: var(--eli-picker-accent, var(--eli-color-primary)); }
button:focus-visible { outline: .125rem solid var(--eli-picker-accent, var(--eli-color-primary)); outline-offset: -.125rem; }
</style>
