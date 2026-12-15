<template>
  <EliPopup :show="show" position="center" :closeable="false" :z-index="zIndex" :custom-style="popupStyle"
    :close-on-click-overlay="false" @click-overlay="cancel('overlay')" @open="$emit('open')" @close="$emit('close')">
    <section ref="panel" :class="bem()" :style="customStyle" role="dialog" aria-modal="true" :aria-label="title || '提示'"
      :aria-busy="pending" tabindex="-1" @keydown.esc.stop.prevent="cancel('escape')" @keydown.tab="trap">
      <strong v-if="title" :class="bem('title')">{{ title }}</strong>
      <div v-if="message || $slots.default" :class="bem('message')"><slot>{{ message }}</slot></div>
      <div :class="bem('footer')">
        <EliButton v-if="showCancel ?? componentConfig.showCancel" type="default" :disabled="pending" :loading="false"
          @click="cancel('button')">{{ cancelLabel }}</EliButton>
        <EliButton :type="danger ? 'danger' : 'primary'" :disabled="confirmDisabled || pending" :loading="pending"
          @click="confirm">{{ confirmText ?? componentConfig.confirmText }}</EliButton>
      </div>
    </section>
  </EliPopup>
</template>

<script>
import { createNamespace } from '../../utils/bem.js'
import { feedbackEvents, feedbackProps, useFeedback } from '../shared/feedback.js'
import EliPopup from '../eli-popup/eli-popup.vue'
import EliButton from '../eli-button/eli-button.vue'

const { name, bem } = createNamespace('dialog')
export default {
  name, components: { EliPopup, EliButton },
  props: {
    ...feedbackProps, message: String, confirmText: String, danger: Boolean, confirmDisabled: Boolean,
    showCancel: { type: Boolean, default: undefined }, beforeConfirm: Function,
  },
  emits: [...feedbackEvents, 'confirm'],
  setup(props, { emit }) {
    const feedback = useFeedback('dialog', props, emit)
    const popupStyle = { minWidth: '0', width: 'calc(100% - 2rem)', maxWidth: 'var(--eli-dialog-width)',
      maxHeight: 'calc(100% - 2rem)', borderRadius: 'var(--eli-radius-xl)', overscrollBehavior: 'contain' }
    function confirm() {
      if (!props.confirmDisabled) return feedback.run(props.beforeConfirm, 'confirm')
    }
    return { bem, ...feedback, popupStyle, confirm }
  },
}
</script>

<style scoped>
.eli-dialog {
  display: grid; grid-template-columns: minmax(0, 1fr); gap: .75rem; padding: 1.375rem 1rem 1rem;
  font-size: var(--eli-font-size-md); color: var(--eli-color-text-primary); text-align: center;
  line-height: 1.6; overflow-wrap: anywhere; outline: none;
}
.eli-dialog__title { font-size: var(--eli-font-size-xl); font-weight: 600; }
.eli-dialog__message { color: var(--eli-color-text-regular); white-space: pre-line; }
.eli-dialog__footer { display: flex; flex-wrap: wrap; gap: .625rem; margin-top: .5rem; }
.eli-dialog__footer .eli-button { flex: 1 1 5.5rem; min-width: 0; padding: .5rem .25rem; height: auto; min-height: 2.75rem; line-height: 1.4; }
.eli-dialog__footer .eli-button:focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: .125rem; }
</style>
