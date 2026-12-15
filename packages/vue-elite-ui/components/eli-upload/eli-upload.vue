<template>
  <div :class="[bem(), bem('', options.mediaType)]" :style="customStyle">
    <input ref="input" type="file" hidden :accept="accept" :multiple="options.multiple !== false && options.maxCount !== 1"
      :capture="options.capture" :disabled="options.disabled || full" @change="onFiles" />
    <div :class="bem('list')">
      <div v-for="item in entries" :key="item.id" :class="bem('item')">
        <button v-if="item.status === 'done'" type="button" :class="bem('preview')" :aria-label="'预览 ' + item.name"
          :disabled="!url(item)" @click="preview(item)">
          <slot name="file" :item="item">
            <EliImage v-if="kind(item) === 'image'" :src="url(item)" :alt="item.name" width="100%" height="100%" fit="cover" />
            <span v-else :class="bem('filename')">{{ kind(item) === 'video' ? '▶ ' : '' }}{{ item.name }}</span>
          </slot>
        </button>
        <div v-else-if="item.status === 'uploading'" role="status" :class="bem('state')">
          上传中 {{ item.progress }}%<progress :value="item.progress" max="100" />
        </div>
        <div v-else role="alert" :class="bem('state')">
          <span :title="item.message">{{ item.message }}</span>
          <button type="button" :disabled="options.disabled" @click="start(item)">重试</button>
        </div>
        <button v-if="!options.disabled" :class="bem('remove')" type="button" :aria-label="'移除 ' + item.name" @click="remove(item)">×</button>
      </div>
      <button v-if="!full && !options.disabled" type="button" :class="bem('add')" @click="choose">
        <slot name="trigger"><span aria-hidden="true">＋</span>{{ addLabel }}</slot>
      </button>
    </div>
    <slot name="tip" :count="entries.length" :max-count="options.maxCount" />
    <div v-if="notice" role="alert" :class="bem('notice')">{{ notice }}</div>
    <EliImagePreview v-if="imageIndex >= 0" show :images="images" :index="imageIndex"
      @update:index="active = gallery[$event]" @update:show="active = null" />
    <EliPopup v-else :show="!!active" round position="center" :closeable="false" :custom-style="{ minWidth: '0', width: '90%', maxWidth: '36rem' }" @update:show="active = null">
      <div v-if="active" :class="bem('viewer')" role="dialog" aria-label="预览文件" @keydown.esc.stop="active = null">
        <button ref="close" type="button" @click="active = null">关闭</button>
        <video v-if="kind(active) === 'video'" :src="url(active)" controls />
        <a v-else :href="url(active)" target="_blank" rel="noopener noreferrer">{{ active.name }}</a>
      </div>
    </EliPopup>
  </div>
</template>

<script>
import { oneOf } from '../../utils/validator.js'
import { computed, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useOptions } from '../shared/data.js'
import EliImage from '../eli-image/eli-image.vue'
import EliImagePreview from '../eli-image-preview/eli-image-preview.vue'
import EliPopup from '../eli-popup/eli-popup.vue'
import { previewUrl } from './transport.js'
import { useFiles } from './useFiles.js'

