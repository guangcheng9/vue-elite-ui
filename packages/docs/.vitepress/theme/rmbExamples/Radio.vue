<script setup>
import { EliRmbRadio, EliRmbRadioGroup } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const { state } = defineProps({ state: { type: Object, required: true } })
</script>

<template>
  <section data-rmb-demo="radio">
    <template v-if="state.activeScene === 'bank'">
      <strong>选择收款银行卡</strong>
      <EliRmbRadioGroup v-model="state.bank" :disabled="state.disabled" aria-label="收款银行卡">
        <EliRmbRadio name="card-a" variant="row">
          示例银行卡 · {{ state.showNumber ? '0000 0000' : '**** 0000' }}
          <br />
          <button type="button" @click="state.showNumber = !state.showNumber">
            {{ state.showNumber ? '隐藏卡号' : '查看卡号' }}
          </button>
        </EliRmbRadio>
        <EliRmbRadio name="card-b" variant="row">示例银行卡 · 尾号 1234</EliRmbRadio>
        <EliRmbRadio name="card-c" variant="row" disabled>示例银行卡 · 尾号 5678</EliRmbRadio>
      </EliRmbRadioGroup>
      <small>尾号 5678 的银行卡暂不支持提现。</small>
      <output>当前卡片 {{ state.bank }}</output>
    </template>
    <template v-else-if="state.activeScene === 'filter'">
      <strong>煤种筛选</strong>
      <EliRmbRadioGroup v-model="state.coal" direction="horizontal" allow-clear :disabled="state.disabled" aria-label="煤种">
        <EliRmbRadio v-for="coal in ['块煤', '籽煤', '原煤']" :key="coal" variant="chip" :name="coal">{{ coal }}</EliRmbRadio>
      </EliRmbRadioGroup>
      <output>当前煤种 {{ state.coal || '不限' }}</output>
      <small>再次选择同一煤种可清空筛选。</small>
      <button type="button" @click="state.coal = '原煤'">外部改为原煤</button>
    </template>
    <template v-else-if="state.activeScene === 'standalone'">
      <strong>独立单选</strong>
      <EliRmbRadio v-model="state.standalone" :name="0" allow-clear :disabled="state.disabled">
        数字 0 是合法值
        <template v-if="state.customIcon" #icon="{ checked }">
          <span aria-hidden="true">{{ checked ? '✓' : '○' }}</span>
        </template>
      </EliRmbRadio>
      <output>当前值 {{ JSON.stringify(state.standalone) }}</output>
      <button type="button" @click="state.standalone = ''">外部清空</button>
      <button type="button" @click="state.standalone = 0">外部选中 0</button>
    </template>
    <template v-else>
      <strong>发货计划 · 商品来源</strong>
      <EliRmbRadioGroup v-model="state.value" :direction="state.direction" :disabled="state.disabled" aria-label="商品来源">
        <EliRmbRadio name="引用店铺商品" :disabled="false">引用店铺商品</EliRmbRadio>
        <EliRmbRadio name="直接输入">直接输入</EliRmbRadio>
      </EliRmbRadioGroup>
      <output>当前来源 {{ state.value }}</output>
      <button type="button" @click="state.value = '引用店铺商品'">外部改为引用店铺商品</button>
    </template>
  </section>
</template>

<style scoped src="./example.css"></style>
