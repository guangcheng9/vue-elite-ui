<template>
  <div :class="bem()" :style="customStyle">
    <div ref="strip" :class="[bem('strip'), { 'is-stretch': stretch ?? componentConfig.stretch }]"
      role="tablist" :aria-label="label">
      <button v-for="(item, index) in items" :key="item.value" :id="uid && `${uid}-${index}`" type="button" role="tab"
        :aria-controls="$slots.default && uid ? `${uid}-panel` : undefined" :aria-selected="item === active"
        :tabindex="item === active ? 0 : -1" :disabled="disabled || item.disabled"
        @click="select(item)" @keydown="onKey($event, item)">
        <slot name="tab" :item="item.raw" :index="index" :active="item === active">
          {{ item.label }}<EliBadge v-if="item.dot || item.badge != null" :content="item.badge" :dot="item.dot" />
        </slot>
      </button>
    </div>
    <div v-if="$slots.default && active" :id="uid && `${uid}-panel`" role="tabpanel" tabindex="0"
      :aria-labelledby="uid && `${uid}-${items.indexOf(active)}`" :class="bem('panel')">
      <slot :item="active.raw" :value="active.value" :index="items.indexOf(active)" />
    </div>
  </div>
</template>

<script>
import { computed, onMounted, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import EliBadge from '../eli-badge/eli-badge.vue'

const { name, bem } = createNamespace('tabs')
/** @typedef {{ value?: string | number, label?: string, disabled?: boolean, badge?: string | number, dot?: boolean }} Tab */
let sequence = 0
export default {
  name, components: { EliBadge },
  props: {
    tabs: {
      type: /** @type {import('vue').PropType<Array<string | number | Tab>>} */ (Array),
      default: () => [],
    },
    modelValue: [String, Number],
    disabled: Boolean, label: { type: String, default: '标签页' },
    stretch: { type: Boolean, default: undefined }, customStyle: [String, Object],
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const { componentConfig } = useConfig('tabs')
    const uid = ref(), strip = ref(null), local = ref()
    const items = computed(() => props.tabs.map((raw, index) => {
      /** @type {Tab} */
      const item = typeof raw === 'object' ? raw ?? {} : { value: raw }
      const value = item.value ?? item.label ?? index
      return { raw, value, label: item.label ?? String(value), disabled: item.disabled, badge: item.badge, dot: item.dot }
    }))
    const enabled = computed(() => items.value.filter(item => !item.disabled))
    const active = computed(() => enabled.value.find(item => item.value === (props.modelValue ?? local.value)) || enabled.value[0])
    function reveal() {
      const el = strip.value
      const button = el?.children[items.value.indexOf(active.value)]
      if (!button) return
      if (button.offsetLeft < el.scrollLeft) el.scrollLeft = button.offsetLeft
      else if (button.offsetLeft + button.offsetWidth > el.scrollLeft + el.clientWidth) {
        el.scrollLeft = button.offsetLeft + button.offsetWidth - el.clientWidth
      }
    }
    onMounted(() => { uid.value = `eli-tabs-${++sequence}`; reveal() })
    watch(active, reveal, { flush: 'post' })
    function select(item) {
      if (props.disabled || item.disabled || active.value === item) return
      if (props.modelValue === undefined) local.value = item.value
      emit('update:modelValue', item.value)
      emit('change', item.value, item.raw)
    }
    function onKey(event, item) {
      const list = enabled.value
      const i = list.indexOf(item)
      if (props.disabled || i < 0) return
      const target = { ArrowLeft: (i + list.length - 1) % list.length, ArrowRight: (i + 1) % list.length,
        Home: 0, End: list.length - 1 }[event.key]
      if (target === undefined) return
      event.preventDefault()
      const next = list[target]
      strip.value.children[items.value.indexOf(next)]?.focus({ preventScroll: true })
      select(next)
    }
    return { bem, componentConfig, strip, items, uid, active, select, onKey }
  },
}
</script>

<style scoped>
.eli-tabs, .eli-tabs__panel { min-width: 0; }
.eli-tabs__strip {
  position: relative; display: flex; overflow-x: auto; overscroll-behavior-inline: contain;
  border-bottom: 1px solid var(--eli-color-divider); scrollbar-width: none;
}
.eli-tabs__strip::-webkit-scrollbar { display: none; }
.eli-tabs__strip button {
  display: inline-flex; justify-content: center; align-items: center; gap: .25rem; position: relative;
  background: none; border: 0; padding: 0 .75rem; min-height: var(--eli-tabs-height); flex: none;
  font: inherit; font-size: var(--eli-font-size-md); color: var(--eli-color-text-regular); white-space: nowrap; cursor: pointer;
}
.eli-tabs__strip.is-stretch button { flex: 1 0 auto; }
.eli-tabs__strip button[aria-selected="true"] { font-weight: 600; color: var(--eli-tabs-active-color, var(--eli-color-primary)); }
.eli-tabs__strip button[aria-selected="true"]::after {
  content: ''; position: absolute; bottom: 0; width: 1.625rem; height: .1875rem; background: currentColor; border-radius: var(--eli-radius-round);
}
.eli-tabs__strip button:disabled { opacity: .5; cursor: not-allowed; }
.eli-tabs__strip button:focus-visible, .eli-tabs__panel:focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: -.125rem; }
</style>
