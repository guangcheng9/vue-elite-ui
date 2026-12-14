# 荣煤宝 Checkbox 复选框

基于通用 `EliCheckbox` / `EliCheckboxGroup` 的业务外观封装，覆盖协议确认、结算清单、说明型整行选择和筛选 chip。组件只提供选择交互，不判断支付资格、提交协议或保存筛选条件。

<PhonePreview
  title="荣煤宝 Checkbox 复选框"
  type="rongmeibao-checkbox"
  description="预览协议、结算全选、草稿筛选和禁用状态；可查看与当前场景同步的 SFC 源码。"
/>

## 协议确认

独立 Checkbox 使用布尔值模型。协议链接由父页面处理，点击链接不应改变勾选状态。

```vue
<EliRmbCheckbox v-model="agreed">
  我已阅读并同意
  <a href="/agreement" @click.stop>平台服务协议</a>
</EliRmbCheckbox>
```

## 多选与筛选 chip

`EliRmbCheckboxGroup` 使用字符串或数字 ID 数组受控，组件发出新数组，不原地修改父级数组。`variant="chip"` 只改变外观，不把多选变为单选。

```vue
<EliRmbCheckboxGroup v-model="selected" direction="horizontal">
  <EliRmbCheckbox v-for="item in coalTypes" :key="item.id" :name="item.id" variant="chip">
    {{ item.label }}
  </EliRmbCheckbox>
</EliRmbCheckboxGroup>
```

页面若提供“取消”与“确认”流程，应把弹层草稿和已提交的筛选值分开：打开时复制已提交值，取消时丢弃草稿，确认时才提交。组件不会把弹层显隐或确认对象混作 CheckboxGroup 的数组模型。

## 全选与半选

半选是展示状态，由页面按完整数据集计算；它不代表第三种模型值。全选项可独立使用布尔模型，再由页面一次性更新整个可选数据集合。列表折叠时，全选计算仍应依据完整数据，而非仅当前可见行。

```vue
<EliRmbCheckbox
  :model-value="allSelected"
  :indeterminate="partiallySelected"
  @update:model-value="toggleAll"
>
  全选运单（包括折叠项）
</EliRmbCheckbox>

<EliRmbCheckboxGroup v-model="selectedIds">
  <EliRmbCheckbox v-for="item in allWaybills" :key="item.id" :name="item.id" variant="row">
    {{ item.label }}
  </EliRmbCheckbox>
</EliRmbCheckboxGroup>
```

业务需要保留忙碌或不可操作项时，由页面在 `toggleAll` 中明确是否保留其已有 ID；禁用只阻止该组件本身交互，不会自动删除已选值。`indeterminate` 使用 `aria-checked="mixed"` 传达半选语义。

## 外观覆盖

Checkbox 默认使用圆形勾选；`shape="square"` 可切换为方形，`variant="row"` 提供左侧文字和整行命中，`variant="chip"` 隐藏独立图标。禁用的组和子项都会保留当前模型。

```vue
<EliRmbCheckboxGroup v-model="preferences" :disabled="busy">
  <EliRmbCheckbox name="local" variant="row" shape="square">
    本地货源
  </EliRmbCheckbox>
  <EliRmbCheckbox name="trusted" variant="chip" :checkbox-props="{ checkedColor: '#a42a18' }">
    诚信商家
  </EliRmbCheckbox>
</EliRmbCheckboxGroup>
```

`checkbox-props` 仅允许 `shape`、`disabled`、`labelDisabled`、`labelPosition`、`checkedColor`、`iconSize`，不能覆盖模型、选项值或事件。还可用 `class`、`style`、`custom-style` 和 CSS 变量覆盖外观。

`rmbCheckbox.variant` 可设置默认预设，组配置使用 `rmbCheckboxGroup`。同名参数按显式属性、受限透传、预设、全局配置的顺序取值。`class/style/id/title/data-*` 落在容器，单项的 `aria-*` 传给可聚焦控件。可通过单项引用调用 `focus()`。`chip` 下禁用文字点击会同时阻止整块切换。

## API

### Checkbox Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| model-value / v-model | `boolean` | `false` | 独立模式的受控值；组内以 Group 模型为准 |
| name | `string \| number` | `''` | 组内选项 ID；数字 `0` 合法 |
| variant | `'default' \| 'row' \| 'chip'` | `'default'` | 业务布局预设 |
| shape | `'square' \| 'round'` | `'round'` | 荣煤宝默认圆形勾选 |
| indeterminate | `boolean` | `false` | 半选展示状态，不增加模型值 |
| disabled | `boolean` | `false` | 禁止交互，不清除已选值 |
| label-disabled | `boolean` | `false` | 文字区域不切换，仅控制图标可切换 |
| label-position | `'left' \| 'right'` | 随预设 | `chip` 下无独立图标，此参数无效 |
| checked-color | `string` | 荣煤宝品牌色 | 选中颜色 |
| icon-size | `string` | `'1.125rem'` | 图标尺寸；`chip` 下无效 |
| checkbox-props | `object` | `{}` | 有界底层外观覆盖，见上文 |
| custom-style | `string \| object` | `''` | 根节点样式与变量覆盖 |

### CheckboxGroup Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| model-value / v-model | `Array<string \| number>` | `[]` | 当前选中的 ID 数组 |
| direction | `'horizontal' \| 'vertical'` | `'vertical'` | 排列方向 |
| disabled | `boolean` | `false` | 禁用全部子项，保留已有选择 |
| custom-style | `string \| object` | `''` | 组容器样式 |

### Events 与插槽

独立 Checkbox 发出 `update:modelValue(value)`、`change(value)` 和 `click(event)`；组模式的数组更新与 `change(array)` 由 CheckboxGroup 各发一次，子项仍发 `click(event)`。Checkbox 提供默认文字插槽及 `icon({ checked, disabled, indeterminate })` 插槽；CheckboxGroup 提供默认插槽。

### CSS Variables

| 变量 | 用途 |
| --- | --- |
| `--eli-rmb-choice-border-color` | 选择图标边框 |
| `--eli-rmb-choice-label-color` | 选项文字 |
| `--eli-rmb-choice-chip-bg` | 未选 chip 背景 |
| `--eli-rmb-choice-chip-checked-bg` | 已选 chip 背景 |
| `--eli-checkbox-chip-radius` | chip 圆角 |
| `--eli-checkbox-chip-min-height` | chip 最小高度 |
| `--eli-checkbox-chip-padding` | chip 内边距 |

## 业务边界与组件源码

结算金额、支付资格、禁用理由、全选范围、筛选草稿和最终提交均由页面管理。组件只报告用户交互和当前选择，不请求业务接口。本组件面向 Web/Capacitor，不直接替换 uni-app/uView 组件。

基础交互由 `EliCheckbox` 实现，荣煤宝层只映射预设与样式：

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-checkbox/eli-rmb-checkbox.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-checkbox/rmb-checkbox-presets.js

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-checkbox-group/eli-rmb-checkbox-group.vue
