<template>
  <button ref="trigger" class="eli-picker__trigger" type="button" :disabled="disabled"
    aria-haspopup="dialog" :aria-expanded="visible" @click="$emit('open')">
    <slot name="trigger" :text="text" :placeholder="placeholder">
      <span :class="{ 'eli-picker__placeholder': !text }">{{ text || placeholder }}</span>
      <svg aria-hidden="true" width="1rem" height="1rem" viewBox="0 0 16 16" fill="none"><path d="m6 3 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
    </slot>
  </button>
  <EliPopup :show="visible" position="bottom" round :closeable="false" @update:show="$emit('cancel')">
    <section ref="dialog" class="eli-picker__panel" role="dialog" aria-modal="true" :aria-label="title"
      tabindex="-1" @keydown.esc.stop.prevent="$emit('cancel')" @keydown.tab="trap">
      <header class="eli-picker__bar">
        <button type="button" @click="$emit('cancel')">取消</button>
        <strong>{{ title }}</strong>
        <button type="button" :disabled="!valid" @click="$emit('confirm')">确定</button>
      </header>
      <slot />
    </section>
  </EliPopup>
</template>

<script setup>
import { ref, watch } from 'vue'
import EliPopup from '../eli-popup/eli-popup.vue'
const props = defineProps({ visible: Boolean, disabled: Boolean, valid: Boolean, title: String, text: String, placeholder: String })
defineEmits(['open', 'cancel', 'confirm'])
const trigger = ref(null)
const dialog = ref(null)
watch(dialog, (panel, previous) => {
  if (panel) panel.focus?.({ preventScroll: true })
  else if (previous && !props.disabled) trigger.value?.focus?.({ preventScroll: true })
}, { flush: 'post' })
function trap(event) {
  const nodes = dialog.value.querySelectorAll('button:enabled, input:enabled, select:enabled, [href], [tabindex="0"]')
  const first = nodes[0], last = nodes[nodes.length - 1]
  if (event.shiftKey ? [first, dialog.value].includes(event.target) : event.target === last) {
    event.preventDefault()
    ;(event.shiftKey ? last : first)?.focus()
  }
}
</script>

<style scoped>
.eli-picker__trigger, .eli-picker__bar button {
  display: flex; align-items: center; gap: .5rem; min-height: 2.75rem; border: 0; background: none;
  font: inherit; font-size: var(--eli-font-size-md); color: var(--eli-color-text-primary); cursor: pointer;
}
.eli-picker__trigger { justify-content: space-between; text-align: start; width: 100%; padding: 0; }
.eli-picker__trigger span { overflow-wrap: anywhere; }
.eli-picker__trigger svg { flex: none; color: var(--eli-color-text-secondary); }
.eli-picker__placeholder { color: var(--eli-color-text-regular); }
.eli-picker__panel { max-width: 36rem; margin: auto; color: var(--eli-color-text-primary); outline: none; font-size: var(--eli-font-size-md); }
.eli-picker__bar { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--eli-color-divider); }
.eli-picker__bar strong { font-size: var(--eli-font-size-lg); }
.eli-picker__bar button { padding: 0 1rem; min-height: 3.125rem; }
.eli-picker__bar button:last-child { color: var(--eli-picker-accent, var(--eli-color-primary)); font-weight: 600; }
button:disabled { cursor: not-allowed; opacity: .45; }
button:focus-visible { outline: .125rem solid var(--eli-picker-accent, var(--eli-color-primary)); outline-offset: -.125rem; }
</style>
