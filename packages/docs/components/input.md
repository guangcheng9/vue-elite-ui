# Input 输入框

用于单行文本、电话和密码。运单号、金额等字段可通过 `inputmode` 提示移动键盘，保留前导零和输入中的小数点。

<PhonePreview type="input" title="Input 输入框" description="清空或回填运单号，切换到带单位的输入框，也可以试试只读与禁用。" />

## 运单号与重量

```vue
<script setup>
import { ref } from 'vue'
import { EliInput } from 'vue-elite-ui'
const order = ref('001206')
const weight = ref('32.5')
</script>
<template>
  <label for="order">运单号</label>
  <EliInput id="order" v-model="order" name="order" inputmode="numeric" clearable :maxlength="16" />
  <EliInput v-model="weight" aria-label="装车重量" placeholder="请输入重量" inputmode="decimal">
    <template #prefix>净重</template>
    <template #suffix>吨</template>
  </EliInput>
</template>
```

`v-model` 接收字符串。中文选词期间保留编辑内容，选词结束后更新模型。输入格式和数值范围由页面校验。需要回车发起查询时使用 [Search](./search)，填写备注时使用 [Textarea](./textarea)。

## API

| 属性 | 类型和默认值 | 用途 |
| --- | --- | --- |
| `v-model` | `string`，`''` | 原始文本，外部可赋值或清空 |
| `type` | `string`，`text` | `text`、`password`、`tel`、`search`、`email`、`url` |
| `inputmode` / `placeholder` | `string`，未设置 | 键盘类型提示和空值提示 |
| `maxlength` | 非负整数或数字字符串，未设置 | 原生编辑上限，按 UTF-16 码元计数。外部赋值不截断 |
| `clearable` | `boolean`，`false` | 有值且可编辑时显示清空按钮 |
| `readonly` / `disabled` | `boolean`，`false` | 只读允许聚焦和复制，禁用禁止操作 |
| `customStyle` | 对象或字符串，未设置 | 外层样式 |

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `update:modelValue` | `value: string` | 编辑或点击清空 |
| `change` | `value: string, event: Event` | 原生控件确认编辑时，通常发生在修改后离焦 |
| `clear` | 无 | 点击清空按钮，写入空字符串后重新聚焦 |
| `focus` / `blur` | `FocusEvent` | 聚焦或离焦 |

`prefix` 和 `suffix` 插槽放在输入区域两侧。实例方法 `focus()`、`blur()` 作用于原生控件。`id`、`name`、`autocomplete`、`aria-*` 和键盘监听器传到输入元素。`class`、`style`、`customStyle` 留在外层。

可覆盖 `--eli-input-height`、`--eli-input-radius`、`--eli-input-padding`、`--eli-input-line-height`，或设置[全局输入默认值](../guide/config#输入组件默认配置)。
