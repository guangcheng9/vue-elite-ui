<template>
  <div :class="[bem(), $attrs.class]" :style="[customStyle, $attrs.style]">
    <EliInput ref="field" enterkeyhint="search" v-bind="fieldAttrs($attrs)" type="search"
      :model-value="modelValue" :placeholder="placeholder ?? '搜索'" :maxlength="maxlength"
      :disabled="isDisabled" :readonly="isReadonly" :clearable="clearable ?? componentConfig.clearable"
      @update:model-value="$emit('update:modelValue', $event)" @clear="$emit('clear')"
      @change="onChange" @focus="$emit('focus', $event)" @blur="$emit('blur', $event)"
      @keydown="onKeydown">
      <template #prefix>
        <svg :class="bem('icon')" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" />
        </svg>
      </template>
    </EliInput>
    <div :class="bem('actions')">
      <slot name="action" :search="search" :disabled="isDisabled">
        <button :class="bem('submit')" type="button" :disabled="isDisabled" @click="search">搜索</button>
      </slot>
      <button v-if="showCancel ?? componentConfig.showCancel" :class="bem('cancel')" type="button"
        :disabled="isDisabled" @click="!isDisabled && $emit('cancel')">取消</button>
    </div>
  </div>
</template>

<script>
import { computed, ref } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { fieldAttrs, textProps, textEvents } from '../shared/text.js'
import EliInput from '../eli-input/eli-input.vue'

const { name, bem } = createNamespace('search')
export default {
  name, inheritAttrs: false, components: { EliInput },
  props: {
    ...textProps,
    clearable: { type: Boolean, default: undefined },
    showCancel: { type: Boolean, default: undefined },
  },
  emits: [...textEvents, 'search', 'clear', 'cancel'],
  setup(props, { emit, expose }) {
    const { componentConfig } = useConfig('search')
    const field = ref(null)
    const isDisabled = computed(() => props.disabled ?? componentConfig.value.disabled)
    const isReadonly = computed(() => props.readonly ?? componentConfig.value.readonly)
    function search() {
      if (!isDisabled.value) emit('search', props.modelValue)
    }
    function onKeydown(event) {
      if (event.key !== 'Enter' || event.defaultPrevented || event.isComposing
        || event.target.composing || event.keyCode === 229) return
      event.preventDefault()
      if (!event.repeat) search()
    }
    expose({ focus: () => field.value?.focus(), blur: () => field.value?.blur() })
    return { bem, field, fieldAttrs, componentConfig, isDisabled, isReadonly, search, onKeydown,
      onChange: (value, event) => emit('change', value, event) }
  },
}
</script>

<style scoped>
.eli-search {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--eli-spacing-xs) var(--eli-spacing-sm);
  min-width: 0; width: 100%;
  box-sizing: border-box; font-size: var(--eli-font-size-md);
}
.eli-search .eli-input { flex: 1 1 10.5rem; }
.eli-search__actions {
  display: flex; align-items: center; gap: var(--eli-spacing-sm); margin-inline-start: auto;
}
.eli-search__icon { width: 1.125rem; height: 1.125rem; color: var(--eli-color-text-secondary); }
.eli-search__submit, .eli-search__cancel {
  flex: none; min-height: var(--eli-input-height); margin: 0; padding: 0 .25rem;
  font: inherit; background: transparent; color: var(--eli-color-primary); cursor: pointer;
  border: 0; border-radius: var(--eli-radius-sm);
}
.eli-search__submit { font-weight: 600; }
.eli-search__cancel { color: var(--eli-color-text-regular); }
.eli-search button:disabled { cursor: not-allowed; opacity: .5; }
.eli-search button:focus-visible { outline: .125rem solid var(--eli-color-primary); }
</style>
