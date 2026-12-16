<template>
  <div ref="root" :class="bem()" :style="customStyle" role="group" :aria-label="label">
    <slot :active="activeName" :close="close" />
  </div>
</template>

<script>
import { computed, provide, ref, shallowRef, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { DROPDOWN_MENU_KEY } from '../shared/dropdown-menu.js'
import { useOutsideClick } from '../shared/outside-click.js'

const { name, bem } = createNamespace('dropdown-menu')
export default {
  name,
  props: {
    label: { type: String, default: '筛选' }, closeOnClickOutside: { type: Boolean, default: undefined },
    disabled: { type: Boolean, default: undefined }, customStyle: [String, Object],
  },
  emits: ['open', 'close'],
  setup(props, { emit, expose }) {
    const { componentConfig } = useConfig('dropdownMenu')
    const root = ref(null), active = shallowRef(null)
    const disabled = computed(() => props.disabled ?? componentConfig.value.disabled)
    const activeName = computed(() => active.value?.name)
    function close(reason = 'programmatic') {
      if (!active.value) return
      const current = active.value
      active.value = null
      emit('close', current.name, reason)
      if (['escape', 'select', 'programmatic'].includes(reason)) current.focus()
    }
    function open(item) {
      if (disabled.value || active.value === item) return
      close('switch')
      active.value = item
      emit('open', item.name)
    }
    watch(disabled, value => { if (value) close('disabled') })
    useOutsideClick(root, () => !!active.value && (props.closeOnClickOutside ?? componentConfig.value.closeOnClickOutside), close)
    provide(DROPDOWN_MENU_KEY, { active, disabled, open, close })
    expose({ close: () => close(), active: activeName })
    return { bem, root, activeName, close: () => close() }
  },
}
</script>

<style scoped>
.eli-dropdown-menu { position: relative; display: flex; width: 100%; min-width: 0; color: var(--eli-color-text-primary); }
</style>
