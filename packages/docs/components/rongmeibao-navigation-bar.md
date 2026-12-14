# 荣煤宝 Navigation Bar 顶部导航栏

`EliRmbNavigationBar` 基于 `EliNavigationBar`，承接荣煤宝的固定标题、分享/客服/帮助动作和搜索筛选扩展区。默认固定、自动占位，普通 Web 页面不增加系统留白。路由、原生能力和业务筛选由页面负责。

<PhonePreview
  title="荣煤宝顶部导航栏"
  type="rongmeibao-navigation-bar"
  description="使用真实组件预览页面与详情预设、明暗前景、搜索筛选组合、动态占位和受控标签导航。"
/>

## 页面与详情

`page` 默认不返回、标题靠左；`detail` 默认返回、标题居中。`show-back` 可独立覆盖，`title-align="auto"` 依据最终返回状态对齐。需要无返回的居中页头时，显式传 `title-align="center"`。

```vue
<template>
  <EliRmbNavigationBar variant="detail" title="运单详情" @back="goBack" />
  <main>运单内容</main>
</template>

<script setup>
import { EliRmbNavigationBar } from 'vue-elite-ui';
import 'vue-elite-ui/style.css';
function goBack() { history.back(); }
</script>
```

默认 `fixed + placeholder`；嵌入卡片或局部容器时显式使用 `position="static"`，吸顶则使用 `sticky`。static 保留正常文档流及内部定位上下文，static/sticky 都不会额外生成占位。多个导航示例不要同时固定在同一页面顶部。

## 分享、客服与帮助

动作声明与图形分离。图标动作使用 `action` 插槽，外层已有可聚焦按钮、无障碍名称和禁用语义，不要再嵌套 button。没有提供图形时显示动作文字，不会统一显示星形占位。完整自定义右侧使用 `right`。

```vue
<template>
  <EliRmbNavigationBar variant="detail" title="我的权益" :actions="actions"
    @back="goBack" @action-click="handleAction">
    <template #action="{ action }">
      <svg v-if="action.key === 'help'" aria-hidden="true" viewBox="0 0 24 24"
        style="width: 1.25rem; height: 1.25rem; fill: none; stroke: currentColor;">
        <circle cx="12" cy="12" r="9" />
        <path d="M9 9a3 3 0 1 1 5 2c-1 .5-2 1-2 3M12 16v1" />
      </svg>
    </template>
  </EliRmbNavigationBar>
</template>

<script setup>
import { EliRmbNavigationBar } from 'vue-elite-ui';
const actions = [{ key: 'help', type: 'icon', label: '权益帮助' }];
function goBack() { history.back(); }
function handleAction(action) { console.log('由页面打开帮助', action.key); }
</script>
```

组件只发出 `back/action-click`，不会读取页面栈、调用首页兜底、原生分享或客服。离开前拦截也在页面的返回处理函数中完成。

## 搜索、筛选与标签组合

`extend` 参与真实总高度和占位计算，可承载搜索、筛选、多排 tabs 或提示。复杂组合不要同时向内置 `tabs` 重复传入同一组内容。

```vue
<template>
  <EliRmbNavigationBar variant="detail" title="支付结算" :tabs="tabs"
    v-model:active-tab="activeTab" @back="goBack" @layout-change="onLayout">
    <template #extend>
      <div class="search">
        <input v-model="keyword" aria-label="搜索车牌或运单" placeholder="车牌号或运单号" />
        <button type="button" @click="search">搜索</button>
      </div>
      <p v-if="showHint">请核对运单资料后继续</p>
    </template>
    <template #tabs-extra><button type="button" @click="showHint = !showHint">提示</button></template>
  </EliRmbNavigationBar>
  <main>列表内容由页面分页器管理</main>
</template>

<script setup>
import { ref } from 'vue';
import { EliRmbNavigationBar } from 'vue-elite-ui';
const keyword = ref('');
const showHint = ref(false);
const activeTab = ref('pending');
const tabs = [
  { label: '待支付', value: 'pending' },
  { label: '支付中', value: 'paying' },
  { label: '支付成功', value: 'success' },
  { label: '暂无权限', value: 'unavailable', disabled: true },
];
function goBack() { history.back(); }
function search() { console.log(keyword.value, activeTab.value); }
function onLayout({ height, placeholderHeight }) {
  // 两个数值均为 CSS 像素，可直接与 DOM 滚动测量比较。
  console.log(height, placeholderHeight);
}
</script>

<style scoped>
.search { display: flex; gap: 0.75rem; padding: 0.75rem 1rem; }
.search input { flex: 1; min-width: 0; }
p { margin: 0; padding: 0 1rem 0.75rem; }
</style>
```

标签使用唯一字符串或数字 value（含 `0`），由 `v-model:active-tab` 控制。旧 `{ name } + current(index)` 要先在页面映射到稳定值。禁用标签不可切换；`tabs-extra` 保持在横向滚动区外。页签变化后的查询和删项后的默认选择由页面决定。

