<template>
  <div :class="bem()" :style="customStyle" @keydown.esc="escape">
    <button ref="trigger" type="button" :class="bem('trigger')" :disabled="isDisabled"
      :aria-expanded="isOpen" :aria-controls="isOpen ? panelId : undefined" @click="toggle" @keydown.down.prevent="open">
      <slot name="title" :value="modelValue" :open="isOpen"><span>{{ displayTitle }}</span></slot>
      <svg :class="bem('arrow')" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
    </button>
    <div v-if="isOpen" ref="panel" :id="panelId" :class="bem('panel')" role="group" :aria-label="title || '筛选选项'">
      <div :class="bem('options')" @keydown="navigate">
        <slot :draft="draft" :setValue="setValue" :confirm="confirm" :reset="reset" :close="close">
          <button v-for="option in normalized" :key="option.value" type="button" :class="bem('option')"
            :aria-pressed="isSelected(option.value)" :disabled="option.disabled" @click="choose(option)">
            <span>{{ option.label }}</span><span v-if="isSelected(option.value)" aria-hidden="true">✓</span>
          </button>
          <div v-if="!normalized.length" :class="bem('empty')" role="status">暂无选项</div>
        </slot>
      </div>
      <div v-if="multiple || $slots.default" :class="bem('actions')">
        <button type="button" @click="reset">重置</button>
        <button type="button" @click="confirm">确定</button>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { DROPDOWN_MENU_KEY } from '../shared/dropdown-menu.js'

