# 荣煤宝 Radio 单选框

基于通用 `EliRadio` / `EliRadioGroup` 的业务外观封装，统一表单选项、整行银行卡选择与煤种筛选 chip。选择值、银行卡资格、筛选字典和页面跳转仍由页面控制。

<PhonePreview
  title="荣煤宝 Radio 单选框"
  type="rongmeibao-radio"
  description="预览表单、银行卡、煤种筛选和独立受控场景；切换控件后可查看对应 SFC 源码。"
/>

## 表单选项

`EliRmbRadioGroup` 持有唯一模型，子项通过 `name` 标识选项。默认预设使用圆形勾选图标，不改变 Radio 单选语义。

```vue
<template>
  <EliRmbRadioGroup v-model="source" direction="horizontal">
    <EliRmbRadio name="引用店铺商品">引用店铺商品</EliRmbRadio>
    <EliRmbRadio name="直接输入">直接输入</EliRmbRadio>
  </EliRmbRadioGroup>
</template>

<script setup>
import { ref } from "vue";
import { EliRmbRadio, EliRmbRadioGroup } from "vue-elite-ui";

const source = ref("直接输入");
</script>
```

## 整行选项与嵌套操作

`variant="row"` 将文字放在左侧并扩大整行命中范围，适合银行卡或带说明的选项。卡号展示按钮等内部交互可以独立操作，不会触发选择；禁用原因和资格判断由页面展示。

```vue
<EliRmbRadioGroup v-model="bankId">
  <EliRmbRadio name="card-a" variant="row">
    <strong>示例银行卡</strong>
    <p>储蓄卡 · 尾号 0000</p>
    <button type="button" @click="showNumber = !showNumber">
      {{ showNumber ? "隐藏卡号" : "查看卡号" }}
    </button>
  </EliRmbRadio>
  <EliRmbRadio name="card-b" variant="row" disabled>
    另一张银行卡（不可提现原因由页面说明）
  </EliRmbRadio>
</EliRmbRadioGroup>
```

## 筛选 chip 与清空

`variant="chip"` 隐藏独立图标并使用选项块外观，仍然是单选。仅在筛选等需要“再次点击已选项清空”的场景，在组上开启 `allow-clear`；普通表单再次点击已选项保持原值。方向键选择目标项时不会意外清空。

```vue
<EliRmbRadioGroup v-model="coal" direction="horizontal" allow-clear>
  <EliRmbRadio v-for="item in coalTypes" :key="item" :name="item" variant="chip">
    {{ item }}
  </EliRmbRadio>
</EliRmbRadioGroup>
```

外部更新模型会立即反映到组内。字符串、中文和数字 `0` 都是有效选项值。独立使用时用 `v-model` 与 `name` 绑定，并可单独设置 `allow-clear`；在组内，清空策略只由 Group 控制。

## 自定义与禁用

```vue
<EliRmbRadioGroup v-model="value" :disabled="busy">
  <EliRmbRadio name="0" variant="row" :radio-props="{ shape: 'square' }">
    <span>可覆盖图标外观</span>
    <a href="/terms" @click.stop>查看规则</a>
  </EliRmbRadio>
</EliRmbRadioGroup>
```

整组禁用时，子项的 `:disabled="false"` 也不能解除禁用；已有值不会被清除。`radio-props` 仅接受 `shape`、`iconType`、`disabled`、`labelDisabled`、`labelPosition`、`checkedColor`、`iconSize`，不能覆盖模型、选项值或事件。也可使用 `class`、`style`、`custom-style` 和下列 CSS 变量调整样式。

`rmbRadio.variant` 可设置默认预设，组配置使用 `rmbRadioGroup`。同名参数按显式属性、受限透传、预设、全局配置的顺序取值。`class/style/id/title/data-*` 落在容器，单项的 `aria-*` 传给可聚焦控件。可通过单项引用调用 `focus()`。`chip` 下禁用文字点击会同时阻止整块切换。

## API

### Radio Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| model-value / v-model | `string \| number` | `''` | 独立模式的受控值；组内以 Group 模型为准 |
| name | `string \| number` | `''` | 选项值；数字 `0` 合法 |
| variant | `'default' \| 'row' \| 'chip'` | `'default'` | 业务布局预设 |
| allow-clear | `boolean` | `false` | 独立模式再次激活已选项时清空；组内由 Group 控制 |
| disabled | `boolean` | `false` | 禁止交互，不清除已选值 |
| label-disabled | `boolean` | `false` | 文字区域不切换，仅控制图标可切换 |
| label-position | `'left' \| 'right'` | 随预设 | `chip` 下不显示独立图标，此参数无效 |
| checked-color | `string` | 荣煤宝品牌色 | 选中颜色 |
| icon-size | `string` | `'1.125rem'` | 图标尺寸；`chip` 下无效 |
| radio-props | `object` | `{}` | 有界底层外观覆盖，见上文 |
| custom-style | `string \| object` | `''` | 根节点样式与 CSS 变量覆盖 |

### RadioGroup Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| model-value / v-model | `string \| number` | `''` | 当前选项值 |
| direction | `'horizontal' \| 'vertical'` | `'vertical'` | 排列方向 |
| disabled | `boolean` | `false` | 禁用全部子项，保留已有选择 |
| allow-clear | `boolean` | `false` | 是否允许重复激活当前项来清空 |
| custom-style | `string \| object` | `''` | 组容器样式 |

### Events 与插槽

独立 Radio 发出 `update:modelValue(value)`、`change(value)` 和 `click(event)`；组模式的模型更新与 `change(value)` 由 RadioGroup 各发一次，子项仍发 `click(event)`。Radio 提供默认文字插槽及 `icon({ checked, disabled })` 插槽；RadioGroup 提供默认插槽。

### CSS Variables

| 变量 | 用途 |
| --- | --- |
| `--eli-rmb-choice-border-color` | 选择图标边框 |
| `--eli-rmb-choice-label-color` | 选项文字 |
| `--eli-rmb-choice-chip-bg` | 未选 chip 背景 |
| `--eli-rmb-choice-chip-checked-bg` | 已选 chip 背景 |
| `--eli-radio-chip-radius` | chip 圆角 |
| `--eli-radio-chip-min-height` | chip 最小高度 |
| `--eli-radio-chip-padding` | chip 内边距 |

## 业务边界与组件源码

组组件只管理单选模型与键盘焦点。筛选规则、数据请求、银行卡查看操作、禁用原因及路由由使用页面实现。本组件面向 Web/Capacitor，不直接替换 uni-app/uView 组件。

基础交互由 `EliRadio` 实现，荣煤宝层只映射预设与样式：

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-radio/eli-rmb-radio.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-radio/rmb-radio-presets.js

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-radio-group/eli-rmb-radio-group.vue