const { name, bem } = createNamespace('upload')
export default {
  name, components: { EliPopup, EliImage, EliImagePreview },
  props: {
    modelValue: { type: Array, default: () => [] },
    mediaType: { type: String, validator: oneOf(['image', 'video', 'file']) },
    valueFormat: { type: String, validator: oneOf(['object', 'url']) },
    dataSource: [String, Function, Object], request: Function, transformResponse: Function,
    fields: Object, baseUrl: String, beforeUpload: Function, chooseFiles: Function,
    maxCount: { type: Number, validator: n => typeof n === 'number' && Number.isInteger(n) && n >= 0 },
    maxSize: { type: Number, validator: n => typeof n === 'number' && n >= 0 }, accept: String, capture: String,
    multiple: { type: Boolean, default: undefined }, disabled: { type: Boolean, default: undefined },
    customStyle: [String, Object],
  },
  emits: ['update:modelValue', 'change', 'success', 'progress', 'error', 'reject', 'remove', 'preview'],
  setup(props, { emit, expose }) {
    const options = useOptions('upload', props)
    const files = useFiles(options, emit)
    const input = ref(null), active = ref(null), close = ref(null)
    const addLabel = computed(() => ({ image: '添加图片', video: '添加视频', file: '添加文件' }[options.value.mediaType]))
    function onFiles(event) {
      files.add(event.target.files)
      event.target.value = ''
    }
    async function choose() {
      if (options.value.disabled || files.full.value) return
      if (!options.value.chooseFiles) return input.value?.click()
      try {
        const selected = await options.value.chooseFiles({ accept: files.accept.value, remaining: options.value.maxCount - files.entries.length })
        if (selected) files.add(selected)
      } catch (error) { emit('error', error) }
    }
    const url = item => previewUrl(item.url, options.value.baseUrl)
    function kind(item) {
      if (String(item.type).startsWith('image/') || /\.(png|jpe?g|webp|gif|avif)(?:[?#]|$)/i.test(item.url)) return 'image'
      if (String(item.type).startsWith('video/') || /\.(mp4|webm|mov)(?:[?#]|$)/i.test(item.url)) return 'video'
      return options.value.mediaType
    }
    const gallery = computed(() => files.entries.filter(item => item.status === 'done' && kind(item) === 'image' && url(item)))
    const images = computed(() => gallery.value.map(item => ({ src: url(item), alt: item.name })))
    const imageIndex = computed(() => active.value ? gallery.value.indexOf(active.value) : -1)
    let previousFocus
    function preview(item) {
      previousFocus = typeof document !== 'undefined' ? document.activeElement : null
      active.value = item
      emit('preview', item.raw, url(item))
    }
    watch(close, node => node ? node.focus?.() : previousFocus?.focus?.(), { flush: 'post' })
    watch(() => active.value && files.entries.includes(active.value) && url(active.value), available => {
      if (!available) active.value = null
    })
    function getStatus() {
      const counts = { uploading: 0, failed: 0, done: 0 }
      for (const entry of files.entries) counts[entry.status]++
      return counts
    }
    expose({ choose, add: files.add, getStatus })
    return { bem, options, ...files, input, active, close, gallery, images, imageIndex, addLabel, onFiles, choose, url, kind, preview }
  },
}
</script>

<style scoped>
.eli-upload { min-width: 0; font-size: var(--eli-font-size-md); color: var(--eli-color-text-primary); }
.eli-upload__list { display: flex; flex-wrap: wrap; gap: .75rem; }
.eli-upload button { border: 0; padding: 0; background: none; font: inherit; cursor: pointer; color: inherit; }
.eli-upload__item, .eli-upload .eli-upload__add { position: relative; display: flex; align-items: center; justify-content: center; box-sizing: border-box; width: var(--eli-upload-size, 5.5rem); max-width: 100%; height: var(--eli-upload-size, 5.5rem); border-radius: var(--eli-radius-lg); background: var(--eli-color-bg-page); }
.eli-upload .eli-upload__add { flex-direction: column; border: 1px dashed var(--eli-color-text-secondary); font-size: var(--eli-font-size-sm); color: var(--eli-color-text-regular); }
.eli-upload__add span { font-size: 1.5rem; line-height: 1.3; color: var(--eli-picker-accent, var(--eli-color-primary)); }
.eli-upload__preview { width: 100%; height: 100%; border-radius: inherit; overflow: hidden; }
.eli-upload__state { display: grid; justify-items: center; min-width: 0; font-size: var(--eli-font-size-sm); }
.eli-upload__state progress { width: 70%; accent-color: var(--eli-picker-accent, var(--eli-color-primary)); }
.eli-upload__state button, .eli-upload__notice { color: var(--eli-color-danger); overflow-wrap: anywhere; }
.eli-upload__state span, .eli-upload__filename { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; padding-inline: .5rem; }
.eli-upload .eli-upload__remove { position: absolute; top: -.375rem; right: -.375rem; width: 1.75rem; height: 1.75rem; background: var(--eli-color-text-primary); color: var(--eli-color-bg); border-radius: 50%; font-size: 1.125rem; }
.eli-upload--file .eli-upload__item, .eli-upload--file .eli-upload__add { width: 100%; height: 3.5rem; padding-inline: 1.5rem; }
.eli-upload--file .eli-upload__add { flex-direction: row; gap: .5rem; }
.eli-upload__viewer { display: grid; padding: 1rem; gap: 1rem; overflow-wrap: anywhere; }
.eli-upload__viewer button { justify-self: end; min-height: 2.75rem; }
.eli-upload__viewer video { display: block; width: 100%; }
.eli-upload button:focus-visible { outline: .125rem solid var(--eli-picker-accent, var(--eli-color-primary)); outline-offset: -.125rem; }
</style>
