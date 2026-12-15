import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useConfig } from '../../composables/useConfig.js'
import { requestData } from '../shared/data.js'

const positive = value => Number.isInteger(value) && value > 0
export const pagingProps = {
  pagination: { type: [Boolean, String], default: false, validator: v => [false, true, 'client', 'server'].includes(v) },
  page: { type: Number, validator: positive }, pageSize: { type: Number, validator: positive },
  pageStyle: { type: String, validator: v => ['pager', 'more'].includes(v) },
  total: { type: Number, validator: n => Number.isInteger(n) && n >= 0 },
  hasMore: { type: Boolean, default: undefined }, autoLoad: { type: Boolean, default: undefined },
  data: { type: Array, default: () => [] }, query: Object,
  dataSource: [String, Object, Function], request: Function, transformResponse: Function,
  disabled: Boolean, loading: Boolean, error: [Boolean, String, Error],
}

export function usePagination(props, emit) {
  const { componentConfig } = useConfig('list')
  const size = computed(() => props.pageSize ?? componentConfig.value.pageSize)
  const append = computed(() => (props.pageStyle ?? componentConfig.value.pageStyle) === 'more')
  const auto = computed(() => props.autoLoad ?? componentConfig.value.autoLoad)
  const server = computed(() => props.pagination === 'server')
  const client = computed(() => props.pagination === 'client')
  const manual = computed(() => props.pagination === true)
  const remoteRows = shallowRef([]), remoteTotal = ref(), remoteMore = ref(false)
  const pending = ref(server.value), failure = shallowRef(null)
  const loading = computed(() => server.value ? pending.value : props.loading)
  const error = computed(() => server.value ? failure.value : props.error)
  const total = computed(() => server.value ? remoteTotal.value : manual.value ? props.total : props.data.length)
  const pages = computed(() => total.value == null ? undefined : Math.max(1, Math.ceil(total.value / size.value)))
  const initial = props.page ?? 1
  const current = ref(client.value ? Math.min(initial, pages.value) : server.value && append.value ? 1 : initial)
  const page = computed(() => manual.value && props.page !== undefined ? props.page : current.value)
  const more = computed(() => {
    if (pages.value !== undefined) return page.value < pages.value
    return server.value ? remoteMore.value : !!props.hasMore
  })
  const offset = computed(() => props.pagination && !append.value ? (page.value - 1) * size.value : 0)
  const rows = computed(() => {
    if (server.value) return remoteRows.value
    if (client.value) return props.data.slice(offset.value, page.value * size.value)
    return props.data
  })
  const blocked = computed(() => props.disabled || loading.value || !!error.value)
  const sentinel = ref(null)
  let controller, requestedPage
  function publish(target) {
    const changed = page.value !== target
    current.value = target
    if (props.page !== target && (changed || props.page !== undefined)) emit('update:page', target)
    if (changed) emit('page-change', target, size.value)
  }
  function cancel() {
    controller?.abort()
    pending.value = false
    failure.value = null
  }
  async function fetchPage(target) {
    cancel()
    requestedPage = target
    controller = new AbortController()
    const { signal } = controller
    const params = { ...props.query, page: target, pageSize: size.value }
    const context = { ...params, signal }
    pending.value = true
    try {
      if (!props.dataSource) throw new Error('后端分页需要配置 dataSource')
      const raw = await requestData(props.dataSource, context, props.request)
      if (signal.aborted) return
      const result = props.transformResponse ? await props.transformResponse(raw, context) : raw
      if (signal.aborted) return
      const { list, total, hasMore } = result || {}
      const counted = Number.isInteger(total) && total >= 0
      if (!Array.isArray(list) || (total != null ? !counted : typeof hasMore !== 'boolean')) {
        throw new TypeError('分页结果需要 list 数组及非负整数 total 或布尔值 hasMore')
      }
      // A deletion can invalidate a bookmarked page. Fetch the new last page once it is known.
      const last = counted ? Math.max(1, Math.ceil(total / params.pageSize)) : undefined
      if (!append.value && counted && target > last) return fetchPage(last)
      if (!list.length && (counted ? target < last : hasMore)) throw new Error('分页结果为空但仍有下一页')
      remoteRows.value = append.value && target > 1 ? [...remoteRows.value, ...list] : list
      remoteTotal.value = counted ? total : undefined
      remoteMore.value = hasMore
      publish(target)
      emit('loaded', { ...params, list, total: remoteTotal.value, hasMore: more.value })
    } catch (reason) {
      if (signal.aborted) return
      failure.value = reason || new Error('加载失败')
      emit('error', failure.value, params)
    } finally {
      if (!signal.aborted) pending.value = false
    }
  }
  function go(target) {
    if (!props.pagination || blocked.value || target < 1 || target === page.value || (target > page.value && !more.value)) return
    if (server.value) return fetchPage(target)
    publish(target)
  }
  function retry() {
    if (props.disabled || loading.value || !error.value) return
    const target = server.value ? requestedPage : page.value
    emit('retry', target, size.value)
    if (server.value) return fetchPage(target)
  }
  function reset() {
    cancel()
    remoteRows.value = []
    remoteTotal.value = undefined
    remoteMore.value = false
    if (page.value !== 1 || (props.page != null && props.page !== 1)) publish(1)
    if (server.value) return fetchPage(1)
  }
  function reload() {
    if (props.disabled) return
    emit('reload')
    return reset()
  }
  function clampClient() {
    if (!client.value) return
    const target = Math.min(page.value, pages.value)
    if (page.value !== target) publish(target)
  }
  // Initial local pages are available during SSR. Network work starts only on the client.
  onMounted(() => {
    if (server.value) fetchPage(page.value)
    else if (client.value && initial !== current.value) emit('update:page', current.value)
  })
  onBeforeUnmount(cancel)
  // Coalesce a filter and a page update from the same render into one first-page request.
  watch([() => props.page, () => props.pagination, size, append, () => JSON.stringify(props.query),
    () => server.value && props.dataSource, () => server.value && props.request,
    () => server.value && props.transformResponse], ([target, ...settings], [, ...previous]) => {
    if (settings.some((value, i) => value !== previous[i])) return reset()
    if (!target) return
    if (server.value) {
      // Going back to the displayed page can also cancel an in-flight external page jump.
      if (target === requestedPage) return
      if (!append.value) fetchPage(target)
      else if (target === 1) reset()
    } else {
      current.value = target
      clampClient()
    }
  })
  watch(pages, clampClient)
  watch([sentinel, auto, blocked, more, page], ([node, enabled, busy, hasNext], _, cleanup) => {
    if (!node || !enabled || busy || !hasNext || typeof IntersectionObserver === 'undefined') return
    let active = true
    const observer = new IntersectionObserver(entries => {
      if (!active || !entries.some(entry => entry.isIntersecting)) return
      active = false
      go(page.value + 1)
    })
    observer.observe(node)
    cleanup(() => { active = false; observer.disconnect() })
  }, { flush: 'post' })
  return { rows, offset, page, pages, append, more, loading, error, blocked, sentinel, go, retry, reload }
}
