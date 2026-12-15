<template>
  <div :class="[bem(), $attrs.class, { 'is-disabled': disabled }]" :style="[customStyle, $attrs.style]">
    <span v-if="$slots.prefix" :class="bem('prefix')"><slot name="prefix" /></span>
    <input ref="field" v-bind="{ ...fieldAttrs($attrs), type }" v-model="text" :class="bem('field')"
      :inputmode="inputmode" :placeholder="placeholder" :maxlength="maxlength"
      :disabled="disabled" :readonly="readonly" @change="change"
      @focus="$emit('focus', $event)" @blur="$emit('blur', $event)" />
    <button v-if="canClear" type="button" :class="bem('clear')" aria-label="清空输入"
      @mousedown.prevent @click="clear">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <path d="m7 7 6 6m0-6-6 6" stroke="var(--eli-color-bg-card)" stroke-width="1.6" stroke-linecap="round" />
      </svg>
    </button>
    <span v-if="$slots.suffix" :class="bem('suffix')"><slot name="suffix" /></span>
  </div>
</template>

<script>
import { computed } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { makeEnumProp } from '../../utils/validator.js'
import { textEvents, textProps, useTextField } from '../shared/text.js'

const { name, bem } = createNamespace('input')
export default {
  name, inheritAttrs: false,
  props: {
    ...textProps,
    type: makeEnumProp(['text', 'password', 'tel', 'email', 'url', 'search'], 'text'),
    inputmode: String,
    clearable: { type: Boolean, default: undefined },
  },
  emits: [...textEvents, 'clear'],
  setup(props, context) {
    const control = useTextField('input', props, context)
    const canClear = computed(() => (props.clearable ?? control.componentConfig.value.clearable)
      && !control.disabled.value && !control.readonly.value && !!control.text.value)
    function clear() {
      if (!canClear.value) return
      control.text.value = ''
      context.emit('clear')
      control.focus()
    }
    return { bem, ...control, canClear, clear }
  },
}
</script>

<style scoped>
.eli-input { min-height: var(--eli-input-height); }
.eli-input__field { flex: 1; min-height: calc(var(--eli-input-height) - .25rem); }
.eli-input__field::-webkit-search-cancel-button { display: none; }
.eli-input__prefix, .eli-input__suffix {
  display: inline-flex; align-items: center; flex: none;
  color: var(--eli-color-text-regular); font-size: var(--eli-font-size-md);
}
.eli-input__clear {
  display: grid; place-items: center; flex: none; width: 2rem; height: 2rem;
  margin-inline: -.375rem; border: 0; border-radius: 50%; padding: 0;
  color: var(--eli-color-text-secondary); background: transparent; cursor: pointer;
}
.eli-input__clear svg { width: 1.125rem; height: 1.125rem; }
.eli-input__clear:focus-visible { outline: .125rem solid var(--eli-color-primary); }
</style>
