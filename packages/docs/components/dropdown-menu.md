# DropdownMenu 下拉筛选菜单

将多个 [DropdownItem](./dropdown-item) 排成一行。同一组只展开一个面板，切换筛选项会放弃上一项未确认的修改。

<PhonePreview type="dropdown-menu" title="DropdownMenu 运单筛选" description="翻到第 2 页，选择货品并确定，列表会回到首页。也可以按运单号搜索、切换状态或选择始发地。" />

## 组合筛选和分页

先筛选完整数组，再交给 [List](./list) 做前端分页。将生效的条件传给 `query`，列表就能在条件改变时回到第 1 页。后端分页时可把同一份 `query` 传给 `pagination="server"` 的列表。

```vue
<script setup>
import { computed, ref } from 'vue'
import { EliDropdownMenu, EliDropdownItem, EliList } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const sort = ref(0)
const types = ref([])
const orders = [{ id: 1, cargo: '精煤', tons: 28 }, { id: 2, cargo: '原煤', tons: 35 }]
const rows = computed(() => {
  const result = orders.filter(row => !types.value.length || types.value.includes(row.cargo))
  return sort.value === 1 ? result.sort((a, b) => b.tons - a.tons) : result
})
</script>

<template>
  <EliDropdownMenu label="运单筛选">
    <EliDropdownItem name="sort" v-model="sort"
      :options="[{ label: '默认排序', value: 0 }, { label: '重量优先', value: 1 }]" />
    <EliDropdownItem name="cargo" title="货品" v-model="types" multiple :options="['精煤', '原煤']" />
  </EliDropdownMenu>
  <EliList pagination="client" :page-size="1" :query="{ sort, types }" :data="rows" v-slot="{ item }">
    {{ item.cargo }} · {{ item.tons }} 吨
  </EliList>
</template>
```

## API

| 属性 | 类型与默认值 | 用途 |
| --- | --- | --- |
| `label` | String，`筛选` | 整组的无障碍名称 |
| `disabled` | Boolean，`false` | 禁用整组并关闭已展开的面板 |
| `closeOnClickOutside` | Boolean，`true` | 点击菜单外部时收起 |
| `customStyle` | String / Object | 菜单根元素样式 |

| 事件、插槽与实例 | 说明 |
| --- | --- |
| `open(name)` | 展开时触发，名称取筛选项的 `name`，未传时取 `title` |
| `close(name, reason)` | 关闭原因包括 `trigger`、`select`、`switch`、`escape`、`outside`、`disabled`、`unmount` 和 `programmatic` |
| 默认插槽 | 放置筛选项，可读取 `{ active, close }` |
| `ref.active` / `ref.close()` | 读取当前展开项名称或关闭面板。关闭时 `active` 为 `undefined`，建议为各项提供唯一名称 |

面板在菜单下方展开，宽度与菜单相同。父容器的 `overflow: hidden` 可能裁剪面板。按 Esc 或确认后焦点回到当前触发按钮。外部点击关闭时保留点击目标的焦点。

`disabled` 和 `closeOnClickOutside` 支持[全局配置](../guide/config#列表浏览默认配置)。通过 `--eli-dropdown-height` 调整按钮最小高度，默认 `2.75rem`。面板变量见 [DropdownItem](./dropdown-item)。
