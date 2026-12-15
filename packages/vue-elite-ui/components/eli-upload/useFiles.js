import { computed, onBeforeUnmount, ref, shallowReactive, toRaw, watch } from 'vue'
import { accepts, fileInfo, sendFile } from './transport.js'

export function useFiles(options, emit) {
  const entries = shallowReactive([])
  const notice = ref('')
  const accept = computed(() => options.value.accept ?? ({ image: 'image/*', video: 'video/*' }[options.value.mediaType] || ''))
  const full = computed(() => entries.length >= (options.value.maxCount ?? 9))
  let sequence = 0
  let published
  const create = values => shallowReactive({ id: ++sequence, ...values })
  function dispose(entry) {
    entry.controller?.abort()
    if (entry.localUrl) URL.revokeObjectURL(entry.localUrl)
  }
  let disposed = false
  onBeforeUnmount(() => {
    disposed = true
    entries.forEach(dispose)
  })

  // A parent's v-model echo must not discard in-flight siblings. A new external
  // value is authoritative, including [] while there are only pending files.
  const mapping = computed(() => JSON.stringify(options.value.fields || {}))
  watch([() => options.value.modelValue, mapping], ([list = []]) => {
    const fields = options.value.fields
    if (published === toRaw(list)) {
      published = undefined
      return
    }
    const old = [...entries]
    const next = []
    for (const raw of list || []) {
      try {
        const info = fileInfo(raw, fields)
        const at = old.findIndex(item => item.status === 'done' && item.url === info.url)
        const current = at >= 0 ? old.splice(at, 1)[0] : create({ status: 'done' })
        next.push(Object.assign(current, info, { raw: raw?.raw ?? raw }))
      } catch (error) { emit('error', error, raw) }
    }
    old.forEach(dispose)
    entries.splice(0, entries.length, ...next)
    notice.value = ''
  }, { immediate: true, deep: true })

  function publish() {
    published = entries.filter(item => item.status === 'done').map(item => {
      if (options.value.valueFormat === 'url') return item.url
      return { url: item.url, name: item.name, type: item.type, size: item.size, raw: item.raw }
    })
    emit('update:modelValue', published)
    emit('change', published)
  }
  async function start(entry) {
    if (options.value.disabled || entry.status === 'uploading') return
    const config = { ...options.value }
    const controller = new AbortController()
    Object.assign(entry, { controller, status: 'uploading', progress: 0, message: '' })
    const { signal } = controller
    const { file } = entry
    const context = { file, signal, onProgress(percent) {
      if (signal.aborted || entry.status !== 'uploading' || entry.controller !== controller) return
      entry.progress = Math.round(Math.min(100, Math.max(0, Number(percent) || 0)))
      emit('progress', entry.progress, file)
    } }
    try {
      if (config.beforeUpload && await config.beforeUpload(file) === false) throw new Error('文件未通过校验')
      if (signal.aborted) return
      const source = config.dataSource
      let raw
      if (typeof source === 'function') raw = await source(context)
      else if (source !== 'local' && config.request) raw = await config.request(source, context)
      else if (source && source !== 'local') {
        const endpoint = typeof source === 'string' ? { url: source } : source
        const signed = endpoint.sign ? await endpoint.sign(context) : endpoint
        if (signal.aborted) return
        raw = await sendFile(signed, context)
      } else {
        entry.localUrl = URL.createObjectURL(file)
        raw = entry.localUrl
      }
      if (signal.aborted) return
      const result = config.transformResponse ? await config.transformResponse(raw, context) : raw
      if (signal.aborted) return
      const info = fileInfo(result, config.fields, file)
      Object.assign(entry, info, { status: 'done', progress: 100, raw })
      publish()
      emit('success', info, raw, file)
    } catch (error) {
      if (signal.aborted) return
      if (entry.localUrl) { URL.revokeObjectURL(entry.localUrl); entry.localUrl = '' }
      entry.status = 'failed'
      entry.message = error?.message || '上传失败'
      emit('error', error, file)
    }
  }
  function add(files) {
    if (disposed || options.value.disabled) return
    notice.value = ''
    const { maxSize } = options.value
    for (const file of files) {
      const reason = full.value ? '已达到数量上限' : !accepts(file, accept.value) ? '文件类型不支持'
        : maxSize && file.size > maxSize ? '文件大小超限' : ''
      if (reason) {
        notice.value = `${file.name} · ${reason}`
        emit('reject', reason, file)
        continue
      }
      const entry = create({ file, name: file.name, type: file.type })
      entries.push(entry)
      start(entry)
    }
  }
  function remove(entry) {
    if (options.value.disabled) return
    const index = entries.indexOf(entry)
    if (index < 0) return
    dispose(entry)
    entries.splice(index, 1)
    notice.value = ''
    if (entry.status === 'done') publish()
    emit('remove', entry.raw ?? entry.file, index)
  }
  return { entries, notice, accept, full, start, add, remove }
}
