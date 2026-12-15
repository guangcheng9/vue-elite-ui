<template>
  <div :class="bem()" :style="customStyle">
    <PickerSheet :visible="visible" :text="text" :disabled="options.disabled" :title="options.title || '选择地区'"
      :placeholder="options.placeholder || '请选择地区'" :valid="valid" @open="open" @cancel="cancel" @confirm="confirm">
      <template v-if="$slots.trigger" #trigger="slot"><slot name="trigger" v-bind="slot" /></template>
      <EliInput v-if="options.searchable" :model-value="queryText" type="search" :class="bem('search')"
        :disabled="false" :readonly="false" clearable @keydown.enter="!$event.isComposing && $event.preventDefault()"
        placeholder="输入地名搜索" aria-label="搜索地区" @update:model-value="onSearch" />
      <div v-if="loading" :class="bem('status')" role="status">正在加载地区…</div>
      <div v-else-if="error" :class="bem('status')" role="alert">地区加载失败 <button type="button" @click="reload">重试</button></div>
      <div v-else-if="keyword" :class="bem('results')">
        <button v-for="(result, index) in results" :key="index" type="button" @click="chooseResult(result)">
          {{ result.map(item => item.label).join(' / ') }}
        </button>
        <div v-if="!results.length" :class="bem('status')" role="status">没有匹配的地区</div>
      </div>
      <div v-else-if="!nodes.length" :class="bem('status')" role="status"><slot name="empty">暂无地区</slot></div>
      <div v-else ref="columns" :class="bem('columns')">
        <div v-for="(items, index) in current.columns" :key="index" :class="bem('column')" role="group"
          :aria-label="options.levelNames?.[index] || `第 ${index + 1} 级`">
          <button v-for="item in items" :key="item.value" type="button" :disabled="item.disabled"
            :aria-pressed="current.path[index]?.value === item.value" @click="select(index, item)">
            <slot name="option" :item="item.raw" :label="item.label" :level="index + 1">{{ item.label }}</slot>
          </button>
          <div v-if="!items.length" :class="bem('none')">暂无选项</div>
        </div>
      </div>
    </PickerSheet>
  </div>
</template>

