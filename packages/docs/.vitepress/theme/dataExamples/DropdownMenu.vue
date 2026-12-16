<template>
  <section data-eli-example="dropdown-menu">
    <template v-if="full">
      <EliSearch v-model="state.keyword" placeholder="输入运单号" aria-label="搜索运单" :disabled="state.disabled"
        @search="value => state.submitted = value.trim()" @clear="state.submitted = ''" />
      <EliTabs v-model="state.status" :tabs="['全部', '待发货', '运输中']" label="运单状态" :disabled="state.disabled" />
      <EliCityPicker v-model="state.city" :data="cities" :levels="1" placeholder="全部始发地" title="始发地"
        :disabled="state.disabled" :searchable="false" />
    </template>
    <EliDropdownMenu label="运单筛选" :disabled="state.disabled" :close-on-click-outside="state.closeOnClickOutside">
      <EliDropdownItem v-model="state.sort" name="sort" title="排序" :options="sorts" />
      <EliDropdownItem v-model="state.cargo" name="cargo" title="货品" multiple :options="goods" />
    </EliDropdownMenu>
    <div class="summary">
      <output>共 {{ rows.length }} 条运单</output>
      <button type="button" :disabled="state.disabled" @click="clear">清除筛选</button>
    </div>
    <EliList v-model:page="state.page" :data="rows" :query="query" :page-size="3" pagination="client"
      :disabled="state.disabled" empty-text="没有匹配的运单">
      <template #default="{ item }">
        <div class="shipment"><strong>{{ item.origin }} → {{ item.destination }}</strong><span>{{ item.tons }} 吨</span>
          <small>{{ item.id }} · {{ item.cargo }} · {{ item.status }}</small>
        </div>
      </template>
    </EliList>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import { EliSearch, EliTabs, EliCityPicker, EliDropdownMenu, EliDropdownItem, EliList } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const full = computed(() => state.activeScene === 'orders')
const origins = ['太原', '大同', '晋中']
const cities = origins.map(label => ({ label, value: label }))
const goods = ['精煤', '原煤', '焦炭']
const sorts = [{ label: '默认排序', value: 0 }, { label: '重量优先', value: 1 }]
const orders = [27, 33, 30, 35, 28, 32, 36].map((tons, i) => ({
  id: `YD-${1206 + i}`, tons, origin: origins[i % 3], destination: i % 2 ? '长治' : '临汾',
  cargo: goods[Math.floor(i / 2) % 3], status: i % 2 ? '运输中' : '待发货',
}))
const query = computed(() => ({ sort: state.sort, cargo: state.cargo,
  ...(full.value && { city: state.city[0], keyword: state.submitted, status: state.status }),
}))
const rows = computed(() => {
  const { city, keyword, status, cargo, sort } = query.value
  const matches = orders.filter(row => (!city || row.origin === city) && (!keyword || row.id.includes(keyword))
    && (!status || status === '全部' || status === row.status) && (!cargo.length || cargo.includes(row.cargo)))
  return sort === 1 ? matches.sort((a, b) => b.tons - a.tons) : matches
})
function clear() {
  Object.assign(state, { keyword: '', submitted: '', status: '全部', city: [], sort: 0, cargo: [], page: 1 })
}
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="dropdown-menu"] { gap: .5rem; padding: .75rem; }
.summary, .shipment { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .25rem; }
.summary button { color: var(--eli-color-primary); background: none; border: 0; padding: .5rem 0; cursor: pointer; font-size: .8125rem; }
.shipment { padding-block: .625rem; }
.shipment small { flex-basis: 100%; }
.shipment span { font-variant-numeric: tabular-nums; }
</style>
