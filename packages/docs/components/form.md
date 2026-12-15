# Form 表单

统一校验已挂载的具名 [FormItem](./form-item)，将通过校验的数据交回页面。示例仅在浏览器中模拟提交，附件不会发往服务器。

<PhonePreview type="form" title="Form 发货表单" description="先直接提交，再填写联系人并选择结算方式。地区和日期已回填，可重新选择。切换到附件重试后添加文件，检查上传失败时的提示。" />

## 录入与提交

```vue
<script setup>
import { reactive, ref } from 'vue'
import { EliForm, EliFormItem, EliInput, EliPicker, EliButton } from 'vue-elite-ui'
const form = ref(null)
const model = reactive({ contact: '', payment: '' })
const rules = {
  contact: [
    { required: true, message: '请填写联系人' },
    { pattern: /^.{2,20}$/u, message: '姓名需为 2 至 20 个字' },
  ],
  payment: { required: true, message: '请选择结算方式' },
}
const methods = [{ label: '现结', value: 0 }, { label: '月结', value: 1 }]
const notice = ref('')
function submit(values) { notice.value = `已确认联系人 ${values.contact}` }
function failed(errors) { notice.value = `请检查 ${errors.length} 个字段` }
</script>
<template>
  <EliForm ref="form" :model="model" :rules="rules" @submit="submit" @failed="failed">
    <EliFormItem v-slot="{ attrs }" name="contact" label="联系人">
      <EliInput v-model="model.contact" v-bind="attrs" clearable />
    </EliFormItem>
    <EliFormItem name="payment" label="结算方式">
      <EliPicker v-model="model.payment" :data="methods" />
    </EliFormItem>
    <EliButton @click="form.clearValidate()">清除提示</EliButton>
    <EliButton type="primary" native-type="submit">确认提交</EliButton>
    <output>{{ notice }}</output>
  </EliForm>
</template>
```

表单使用原生 `form`，阻止默认跳转并关闭浏览器自带的校验提示。请勿嵌套表单。[Button](./button) 的 `type` 控制外观，原生类型默认为 `button`。原来依赖按钮自动提交的页面需要加上 `native-type="submit"`。重置业务数据时应修改页面模型，再调用 `clearValidate()`。

## 规则与异步校验

每个字段可用一个规则对象或规则数组。先检查必填，然后按数组顺序执行格式检查与自定义校验，每个字段显示首条错误。不同字段并行校验。

| 规则 | 行为 |
| --- | --- |
| `required` | 拦截 `null`、`undefined`、空字符串、纯空白和空数组。数字 `0` 与布尔值 `false` 均有效 |
| `pattern` | 正则表达式，检查非空值的字符串形式。可选字段留空时跳过此项 |
| `validator(value, model)` | 同步或异步执行，空值也会调用。返回 `false` 使用规则消息，返回非空字符串直接显示，返回 `true` 或不返回值即通过 |
| `message` | 必填、正则或自定义校验失败时的文案。抛出错误或 Promise 拒绝时优先使用规则消息，再取异常消息 |

```js
const rules = {
  code: { async validator(value) {
    if (!value) return
    const response = await fetch('/api/orders/available?code=' + encodeURIComponent(value))
    if (!response.ok) return '查询失败，请稍后重试'
    if (!(await response.json()).available) return '运单号已存在'
  } },
  files: { validator() {
    const { uploading, failed } = upload.value.getStatus()
    if (uploading) return '请等待附件上传完成'
    if (failed) return '请重试或移除失败的附件'
  } },
}
```

`upload` 是 [Upload](./upload) 的组件引用。模型仅包含上传成功的文件，提交前还应检查队列状态。示例在队列变化时调用 `clearValidate('files')`，附件和临时地址不会写入预览源码。

## API

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `model` | 对象，必填 | 页面持有的响应式模型。字段名按平级键读取，不解析嵌套路径 |
| `rules` | 对象，默认 `{}` | 按字段名配置规则，每个具名字段使用唯一名称 |
| `focusOnError` | 布尔值，默认 `true` | 失败后聚焦并滚动至第一个错误字段。没有可操作控件时聚焦字段组 |
| `customStyle` | 对象或字符串 | 外层样式。`--eli-form-gap` 控制字段间距 |

| 方法或事件 | 说明 |
| --- | --- |
| `validate()` | 返回 `Promise<boolean>`，仅校验和显示结果，不触发提交事件。通过时为 `true`，失败、提交校验进行中或结果失效时为 `false` |
| `clearValidate(name?)` | 清除指定字段或全部字段的规则错误，保留模型和外部 `error` |
| `submit(model)` | 原生提交且校验通过时触发，参数为页面的模型引用 |
| `failed(errors)` | 原生提交且校验失败时触发，错误按页面顺序组成 `[{ name, message }]` |

默认插槽放置表单项与操作按钮。字段编辑后清除该字段的规则错误，下次提交或手动调用 `validate()` 时重新校验。动态移除的字段不再参与校验，禁用控件仍保留所在字段的规则。

校验期间重复提交会被忽略。修改模型、更新规则、清除错误或增删字段使旧校验失效，不再触发提交或失败事件。页面负责业务请求期间的按钮加载状态和防重复提交。