## 透明背景与前景

`background` 和 `tone` 分别控制背景与前景。default 跟随主题文字，inverse 使用白色标题、返回和动作，适用于深底或图片区域。tone 不自动修改背景，页面要保证两者可辨。透明度由页面的滚动源计算后传入。

```vue
<EliRmbNavigationBar title="行业数据" variant="detail"
  background="#131b2d" tone="inverse" />
<EliRmbNavigationBar title="企业" background="transparent" tone="inverse"
  :placeholder="false" />
```

动态扩展内容、字体或容器尺寸变化都会重新测量，不需要传 `height/extendHeight`。`layout-change` 的单位为 CSS 像素，测量不受手机壳祖先缩放重复影响；`placeholder=false` 时仍输出标题，反馈的占位为零。挂载前和 SSR 不读取 DOM，固定占位初始为零；需要稳定的服务端首屏时由宿主预留区域或先用 static。

## 安全区与覆盖

```vue
<EliRmbNavigationBar title="宿主提供顶部安全区" status-bar
  :navigation-bar-props="{ statusBarHeight: 'env(safe-area-inset-top, 0rem)', zIndex: 900 }" />
<EliRmbNavigationBar title="零高度有效" status-bar
  :navigation-bar-props="{ statusBarHeight: 0, zIndex: 0, border: true }" />
```

`navigation-bar-props` **仅允许** `statusBarHeight/border/offsetTop/zIndex`；不会透传模型、actions、事件、插槽或任意底层参数。数值尺寸遵循基础工具按 16 基准转换为 rem，常规使用建议写 rem 字符串；安全区表达式由浏览器解析。页面已经处理安全区时无需再次开启 statusBar。

预设选择顺序为显式 variant、`rmbNavigationBar.variant`、page。返回状态优先使用显式 showBack，再使用预设；其他普通参数使用显式值、受限透传、全局配置及组件默认值。显式 false、0 和空标题不会被兜底覆盖。`custom-style` 和 `class/style` 是外观出口；根属性落在 header，占位为独立兄弟节点。

手机预览中的固定导航由预览容器建立定位包含块；真实页面还需验证视口固定、sticky 滚动归属和分页内容偏移。组件不依赖 z-paging，不适配原生 map/video 覆盖层，不直接替换 uni-app 组件。

## API

| 参数 | 类型 | 默认值 |
| --- | --- | --- |
| variant | `'page' \| 'detail'` | `'page'` |
| title / subtitle | `string` | `''` |
| show-back | `boolean` | page 为 false，detail 为 true |
| back-text | `string` | `'返回'` |
| title-align | `'auto' \| 'left' \| 'center'` | `'auto'` |
| title-arrow | `boolean` | `false` |
| actions | `Array<string \| { key, type, text, label, disabled }>` | `[]` |
| tabs | `Array<string \| { label, value, disabled }>` | `[]` |
| active-tab / v-model:active-tab | `string \| number` | 首项展示，不内部更新 |
| tab-style | `'pill' \| 'underline'` | `'pill'` |
| status-bar | `boolean` | `false` |
| background | `string`，CSS 背景 | 主题变量 |
| tone | `'default' \| 'inverse'` | `'default'` |
| position | `'static' \| 'sticky' \| 'fixed'` | `'fixed'` |
| placeholder | `boolean`，仅 fixed 生效 | `true` |
| navigation-bar-props | 仅 `statusBarHeight/border/offsetTop/zIndex` | `{}` |
| custom-style | `string \| object` | `''` |

事件：`back(event)`、`title-click(event)`、`action-click(action,event)`、`update:activeTab(value)`、`tab-click(tab)`、`layout-change({ height, placeholderHeight })`，每次只转发一次。

插槽：`title/subtitle/left/back/right/action({ action })/tabs-extra/extend`。right 接管完整动作区；action 仅替换图标动作内容。

局部变量：`--eli-rmb-navigation-bar-bg/color/inverse-color/subtitle-color/accent-color/active-bg`；前景和背景独立，强调色默认使用 `--eli-rmb-color-primary`。

## 迁移核对

- 旧 append 分享、客服和帮助入口改为 actions/action 或 right。旧 `#right` 调用在 rt-uni-title 中没有对应插槽，迁移时应按实际渲染修正。
- 旧 height 与 extendHeight 是手算占位，不是实体高度；新组件自动测量。height=0 且 extendHeight=0 的报价场景用 placeholder=false，其他组合按最终布局调整。
- 原导航的 callback、单页回首页及全局返回消息移入页面事件处理。业务条件、原生能力和平台安全区测量不进入通用组件。

## 封装源码

行为、尺寸观察和无障碍由基础组件实现，封装层只映射业务预设、变量和事件。

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-navigation-bar/eli-rmb-navigation-bar.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-navigation-bar/rmb-navigation-bar-presets.js
