# Navigation Bar 顶部导航栏

用于移动端页面顶部区域，支持状态栏占位、标题、副标题、返回按钮、右侧操作和横向标签导航。

<PhonePreview
  title="Navigation Bar 顶部导航栏"
  type="navigation-bar"
  description="在手机界面中预览标题、返回、右侧操作、状态栏占位和标签导航，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

默认保留状态栏高度；组件自身只占位，不渲染时间、电量等系统信息，这段高度交由宿主页面的系统状态栏填充（预览中由手机外壳的状态栏代为呈现）。

顶部导航容器按设计稿标注为 `750 x 176rpx`，组件默认折算为 `100%` 宽度和 `5.5rem` 总高度（转换基准：32rpx = 1rem）。标题固定为 `1rem`（32rpx），说明文字为 `0.625rem`（20rpx），强调色使用 `#D81F06`。

`title-align` 默认为 `auto`：无返回按钮时标题靠左并留出 `0.75rem`（24rpx）左边距，有返回按钮时标题居中。

```vue
<template>
  <eli-navigation-bar
    title="标题"
    title-align="left"
    :actions="['favorite', 'collect', 'more']"
  />
</template>
```

## 副标题

```vue
<template>
  <eli-navigation-bar
    title="标题"
    subtitle="说明文字"
    title-align="left"
    :actions="['favorite', 'collect', 'more']"
  />
</template>
```

## 返回与居中标题

```vue
<template>
  <eli-navigation-bar
    title="标题"
    show-back
    :actions="['favorite', 'collect']"
    @back="goBack"
  />
</template>

<script setup>
function goBack() {
  history.back();
}
</script>
```

## 标题下拉

通过 `title-arrow` 显示标题旁的下拉箭头，点击时触发 `title-click`。

```vue
<template>
  <eli-navigation-bar
    title="标题"
    title-arrow
    show-back
    :actions="['favorite', 'collect']"
    @title-click="openMenu"
  />
</template>

<script setup>
function openMenu() {
  console.log("打开标题菜单");
}
</script>
```

## 右侧文字操作

```vue
<template>
  <eli-navigation-bar
    title="标题"
    title-arrow
    show-back
    :actions="[{ type: 'text', text: '编辑', key: 'edit' }]"
    @action-click="handleAction"
  />
</template>

<script setup>
function handleAction(action) {
  console.log(action);
}
</script>
```

## 标签导航

`tabs` 支持字符串数组，也支持 `{ label, value, disabled }` 对象数组。标签栏支持横向滚动，滚动条默认隐藏；点击标签时会自动滚动让其居中显示。

```vue
<template>
  <eli-navigation-bar
    title="标题"
    show-back
    :tabs="tabs"
    v-model:active-tab="activeTab"
  />
</template>

<script setup>
import { ref } from "vue";

const activeTab = ref("selected");
const tabs = [
  { label: "已选", value: "selected" },
  { label: "未选", value: "todo-1" },
  { label: "未选", value: "todo-2" },
  { label: "未选", value: "todo-3" },
  { label: "未选", value: "todo-4" },
  { label: "未选", value: "todo-5" },
  { label: "未选", value: "todo-6" },
  { label: "未选", value: "todo-7" },
];
</script>
```

## 下划线标签

```vue
<template>
  <eli-navigation-bar
    title="标题"
    :status-bar-height="'1.75rem'"
    tab-style="underline"
    :tabs="['未选', '已选', '未选', '未选']"
    active-tab="已选"
  />
</template>
```

## 标签尾部追加内容

标签栏默认支持横向滚动。使用 `tabs-extra` 插槽可在标签栏右侧追加固定内容（如展开按钮）；该区域位于滚动区外，横向滚动标签时仍然可见。

```vue
<template>
  <eli-navigation-bar
    title="标题"
    :tabs="tabs"
    v-model:active-tab="activeTab"
  >
    <template #tabs-extra>
      <button type="button" class="nav-tabs-more" aria-label="更多标签" @click="expand">
        展开
      </button>
    </template>
  </eli-navigation-bar>
</template>

<script setup>
import { ref } from "vue";

const activeTab = ref("selected");
const tabs = [
  { label: "已选", value: "selected" },
  { label: "未选", value: "todo-1" },
  { label: "未选", value: "todo-2" },
  { label: "未选", value: "todo-3" },
  { label: "未选", value: "todo-4" },
  { label: "未选", value: "todo-5" },
];

function expand() {
  console.log("展开更多标签");
}
</script>

<style scoped>
.nav-tabs-more {
  flex: none;
  padding: 0 0.75rem;
  background: var(--eli-navigation-bar-bg);
  color: var(--eli-navigation-bar-accent-color);
}
</style>
```

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| title | 标题文本 | `string` | - |
| subtitle | 说明文字 | `string` | - |
| show-back | 是否显示返回按钮 | `boolean` | `false` |
| back-text | 返回按钮无障碍文案 | `string` | `'返回'` |
| title-align | 标题对齐方式；`auto` 时无返回靠左，有返回居中 | `'auto' \| 'left' \| 'center'` | `'auto'` |
| title-arrow | 是否显示标题下拉箭头 | `boolean` | `false` |
| actions | 右侧操作项 | `Array<string \| object>` | `[]` |
| tabs | 标签导航项 | `Array<string \| object>` | `[]` |
| active-tab | 当前选中标签值 | `string \| number` | 首项 |
| tab-style | 标签选中样式 | `'pill' \| 'underline'` | `'pill'` |
| status-bar | 是否保留状态栏高度 | `boolean` | `true` |
| status-bar-height | 状态栏占位高度 | `string \| number` | `'2.75rem'` |
| border | 是否显示底部分割线 | `boolean` | `false` |
| custom-style | 自定义样式 | `string \| object` | - |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| back | 点击返回按钮 | `event` |
| title-click | 点击标题箭头 | `event` |
| action-click | 点击右侧操作项 | `action, event` |
| update:activeTab | 标签选中值变化 | `value` |
| tab-click | 点击标签 | `tab` |

### Slots

| 名称 | 说明 |
| --- | --- |
| title | 自定义标题 |
| subtitle | 自定义说明文字 |
| left | 自定义左侧内容 |
| back | 自定义返回图标 |
| right | 自定义右侧完整内容 |
| action | 自定义单个图标操作内容 |
| tabs-extra | 标签栏右侧固定内容，不随标签横向滚动 |
