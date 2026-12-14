# Navigation Bar 顶部导航栏

用于页面顶部区域，支持标题、副标题、返回、操作、横向标签导航和任意扩展内容。固定与吸顶属于组件布局能力，路由和滚动数据由页面提供。

<PhonePreview
  title="Navigation Bar 顶部导航栏"
  type="navigation-bar"
  description="在手机界面中预览标题、返回、右侧操作、状态栏占位和标签导航，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

基础组件为兼容旧用法，默认保留 `2.75rem` 的系统占位；不渲染时间、电量等系统信息。普通 Web 页面建议显式传 `:status-bar="false"`。宿主已经处理顶部安全区时，也应关闭它。

标题行最小高度为 `2.75rem`，标题字号为 `1rem`、副标题为 `0.625rem`。副标题、自定义标题和扩展内容参与高度计算。默认 `position="static"` 随文档流布局，内部保留 relative 定位上下文。

`title-align` 默认为 `auto`：无返回按钮时标题靠左，有返回按钮时标题居中。左右操作宽度不同时，优先以等宽留白保持居中。窄屏下先收回多余留白，再省略长标题，避免遮挡操作。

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
    :tabs="['概览', '运单', '合同', '结算']"
    active-tab="运单"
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

## 固定、吸顶与动态扩展区

`position="fixed"` 固定在当前固定定位包含块顶部，默认自动生成等高占位；`sticky` 保留自身文档流并吸附所属滚动容器，不另加占位。`offset-top` 只改变吸附位置，宿主负责已有顶部区域的留白。

```vue
<template>
  <EliNavigationBar title="运单管理" show-back position="fixed" :status-bar="false"
    @back="goBack" @layout-change="layout = $event">
    <template #extend>
      <div class="search-row">
        <input v-model="keyword" aria-label="搜索运单" placeholder="车牌号或线路" />
        <button type="button" @click="search">搜索</button>
      </div>
      <p v-if="hintVisible">核对装卸货资料后签收</p>
    </template>
  </EliNavigationBar>
  <main>列表内容</main>
</template>

<script setup>
import { ref } from 'vue';
import { EliNavigationBar } from 'vue-elite-ui';
import 'vue-elite-ui/style.css';
const keyword = ref('');
const hintVisible = ref(true);
const layout = ref({ height: 0, placeholderHeight: 0 });
function goBack() { history.back(); }
function search() { console.log(keyword.value); }
</script>

<style scoped>
.search-row { display: flex; gap: 0.75rem; padding: 0.75rem 1rem; }
.search-row input { flex: 1; min-width: 0; }
</style>
```

占位使用实际总高度，包含系统占位、标题、副标题、内置标签和 `extend`。挂载后使用 `ResizeObserver` 观察尺寸；slot、字体和容器变化会重新测量。`layout-change` 的 `height/placeholderHeight` 为 CSS 像素，便于与 DOM 滚动距离比较；这属于浏览器测量反馈，组件发布样式仍使用 rem。取消占位或切换为 static/sticky 时，`placeholderHeight` 为 `0`。

SSR 阶段不读取 DOM，正常输出标题和插槽；固定占位在客户端挂载测量前为零。如需服务端首屏避免布局跳动，可先使用文档流布局，或由宿主预留已知区域。固定导航不会自动匹配任意父容器宽度；手机壳预览需由宿主建立固定定位包含块。

## 背景、前景与系统安全区

`background` 接收 CSS 背景值，支持纯色、透明、渐变；`foreground-color` 控制标题、返回图标、文字操作及副标题。未传时跟随主题变量。页面计算透明度后传入组件，组件不监听业务滚动源。

```vue
<EliNavigationBar title="行业数据" background="#131b2d" foreground-color="#ffffff"
  :status-bar="false" />
<EliNavigationBar title="企业" background="transparent"
  status-bar status-bar-height="env(safe-area-inset-top, 0rem)" />
<EliNavigationBar title="无额外系统留白" status-bar :status-bar-height="0" />
```

组件不会检测 uni-app 状态栏、注入页面栈或调用分享 API。数值尺寸沿用基础单位工具，按 16 基准转为 rem；建议直接使用带 rem 单位的字符串。`0` 与 `z-index=0` 均有效。

## 标签值与交互

对象标签使用唯一的字符串或数字 `value`，数字 `0` 有效。`v-model:active-tab` 由页面持有；未传时仅显示首项为当前项，点击仍发出更新请求，不在组件内保存第二份选择状态。删除当前项或给出无效值后，由页面决定新的活动值。禁用项不能切换；可用按钮提供键盘焦点，当前项使用 `aria-current`。

`right` 接管完整右侧内容，覆盖 `actions`；`action({ action })` 只替换图标类型动作的图形，按钮语义、禁用和点击事件仍由组件负责。`extend` 位于内置标签下方；更复杂的搜索、筛选和多排 tabs 组合可全部放入 extend，内置 tabs 留空。浮层不会被导航外壳裁切。

根 `class/style/id/aria-*/data-*` 落在 header，自动占位是独立兄弟节点；`custom-style` 同样作用于 header，调用方 `style` 最后覆盖。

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
| background | CSS 背景值 | `string` | 主题变量 |
| foreground-color | 前景色；同时作用于副标题和文字动作 | `string` | 主题变量 |
| position | static 为正常文档流，保留内部 relative；sticky 吸顶，fixed 固定 | `'static' \| 'sticky' \| 'fixed'` | `'static'` |
| placeholder | fixed 时是否生成等高占位 | `boolean` | `true` |
| offset-top | fixed/sticky 顶部偏移 | `string \| number` | `0` |
| z-index | fixed/sticky 层级；默认低于弹层 | `number` | CSS 层级变量 |
| custom-style | 自定义样式 | `string \| object` | - |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| back | 点击返回按钮 | `event` |
| title-click | 点击标题箭头 | `event` |
| action-click | 点击右侧操作项 | `action, event` |
| update:activeTab | 标签选中值变化 | `value` |
| tab-click | 点击标签 | `tab` |
| layout-change | 挂载或布局尺寸改变时；SSR 不触发 | `{ height, placeholderHeight }`，CSS 像素 |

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
| extend | 标题和内置标签下方的任意扩展内容，参与动态占位 |

### CSS 变量

| 变量 | 作用 |
| --- | --- |
| `--eli-navigation-bar-bg` / `--eli-navigation-bar-color` | 背景及默认前景 |
| `--eli-navigation-bar-action-color` | 文字动作色，默认使用 accent |
| `--eli-navigation-bar-extend-padding` | 扩展区内边距，默认 `0` |
| `--eli-navigation-bar-offset-top` / `--eli-navigation-bar-z-index` | 定位偏移与层级 |