<script>
import { computed, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { dataProps, requestData, useListSource, useOptions } from '../shared/data.js'
import { pickerEvents, pickerProps, usePicker } from '../shared/picker.js'
import EliInput from '../eli-input/eli-input.vue'
import PickerSheet from '../shared/PickerSheet.vue'
import { defaultRegions, normalize, resolvePath, searchPaths } from './regions.js'

const { name, bem } = createNamespace('city-picker')
export default {
  name, components: { PickerSheet, EliInput },
  props: {
    ...pickerProps, ...dataProps,
    modelValue: { type: Array, default: () => [] },
    levels: { type: Number, validator: n => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 4 },
    levelNames: Array, allLevels: Array,
    searchable: { type: Boolean, default: undefined },
    lazy: { type: Boolean, default: undefined },
    remoteSearch: { type: Boolean, default: undefined },
  },
  emits: [...pickerEvents, 'search'],
  setup(props, { emit, expose }) {
    const options = useOptions('cityPicker', props)
    const { visible, open, cancel, commit } = usePicker(options, emit)
    const queryText = ref('')
    const keyword = computed(() => queryText.value.trim())
    function onSearch(value) {
      queryText.value = value
      emit('search', value)
    }
    const draft = ref([])
    const levels = computed(() => options.value.levels ?? 3)
    const all = computed(() => options.value.allLevels || [])
    watch([visible, () => props.modelValue], () => {
      draft.value = [...(props.modelValue || [])]
      queryText.value = ''
    }, { immediate: true, deep: true })
    watch(() => options.value.searchable, enabled => { if (!enabled) queryText.value = '' })
    const remote = computed(() => options.value.data == null && options.value.dataSource != null
      && !Array.isArray(options.value.dataSource))
    const lazy = computed(() => remote.value && options.value.lazy)
    const term = computed(() => remote.value && (options.value.remoteSearch || lazy.value) ? keyword.value : '')
    // A leaf selection doesn't change the set of columns that we need to fetch.
    const branch = computed(() => lazy.value ? JSON.stringify(draft.value.slice(0, levels.value - 1)) : '[]')
    const query = computed(() => ({
      level: 1, parentValue: null, keyword: term.value, path: JSON.parse(branch.value),
      mapping: lazy.value ? options.value.fields : undefined,
    }))
    const cache = new Map()
    watch([() => options.value.dataSource, () => options.value.data, () => options.value.request,
      () => options.value.transformResponse, () => options.value.fields, lazy], () => cache.clear(), { deep: true })
    async function load(input, { path, mapping, ...context }, request, decode) {
      async function fetchLevel(ctx) {
        const key = JSON.stringify(path.slice(0, ctx.level - 1))
        const cacheable = lazy.value && !ctx.keyword
        if (cacheable && cache.has(key)) return cache.get(key)
        const items = await decode(await requestData(input, ctx, request), ctx)
        if (cacheable && !ctx.signal.aborted) cache.set(key, items)
        return items
      }
      const root = await fetchLevel(context)
      if (!lazy.value || context.keyword) return root
      // Copy only the selected branch. Never attach child rows to the caller's objects.
      const { value = 'value', children = 'children', disabled = 'disabled' } = mapping || {}
      const tree = [...root]
      let list = tree
      for (const [index, parentValue] of path.entries()) {
        if (parentValue === '' || context.signal.aborted) break
        const at = list.findIndex(item => item?.[value] === parentValue && !item[disabled] && item.show !== false)
        if (at < 0) break
        const next = await fetchLevel({ ...context, level: index + 2, parentValue })
        list[at] = { ...list[at], [children]: [...next] }
        list = list[at][children]
      }
      return tree
    }
    const { rows, builtin, loading, error, reload: refresh } = useListSource(options, query, defaultRegions, emit, load)
    function reload() {
      cache.clear()
      refresh()
    }
    const nodes = computed(() => normalize(rows.value, builtin.value ? {} : options.value.fields, levels.value))
    const current = computed(() => resolvePath(nodes.value, draft.value, levels.value, all.value))
    const columns = ref(null)
    watch([columns, current], () => {
      for (const column of columns.value?.children || []) {
        const selected = column.querySelector?.('[aria-pressed="true"]')
        if (selected) column.scrollTop = selected.offsetTop - column.offsetTop - (column.clientHeight - selected.offsetHeight) / 2
        else column.scrollTop = 0
      }
    }, { flush: 'post' })
    const text = computed(() => {
      const selected = resolvePath(nodes.value, props.modelValue || [], levels.value, all.value)
      return selected.path.map(node => node.label).join(' / ')
    })
    const results = computed(() => searchPaths(nodes.value, query.value.keyword ? '' : keyword.value, levels.value))
    const valid = computed(() => current.value.complete && !keyword.value && !loading.value && !error.value)
    function select(index, item) {
      if (item.disabled) return
      draft.value = [...draft.value.slice(0, index), item.value]
    }
    function chooseResult(path) {
      draft.value = path.map(node => node.value)
      queryText.value = ''
    }
    function confirm() {
      if (!valid.value) return
      const path = current.value.path.map(({ value, label, raw }) => ({ value, label, raw }))
      commit(path.map(item => item.value), path)
    }
    expose({ open, cancel, reload })
    return { bem, options, visible, open, cancel, confirm, valid, keyword, queryText, onSearch, current, text, select,
      results, chooseResult, nodes, columns, loading, error, reload }
  },
}
</script>

<style scoped>
.eli-city-picker { min-width: 0; }
.eli-city-picker__search { width: calc(100% - 2rem); margin: .75rem 1rem; background: var(--eli-color-bg-page); }
.eli-city-picker__columns, .eli-city-picker__results, .eli-city-picker__status { height: var(--eli-city-picker-height, 19rem); }
.eli-city-picker__columns { display: flex; }
.eli-city-picker__column { flex: 1; min-width: 0; }
.eli-city-picker__column, .eli-city-picker__results { overflow-y: auto; overscroll-behavior: contain; }
.eli-city-picker__column:nth-child(odd) { background: var(--eli-color-bg-page); }
.eli-city-picker__column button, .eli-city-picker__results button { display: block; width: 100%; min-height: 2.75rem; padding: .625rem .1875rem; text-align: center; overflow-wrap: anywhere; cursor: pointer; color: inherit; font: inherit; background: none; border: 0; }
.eli-city-picker__results button { text-align: start; padding-inline: 1rem; border-bottom: 1px solid var(--eli-color-divider); }
.eli-city-picker__column button[aria-pressed="true"] { background: var(--eli-picker-highlight, var(--eli-color-bg-card)); color: var(--eli-picker-accent, var(--eli-color-primary)); font-weight: 600; box-shadow: inset .1875rem 0 currentColor; }
.eli-city-picker__column button:disabled { opacity: .45; cursor: not-allowed; }
.eli-city-picker__status, .eli-city-picker__none { display: flex; justify-content: center; align-items: center; gap: .75rem; padding-top: .5rem; color: var(--eli-color-text-regular); }
.eli-city-picker__status button { color: var(--eli-picker-accent, var(--eli-color-primary)); cursor: pointer; }
.eli-city-picker :focus-visible { outline: .125rem solid var(--eli-picker-accent, var(--eli-color-primary)); outline-offset: -.125rem; }
</style>
