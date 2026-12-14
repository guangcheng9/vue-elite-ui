<script setup>
import { EliRmbTag } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const { state } = defineProps({ state: { type: Object, required: true } })
const examples = [
  ['default', '动力煤'], ['merchant-self', '自营'], ['merchant-trust', '诚信商家'],
  ['merchant-attribute', '源头煤矿'], ['brand-solid', '待执行'],
  ['brand-soft', '含税'], ['brand-outline', '置顶'], ['info-soft', '常用货名'],
]
</script>

<template>
  <section data-rmb-demo="tag">
    <template v-if="state.activeScene === 'history'">
      <strong>常用货名</strong>
      <EliRmbTag v-if="state.visible" variant="info-soft" clickable closeable ellipsis max-width="12rem"
        :size="state.size" :plain="state.plain" :round="state.custom"
        @click="state.notice = '已选择常用货名'"
        @close="state.visible = false; state.notice = '已移除常用货名'">
        示例洗选优质低硫动力块煤名称
      </EliRmbTag>
      <button v-else type="button" @click="state.visible = true; state.notice = ''">恢复标签</button>
      <output>{{ state.notice || '点击正文选择货名，点击右侧按钮移除。' }}</output>
    </template>
    <template v-else>
      <strong>身份、属性与状态</strong>
      <div class="actions">
        <EliRmbTag v-for="[variant, text] in examples" :key="variant" :variant="variant" :text="text"
          :plain="state.plain" :size="state.size" :round="state.custom" />
      </div>
      <small>页面根据商家身份、结算方式和执行时间选择要显示的标签。</small>
    </template>
  </section>
</template>

<style scoped src="./example.css"></style>
