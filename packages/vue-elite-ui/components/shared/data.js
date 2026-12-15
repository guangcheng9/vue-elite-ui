import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { useConfig } from '../../composables/useConfig.js'

export const dataProps = {
  data: Array,
  dataSource: [Array, String, Function, Object],
  request: Function,
  transformResponse: Function,
  fields: Object,
}

// Explicit data (including []) wins over a configured endpoint. Switching to a
// local source must not run the global endpoint's response decoder.
export function useOptions(key, props) {
  const { componentConfig } = useConfig(key)
  // Read each option independently. A v-model echo must not invalidate an
  // endpoint watcher or reset a queue of concurrent uploads.
  const options = {}
  for (const prop of Object.keys(props)) {
    Object.defineProperty(options, prop, {
      enumerable: true,
      get() {
        if (props[prop] !== undefined) return props[prop]
        if (prop === 'data' && props.dataSource !== undefined) return undefined
        if ((prop === 'transformResponse' || prop === 'fields') &&
          (props.data !== undefined || props.dataSource !== undefined)) return undefined
        return componentConfig.value[prop]
      },
    })
  }
  return computed(() => options)
}

export async function requestData(source, context, request) {
  if (Array.isArray(source)) return source
  if (typeof source === 'function') return source(context)
  const conf = typeof source === 'string' ? { url: source } : source
  const adapter = request || conf.request
  if (adapter) return adapter(conf, context)
  if (!conf.url) throw new Error('请配置数据接口地址')
  const { signal, ...query } = context
  const method = (conf.method || 'GET').toUpperCase()
  const params = typeof conf.params === 'function' ? conf.params(query) : { ...query, ...conf.params }
  const url = new URL(conf.url, document.baseURI)
  const init = { method, signal, headers: conf.headers, credentials: conf.credentials }
  if (method === 'GET') {
    for (const [key, value] of Object.entries(params)) {
      if (value != null) url.searchParams.set(key, String(value))
    }
  } else {
    init.headers = { 'Content-Type': 'application/json', ...conf.headers }
    init.body = JSON.stringify(params)
  }
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`请求失败 (${response.status})`)
  return response.json()
}

async function loadRows(source, context, request, decode) {
  return decode(await requestData(source, context, request), context)
}

// Guard both request and transform results, even when the adapter ignores cancellation.
export function useListSource(options, query, fallback, emit, load = loadRows) {
  const rows = shallowRef([])
  const loading = ref(false)
  const error = shallowRef(null)
  const revision = ref(0)
  const mounted = ref(false)
  onMounted(() => { mounted.value = true })
  const source = computed(() => options.value.data ?? options.value.dataSource)
  const builtin = computed(() => source.value == null)
  watch([source, query, () => options.value.request, () => options.value.transformResponse,
    revision, () => mounted.value && !Array.isArray(source.value) && !builtin.value],
  async ([input, params, request, transform], _, invalidate) => {
    error.value = null
    loading.value = false
    if (input == null || (Array.isArray(input) && !transform)) {
      rows.value = input ?? fallback()
      return
    }
    rows.value = []
    if (!mounted.value && !Array.isArray(input)) { loading.value = true; return }
    const controller = new AbortController()
    invalidate(() => controller.abort())
    const context = { ...params, signal: controller.signal }
    loading.value = true
    try {
      const decode = async (raw, ctx) => {
        if (ctx.signal.aborted) return []
        const value = transform ? await transform(raw, ctx) : raw
        if (!Array.isArray(value)) throw new TypeError('数据处理结果应为数组')
        return value
      }
      const list = await load(input, context, request, decode)
      if (!context.signal.aborted) rows.value = list
    } catch (reason) {
      if (context.signal.aborted) return
      error.value = reason || new Error('加载失败')
      emit('error', error.value, params)
    } finally {
      if (!context.signal.aborted) loading.value = false
    }
  }, { immediate: true, deep: true })
  return { rows, loading, error, builtin, reload: () => { revision.value++ } }
}
