<template>
  <EliPopup :show="show" position="bottom" round :closeable="false" :z-index="zIndex" :custom-style="popupStyle"
    :close-on-click-overlay="false" @click-overlay="cancel('overlay')" @open="$emit('open')" @close="$emit('close')">
    <section ref="panel" :class="bem()" :style="customStyle" role="dialog" aria-modal="true" :aria-label="title || '选择操作'"
      :aria-busy="pending" tabindex="-1" @keydown.esc.stop.prevent="cancel('escape')" @keydown.tab="trap">
      <header v-if="title || description || $slots.default" :class="bem('header')">
        <strong v-if="title">{{ title }}</strong>
        <slot><span v-if="description">{{ description }}</span></slot>
      </header>
      <button v-for="(action, index) in actions" :key="action.value == null ? `index:${index}` : `value:${typeof action.value}:${action.value}`" type="button" :class="[bem('action'), { 'is-danger': action.danger }]"
        :disabled="pending || action.disabled" @click="select(action, index)">
        <slot name="action" :action="action" :index="index">
          <span>{{ action.label }}</span><small v-if="action.description">{{ action.description }}</small>
        </slot>
      </button>
      <div v-if="pending" :class="bem('status')" role="status">处理中…</div>
      <button type="button" :class="bem('cancel')" :disabled="pending" @click="cancel('button')">{{ cancelLabel }}</button>
    </section>
  </EliPopup>
</template>

<script>
import { createNamespace } from '../../utils/bem.js'
import { feedbackEvents, feedbackProps, useFeedback } from '../shared/feedback.js'
import EliPopup from '../eli-popup/eli-popup.vue'

const { name, bem } = createNamespace('action-sheet')
export default {
  name, components: { EliPopup },
  props: {
    ...feedbackProps, description: String, actions: { type: Array, default: () => [] }, beforeSelect: Function,
  },
  emits: [...feedbackEvents, 'select'],
  setup(props, { emit }) {
    const feedback = useFeedback('actionSheet', props, emit)
    const popupStyle = { maxHeight: '90%', height: 'auto', overscrollBehavior: 'contain' }
    function select(action, index) {
      if (!action.disabled) return feedback.run(props.beforeSelect, 'select', action, index)
    }
    return { bem, ...feedback, popupStyle, select }
  },
}
</script>

<style scoped>
.eli-action-sheet {
  color: var(--eli-color-text-primary); font-size: var(--eli-font-size-lg); line-height: 1.5;
  text-align: center; overflow-wrap: anywhere; outline: none;
}
.eli-action-sheet__header, .eli-action-sheet__status {
  display: grid; gap: .25rem; padding: 1rem; font-size: var(--eli-font-size-md); color: var(--eli-color-text-regular);
}
.eli-action-sheet__header strong { font-size: var(--eli-font-size-lg); color: var(--eli-color-text-primary); }
.eli-action-sheet button {
  display: grid; justify-items: center; align-content: center; gap: .125rem; width: 100%; box-sizing: border-box;
  padding: .75rem 1rem; min-height: var(--eli-action-sheet-item-height); color: inherit; background: none;
  font: inherit; border: 0; border-top: .0625rem solid var(--eli-color-divider); cursor: pointer;
}
.eli-action-sheet button.is-danger { color: var(--eli-action-sheet-danger); }
.eli-action-sheet button.eli-action-sheet__cancel { border-top: .5rem solid var(--eli-color-bg-page); font-weight: 500; }
.eli-action-sheet small { color: var(--eli-color-text-regular); font-size: var(--eli-font-size-sm); }
.eli-action-sheet button:disabled { opacity: .45; cursor: not-allowed; }
.eli-action-sheet button:focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: -.125rem; }
</style>
