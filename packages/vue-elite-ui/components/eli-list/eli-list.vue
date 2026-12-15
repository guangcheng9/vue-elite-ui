<template>
  <div :class="bem()" :style="customStyle" :aria-busy="loading">
    <div v-if="rows.length" :class="bem('rows')" role="list">
      <div v-for="(item, index) in rows" :key="keyOf(item, index)" :class="bem('row')" role="listitem">
        <slot :item="item" :index="offset + index" :page="page">{{ item }}</slot>
      </div>
    </div>
    <div v-if="loading" :class="bem('state')" role="status"><slot name="loading">正在加载…</slot></div>
    <div v-else-if="error" :class="bem('state')" role="alert">
      <slot name="error" :error="error" :retry="retry">
        {{ typeof error === 'string' ? error : '加载失败' }}
        <button type="button" :disabled="disabled" @click="retry">重试</button>
      </slot>
    </div>
    <slot v-else-if="!rows.length" name="empty"><EliEmpty :description="emptyText" /></slot>
    <template v-else-if="pagination">
      <div v-if="append" :class="bem('state')">
        <button v-if="more" ref="sentinel" type="button" :disabled="blocked" @click="go(page + 1)">加载更多</button>
        <span v-else role="status"><slot name="finished">没有更多了</slot></span>
      </div>
      <nav v-else :class="bem('pager')" aria-label="列表分页">
        <button type="button" :disabled="blocked || page <= 1" @click="go(page - 1)">上一页</button>
        <span aria-live="polite">{{ pages == null ? `第 ${page} 页` : `${page} / ${pages}` }}</span>
        <button type="button" :disabled="blocked || !more" @click="go(page + 1)">下一页</button>
      </nav>
    </template>
  </div>
</template>

<script>
import { createNamespace } from '../../utils/bem.js'
import EliEmpty from '../eli-empty/eli-empty.vue'
import { pagingProps, usePagination } from './usePagination.js'

const { name, bem } = createNamespace('list')
export default {
  name, components: { EliEmpty },
  props: {
    ...pagingProps, rowKey: { type: [String, Function], default: 'id' },
    emptyText: String, customStyle: [String, Object],
  },
  emits: ['update:page', 'page-change', 'loaded', 'error', 'retry', 'reload'],
  setup(props, { emit, expose }) {
    const paging = usePagination(props, emit)
    function keyOf(item, index) {
      const position = paging.offset.value + index
      return (typeof props.rowKey === 'function' ? props.rowKey(item, position) : item?.[props.rowKey]) ?? position
    }
    expose({ retry: paging.retry, reload: paging.reload })
    return { bem, keyOf, ...paging }
  },
}
</script>

<style scoped>
.eli-list { min-width: 0; font-size: var(--eli-font-size-md); color: var(--eli-color-text-primary); overflow-wrap: anywhere; }
.eli-list__row + .eli-list__row { border-top: 1px solid var(--eli-color-divider); }
.eli-list__state, .eli-list__pager {
  display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: .375rem;
  min-height: 3.25rem; color: var(--eli-color-text-regular); font-variant-numeric: tabular-nums;
}
.eli-list__pager { justify-content: space-between; border-top: 1px solid var(--eli-color-divider); }
.eli-list__pager span { font-size: var(--eli-font-size-sm); }
.eli-list__pager button, .eli-list__state button {
  min-height: 2.75rem; padding: .25rem; background: none; border: 0; font: inherit; color: var(--eli-list-action-color, var(--eli-color-primary)); cursor: pointer;
}
.eli-list__pager button:disabled, .eli-list__state button:disabled { opacity: .45; cursor: not-allowed; color: var(--eli-color-text-regular); }
.eli-list button:focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: -.125rem; }
</style>