let sequence = 0
const { name, bem } = createNamespace('dropdown-item')
const copy = value => Array.isArray(value) ? [...value] : value
function normalize(raw) {
  const value = typeof raw === 'object' ? raw?.value : raw
  if (typeof value !== 'string' && !Number.isFinite(value)) return null
  return { value, label: String(raw?.label ?? value), disabled: !!raw?.disabled }
}
export default {
  name,
  props: {
    name: [String, Number], title: String, modelValue: [String, Number, Array], resetValue: [String, Number, Array],
    options: { type: Array, default: () => [] }, multiple: Boolean,
    disabled: { type: Boolean, default: undefined }, customStyle: [String, Object],
  },
  emits: ['update:modelValue', 'change', 'reset'],
  setup(props, { emit, expose, slots }) {
    const menu = inject(DROPDOWN_MENU_KEY, null)
    const { componentConfig } = useConfig('dropdownItem')
    const trigger = ref(null), panel = ref(null), panelId = ref(), draft = ref()
    const item = { get name() { return props.name ?? props.title }, focus: () => trigger.value?.focus?.({ preventScroll: true }) }
    const isDisabled = computed(() => !menu || menu.disabled.value || (props.disabled ?? componentConfig.value.disabled))
    const isOpen = computed(() => menu?.active.value === item)
    const normalized = computed(() => props.options.map(normalize).filter(Boolean))
    const displayTitle = computed(() => {
      if (props.multiple) {
        const count = Array.isArray(props.modelValue) ? props.modelValue.length : 0
        return (props.title || '请选择') + (count ? ` (${count})` : '')
      }
      return normalized.value.find(option => option.value === props.modelValue)?.label ?? props.title ?? '请选择'
    })
    function setValue(value) {
      draft.value = props.multiple && !Array.isArray(value) ? [] : copy(value)
    }
    function open() {
      if (isDisabled.value || isOpen.value) return
      setValue(props.modelValue)
      menu.open(item)
      nextTick(() => {
        const target = panel.value?.querySelector?.('[aria-pressed="true"]:enabled')
          ?? panel.value?.querySelector?.('button:enabled, input:enabled, select:enabled, textarea:enabled, a[href]')
        target?.focus?.({ preventScroll: true })
      })
    }
    function dismiss(reason) { if (isOpen.value) menu.close(reason) }
    const close = () => dismiss('programmatic')
    const toggle = () => isOpen.value ? dismiss('trigger') : open()
    onMounted(() => { panelId.value = `eli-dropdown-panel-${++sequence}` })
    onBeforeUnmount(() => dismiss('unmount'))
    watch(isDisabled, value => { if (value) dismiss('disabled') })
    watch([() => props.modelValue, () => props.multiple], () => {
      if (isOpen.value) setValue(props.modelValue)
    }, { deep: true })
    function isSelected(value) {
      return props.multiple ? draft.value?.includes(value) : draft.value === value
    }
    function confirm() {
      if (!isOpen.value || isDisabled.value) return
      const value = copy(draft.value)
      emit('update:modelValue', value)
      emit('change', value)
      dismiss('select')
    }
    function reset() {
      if (!isOpen.value || isDisabled.value) return
      setValue(props.resetValue)
      emit('reset', copy(draft.value))
    }
    function choose(option) {
      if (!isOpen.value || option.disabled || isDisabled.value) return
      if (!props.multiple) {
        setValue(option.value)
        if (!slots.default) confirm()
        return
      }
      const next = [...draft.value]
      const index = next.indexOf(option.value)
      if (index < 0) next.push(option.value)
      else next.splice(index, 1)
      setValue(next)
    }
    function escape(event) {
      if (!isOpen.value) return
      event.stopPropagation()
      event.preventDefault()
      dismiss('escape')
    }
    function navigate(event) {
      if (slots.default || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
      const buttons = [...panel.value.querySelectorAll('button[aria-pressed]:enabled')]
      if (!buttons.length) return
      const current = buttons.indexOf(event.target)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
        : (current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
      event.preventDefault()
      buttons[next].focus()
    }
    expose({ open, close })
    return { bem, trigger, panel, panelId, isDisabled, isOpen, normalized, draft, displayTitle, isSelected,
      setValue, confirm, reset, close, open, toggle, escape, choose, navigate }
  },
}
</script>

<style scoped>
.eli-dropdown-item { flex: 1 1 0; min-width: 0; }
.eli-dropdown-item__trigger {
  display: flex; align-items: center; justify-content: center; gap: .25rem; box-sizing: border-box;
  width: 100%; min-height: var(--eli-dropdown-height); padding: .5rem .25rem; border: 0; background: var(--eli-color-bg-card);
  color: var(--eli-color-text-regular); font: inherit; font-size: var(--eli-font-size-md); cursor: pointer;
}
.eli-dropdown-item__trigger span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.eli-dropdown-item__trigger:disabled { opacity: .5; cursor: not-allowed; }
.eli-dropdown-item__arrow { width: .875rem; flex: none; }
.eli-dropdown-item__trigger[aria-expanded='true'] { color: var(--eli-dropdown-active-color); }
.eli-dropdown-item__trigger[aria-expanded='true'] .eli-dropdown-item__arrow { transform: rotate(180deg); }
.eli-dropdown-item__panel {
  position: absolute; inset: 100% 0 auto; z-index: var(--eli-z-index-popup);
  border-radius: 0 0 var(--eli-radius-lg) var(--eli-radius-lg); background: var(--eli-color-bg-card); color: var(--eli-color-text-primary);
  font-size: var(--eli-font-size-md); box-shadow: 0 .5rem 1.5rem rgb(0 0 0 / .16); overflow-wrap: anywhere;
}
.eli-dropdown-item__options { max-height: var(--eli-dropdown-panel-max-height); overflow-y: auto; overscroll-behavior: contain; padding: .375rem 0; }
.eli-dropdown-item__empty { text-align: center; padding: 1rem; color: var(--eli-color-text-regular); }
.eli-dropdown-item__option { display: flex; justify-content: space-between; align-items: center; gap: .5rem; box-sizing: border-box; width: 100%; min-height: 2.75rem; padding: .5rem .875rem; border: 0; background: transparent; color: inherit; text-align: start; font: inherit; cursor: pointer; }
.eli-dropdown-item__option[aria-pressed='true'] { color: var(--eli-dropdown-active-color); font-weight: 600; }
.eli-dropdown-item__option:disabled { opacity: .45; cursor: not-allowed; }
.eli-dropdown-item__actions { display: flex; gap: .5rem; padding: .625rem; border-top: 1px solid var(--eli-color-divider); }
.eli-dropdown-item__actions button { flex: 1; min-width: 0; min-height: 2.5rem; border: 1px solid var(--eli-color-border); border-radius: var(--eli-radius-md); background: var(--eli-color-bg); color: inherit; font: inherit; cursor: pointer; }
.eli-dropdown-item__actions button:last-child { border-color: var(--eli-dropdown-active-color); background: var(--eli-dropdown-active-color); color: white; }
.eli-dropdown-item :focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: -.125rem; }
</style>
