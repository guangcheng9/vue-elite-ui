# DropdownItem 下拉筛选项

放在 [DropdownMenu](./dropdown-menu) 内使用。单选点选即生效，多选和自定义面板在点击确定时提交。点击重置只修改面板内的草稿。

<PhonePreview type="dropdown-item" title="DropdownItem 筛选项" description="选择结算方式和车型，再切换到重量范围。移动滑块后按 Esc 放弃修改，或点确定更新生效值。" />

## 自定义最低重量

`title` 插槽读取已提交的值。面板用 `setValue` 更新草稿，组件自带重置和确定按钮。打开时和外部重新赋值时，组件会用 `v-model` 覆盖草稿。

```vue
<script setup>
import { ref } from 'vue'
import { EliDropdownMenu, EliDropdownItem } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const weight = ref(0)
</script>

<template>
  <EliDropdownMenu>
    <EliDropdownItem v-model="weight" name="weight" title="重量" :reset-value="0">
      <template #title="{ value }">{{ value ? `${value} 吨及以上` : '不限重量' }}</template>
      <template #default="{ draft, setValue }">
        <label>最低重量 {{ draft }} 吨
          <input type="range" min="0" max="40" :value="draft" @input="setValue(Number($event.target.value))" />
        </label>
      </template>
    </EliDropdownItem>
  </EliDropdownMenu>
</template>
```

## API

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `v-model` | String / Number / Array | 单选传字符串或数字，多选传值数组。数字 `0` 是有效值 |
| `name` | String / Number | 菜单事件中的标识，默认取 `title` |
| `title` | String | 无匹配选项时的标题，未设置时显示“请选择”。多选时追加已选数量 |
| `options` | Array，`[]` | 字符串、有限数字或 `{ label, value, disabled }`。`value` 应唯一，匹配时区分数字与字符串 |
| `multiple` | Boolean，`false` | 开启多选，点击已选项可取消 |
| `resetValue` | String / Number / Array | 重置时的草稿值，多选默认 `[]`，其余默认 `undefined` |
| `disabled` | Boolean，`false` | 禁用当前项，支持[全局配置](../guide/config#列表浏览默认配置)。菜单禁用时所有项均禁用 |
| `customStyle` | String / Object | 筛选项根元素样式 |

| 事件、插槽与实例 | 说明 |
| --- | --- |
| `update:modelValue(value)`、`change(value)` | 提交时依次触发，外部赋值和未确认的修改不会触发 |
| `reset(draft)` | 重置后通知草稿值 |
| `title` 插槽 | `{ value, open }`，放在触发按钮内，避免再嵌套按钮 |
| 默认插槽 | `{ draft, setValue, reset, confirm, close }`，替换选项区。调用 `close()` 放弃修改 |
| `ref.open()` / `ref.close()` | 展开或收起当前面板 |

在触发按钮上按 Enter、空格或 ↓ 展开。内置选项支持 ↑、↓、Home、End 和 Tab，跳过禁用项。Esc 收起。自定义面板保留内部控件的方向键行为。

`--eli-dropdown-panel-max-height` 控制选项区最大高度，默认 `16rem`。`--eli-dropdown-active-color` 控制高亮色，默认 `var(--eli-color-primary)`。
