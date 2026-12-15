<template>
  <section data-eli-example="cell">
    <div v-if="state.activeScene === 'address'" class="address">
      <EliCell title="收货地址" value="切换" is-link :disabled="state.disabled" :border="false"
        :description="state.alternate ? '晋中市榆次区汇通路 18 号，西门收货区' : '太原市小店区龙城大街 86 号，物流园 3 号库东侧卸货口'"
        @click="state.alternate = !state.alternate">
        <template #icon>
          <svg width="1.25rem" height="1.25rem" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" />
          </svg>
        </template>
      </EliCell>
    </div>
    <EliCell v-else title="到货提醒" description="运单到达时通知我" :border="false">
      <template #value>
        <EliSwitch v-model="state.notify" aria-label="到货提醒" :disabled="state.disabled" />
      </template>
    </EliCell>
    <output v-if="state.activeScene === 'address'">当前收货点 · {{ state.alternate ? '晋中西门' : '太原三号库' }}</output>
    <output v-else>到货提醒已{{ state.notify ? '开启' : '关闭' }}</output>
  </section>
</template>
<script setup>
import { EliCell, EliSwitch } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="cell"] { padding: 0; background: transparent; }
[data-eli-example="cell"] > output { padding-inline: 1rem; }
</style>
