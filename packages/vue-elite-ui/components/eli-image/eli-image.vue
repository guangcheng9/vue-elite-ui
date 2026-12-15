<template>
  <span :class="bem()" :style="[size, customStyle]" :aria-busy="status === 'loading'">
    <img v-if="source && status !== 'error'" :key="attempt" ref="image" :class="bem('img')"
      :src="source" :alt="alt" :loading="(lazy ?? componentConfig.lazy) ? 'lazy' : 'eager'" draggable="false"
      :style="{ objectFit: fit ?? componentConfig.fit, objectPosition: position }"
      @load="settle('load', $event)" @error="settle('error', $event)" />
    <span v-if="status === 'loading'" :class="bem('placeholder')" aria-hidden="true">
      <slot name="loading">加载中…</slot>
    </span>
    <span v-else-if="status === 'error'" :class="bem('placeholder')">
      <slot name="error" :retry="retry"><span role="img" :aria-label="alt ? `${alt}加载失败` : '图片加载失败'">加载失败</span></slot>
    </span>
  </span>
</template>

<script>
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { addUnit } from '../../utils/platform.js'
import { oneOf } from '../../utils/validator.js'

const { name, bem } = createNamespace('image')
export default {
  name,
  props: {
    src: String, alt: { type: String, default: '' },
    width: [String, Number], height: [String, Number], radius: [String, Number], round: Boolean,
    fit: { type: String, validator: oneOf(['fill', 'contain', 'cover', 'none', 'scale-down']) },
    position: String, lazy: { type: Boolean, default: undefined }, customStyle: [String, Object],
  },
  emits: ['load', 'error'],
  setup(props, { emit, expose }) {
    const { componentConfig } = useConfig('image')
    const image = shallowRef(null), attempt = ref(0), status = ref('loading')
    const source = computed(() => props.src?.trim())
    const size = computed(() => ({
      width: addUnit(props.width) || undefined, height: addUnit(props.height) || undefined,
      borderRadius: props.round ? '50%' : addUnit(props.radius) || undefined,
    }))
    function retry() {
      // Ignore events from the old node even before Vue patches the new key.
      image.value = null
      attempt.value++
      status.value = source.value ? 'loading' : 'error'
    }
    watch(source, retry, { immediate: true, flush: 'sync' })
    function settle(type, event) {
      if (event.target !== image.value || status.value !== 'loading') return
      status.value = type
      emit(type, event)
    }
    // A server-rendered image may already have completed before hydration.
    onMounted(() => {
      const node = image.value
      if (node?.complete) node.dispatchEvent(new Event(node.naturalWidth ? 'load' : 'error'))
    })
    expose({ retry })
    return { bem, componentConfig, image, source, attempt, status, size, retry, settle }
  },
}
</script>

<style scoped>
.eli-image {
  display: inline-block; position: relative; vertical-align: middle; overflow: hidden;
  width: var(--eli-image-size); height: var(--eli-image-size); max-width: 100%;
}
.eli-image__img { display: block; width: 100%; height: 100%; }
.eli-image__placeholder {
  position: absolute; inset: 0; display: grid; place-items: center;
  font-size: var(--eli-font-size-sm); line-height: 1.5; overflow-wrap: anywhere; text-align: center;
  background: var(--eli-color-bg-page); color: var(--eli-color-text-regular);
}
</style>
