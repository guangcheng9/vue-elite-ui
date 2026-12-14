<script setup>
import { computed } from 'vue'
import { EliRmbNavigationBar } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const { state } = defineProps({ state: { type: Object, required: true } })
const detail = computed(() => state.activeScene === 'detail')
const advanced = computed(() => state.activeScene === 'extended')
const layout = computed(() => state.activeScene === 'layout')
const tabs = ['全部', '待审核', '待签收', '待支付', '已结算', '已取消', '处理中', '已完成', '不可用']
  .map((label, i) => ({ label, value: i ? 'state-' + i : 'all', disabled: i === 8 }))
const actions = computed(() => [
  ...(detail.value ? [] : [{ key: 'service', type: 'text', label: '客服' }]),
  { key: 'share', label: '分享' },
  { key: 'help', label: '帮助', disabled: state.disabled },
])
function onScroll(event) {
  state.alpha = Math.min(1, event.target.scrollTop / 100)
}
</script>

<template>
  <section data-rmb-demo="navigation-bar">
    <button v-if="advanced || layout" type="button" @click="state.extended = !state.extended">切换扩展区</button>
    <div class="viewport" :class="{ inverse: state.inverse }">
      <div :key="state.activeScene" class="scroll" @scroll="onScroll">
        <EliRmbNavigationBar :variant="detail ? 'detail' : 'page'"
          :title="detail ? '结算详情 · 较长标题展示' : advanced ? '运单管理' : '荣煤宝'"
          :subtitle="detail ? '结算单 0001' : ''" :title-arrow="detail" :actions="actions"
          :position="layout ? state.position : 'sticky'" :placeholder="state.placeholder"
          :status-bar="state.statusBar" :navigation-bar-props="{ statusBarHeight: 0, zIndex: 10 }"
          :tone="state.inverse ? 'inverse' : 'default'"
          :background="`color-mix(in srgb, ${state.inverse ? '#131b2d' : 'var(--eli-color-bg-card)'} ${state.alpha * 100}%, transparent)`"
          :tabs="advanced ? tabs : []" v-model:active-tab="state.activeTab"
          @layout-change="Object.assign(state, $event)" @back="state.notice = '已请求返回'"
          @title-click="state.notice = '已请求切换标题'" @action-click="state.notice = '已请求' + $event.label">
          <template #action="{ action }">
            <svg viewBox="0 0 24 24" style="width: 1.25rem; height: 1.25rem" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <g v-if="action.key === 'help'"><circle cx="12" cy="12" r="9" /><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4M12 16v1" /></g>
              <path v-else d="M4 12v8h16v-8M12 15V3M7 8l5-5 5 5" />
            </svg>
          </template>
          <template v-if="advanced" #tabs-extra>
            <button type="button" @click="state.notice = '已请求筛选'">筛选</button>
          </template>
          <template v-if="(advanced || layout) && state.extended" #extend>
            <div class="filters">
              <input type="search" v-model="state.search" aria-label="搜索运单" placeholder="输入运单号" />
              <div class="actions">
                <button type="button" @click="state.notice = '已请求选择煤种'">全部煤种</button>
                <button type="button" @click="state.notice = '已请求选择地区'">全部地区</button>
              </div>
            </div>
          </template>
        </EliRmbNavigationBar>
        <div class="records">
          <div v-for="i in 16" :key="i">运单 {{ String(i).padStart(3, '0') }} · {{ tabs[i % 6 + 1].label }}</div>
        </div>
      </div>
    </div>
    <output>导航高度 {{ state.height }} px · 占位 {{ state.placeholderHeight }} px</output>
    <output v-if="advanced">当前页签 {{ state.activeTab }}</output>
    <output v-if="state.notice">{{ state.notice }}</output>
  </section>
</template>

<style scoped>
/* 固定导航以外层视口为定位参照，吸顶导航随内层列表滚动。 */
.viewport { transform: translateZ(0); height: 22rem; overflow: hidden; background: var(--eli-color-bg-page); }
.scroll { height: 100%; overflow: auto; }
.inverse { background: #131b2d; }
.filters, .records { padding: 0.75rem; display: grid; gap: 0.75rem; }
input, .records > div { width: 100%; min-width: 0; padding: 0.75rem; border-radius: 0.5rem; color: var(--eli-color-text-primary); background: var(--eli-color-bg-card); box-sizing: border-box; }
input::placeholder { color: var(--eli-color-text-regular); opacity: 0.8; }
.inverse .records > div { background: #243049; color: white; }
</style>

<style scoped src="./example.css"></style>
