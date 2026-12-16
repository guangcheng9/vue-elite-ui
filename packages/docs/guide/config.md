# 全局配置

vue-elite-ui 提供全局配置系统，可以一次性设置所有组件的默认属性。

## 基础用法

通过 `createEliteUI` 传入全局配置：

```js
import { createEliteUI } from "vue-elite-ui";

const eliteUI = createEliteUI({
  // 主题模式
  theme: "light", // 'light' | 'dark' | 'auto'

  // 预留语言标识，当前组件文案不会自动翻译
  locale: "zh-CN",

  // z-index 基准值
  zIndex: 1000,

  // 组件默认属性
  input: { clearable: false, readonly: false, disabled: false },
  search: { clearable: true, showCancel: false, readonly: false, disabled: false },
  dialog: { showCancel: true, cancelText: '取消', confirmText: '确定', closeOnClickOverlay: false },
  actionSheet: { cancelText: '取消', closeOnClickOverlay: true },
  tabs: { stretch: true },
  badge: { max: 99, showZero: false },
  empty: { description: '暂无数据' },
  cell: { border: true, disabled: false },
  cellGroup: { inset: false, border: true },
  divider: { dashed: false, contentPosition: 'center' },
  skeleton: { rows: 3, animated: true },
  image: { fit: 'cover', lazy: false },
  imagePreview: { loop: false, maxZoom: 4 },
  dropdownMenu: { closeOnClickOutside: true, disabled: false },
  dropdownItem: { disabled: false },
  pullRefresh: { threshold: 64, successDuration: 600, disabled: false },
  swipeCell: { closeOnClickOutside: true, disabled: false },
  list: { pageSize: 10, pageStyle: 'pager', autoLoad: false },
  picker: { disabled: false },
  formItem: { required: false },
  form: { focusOnError: true },
  textarea: { rows: 3, autosize: false, showCount: false, readonly: false, disabled: false },

  button: {
    type: "primary",
    size: "medium",
    round: false,
    disabled: false,
    loading: false,
  },

  radio: {
    shape: "round",
    labelPosition: "right",
    disabled: false,
    labelDisabled: false,
  },

  switch: {
    size: "medium",
    disabled: false,
    loading: false,
  },

  tag: {
    type: "default",
    size: "medium",
    plain: false,
  },

  toast: {
    duration: 2000,
    position: "center",
  },

  loading: {
    type: "circular",
    size: "1.875rem",
  },

  popup: {
    position: "bottom",
    round: true,
    closeOnClickOverlay: true,
  },
});

app.use(eliteUI);
```

## 配置项说明

### 全局配置

| 参数   | 说明           | 类型                          | 默认值    |
| ------ | -------------- | ----------------------------- | --------- |
| theme  | 主题模式       | `'light' \| 'dark' \| 'auto'` | `'light'` |
| locale | 预留的语言标识（当前组件文案不会自动翻译） | `string` | `'zh-CN'` |
| zIndex | 弹层与提示的层级基数 | `number` | `1000` |

### Button 默认配置

| 参数  | 说明     | 类型      | 默认值      |
| ----- | -------- | --------- | ----------- |
| type  | 按钮类型 | `string`  | `'default'` |
| size  | 按钮尺寸 | `string`  | `'medium'`  |
| round | 圆角按钮 | `boolean` | `false`     |
| plain | 朴素按钮 | `boolean` | `false`     |
| disabled | 禁用状态 | `boolean` | `false` |
| loading | 加载状态 | `boolean` | `false` |

### 输入组件默认配置

| 配置对象 | 默认值 |
| --- | --- |
| [input](../components/input) | `clearable=false`、`readonly=false`、`disabled=false` |
| [search](../components/search) | `clearable=true`、`showCancel=false`、`readonly=false`、`disabled=false` |
| [textarea](../components/textarea) | `rows=3`、`autosize=false`、`showCount=false`、`readonly=false`、`disabled=false` |

搜索框使用自己的配置，内部输入框不会继承 `input` 的禁用或只读状态。`v-model`、`maxlength` 和业务文案在使用处传入。显式 `false` 可关闭全局启用的开关。

### 选择与表单默认配置

| 配置对象 | 默认值 | 使用说明 |
| --- | --- | --- |
| [picker](../components/picker) | `disabled=false` | 可统一设置 `dataSource`、`fields`、`transformResponse`。页面指定新数据时请一起传入对应映射 |
| [formItem](../components/form-item) | `required=false` | 页面显式传入 `false` 可覆盖全局默认值。规则中的 `required: true` 仍生效 |
| [form](../components/form) | `focusOnError=true` | 校验失败后自动聚焦并滚动至第一个错误字段 |

`model`、`rules`、错误消息和提交动作由页面提供。按钮默认执行普通点击，需要提交时显式设置 `native-type="submit"`。

### 列表浏览默认配置

| 配置对象 | 默认值 | 使用说明 |
| --- | --- | --- |
| [tabs](../components/tabs) | `stretch=true` | 标签默认平分剩余宽度，放不下时可以横向滚动 |
| [badge](../components/badge) | `max=99`、`showZero=false` | 大数字显示上限加号，默认隐藏数字零 |
| [empty](../components/empty) | `description='暂无数据'` | 同时用于 List 的默认空状态 |
| [cell](../components/cell) | `border=true`、`disabled=false` | 默认显示底部分隔线，禁用只作用于可点击行 |
| [cellGroup](../components/cell-group) | `inset=false`、`border=true` | 默认铺满容器，保留行间分隔线 |
| [divider](../components/divider) | `dashed=false`、`contentPosition='center'` | 默认实线，水平分割线的说明文字居中 |
| [skeleton](../components/skeleton) | `rows=3`、`animated=true` | 默认三行占位，系统要求减少动态效果时停用动画 |
| [image](../components/image) | `fit='cover'`、`lazy=false` | 默认铺满并裁剪，按需启用浏览器懒加载 |
| [imagePreview](../components/image-preview) | `loop=false`、`maxZoom=4` | 到达首尾时停止切换，最多放大至适配尺寸的 4 倍 |
| [dropdownMenu](../components/dropdown-menu) | `closeOnClickOutside=true`、`disabled=false` | 点击菜单外部收起面板，整组禁用时所有项一起关闭 |
| [dropdownItem](../components/dropdown-item) | `disabled=false` | 单项禁用，选项和选中值由页面提供 |
| [pullRefresh](../components/pull-refresh) | `threshold=64`、`successDuration=600`、`disabled=false` | 手势阈值按 CSS 像素计算，成功提示时长按毫秒计算 |
| [swipeCell](../components/swipe-cell) | `closeOnClickOutside=true`、`disabled=false` | 点击外部收起，展开另一行时始终关闭当前行 |
| [list](../components/list) | `pageSize=10`、`pageStyle='pager'`、`autoLoad=false` | 分页时每页 10 条，默认上一页与下一页。仅在 `more` 模式下可自动追加 |

`pagination` 默认关闭。每个列表自行选择页面控制、前端切片或后端请求，并传入自己的数据、条件和接口适配器。

### 操作反馈默认配置

| 配置对象 | 默认值 | 适用范围 |
| --- | --- | --- |
| [dialog](../components/dialog) | `showCancel=true`、`cancelText='取消'`、`confirmText='确定'`、`closeOnClickOverlay=false` | 居中确认或单按钮提示，默认点遮罩不关闭 |
| [actionSheet](../components/action-sheet) | `cancelText='取消'`、`closeOnClickOverlay=true` | 底部操作面板，默认允许遮罩取消 |

显式传入 `false` 可关闭全局启用的开关。前置函数、动作列表、标题和显隐状态由使用页面提供。两个组件的遮罩策略分别配置，异步处理期间都暂停用户取消。

### Radio 与 Switch 默认配置

| 配置对象 | 参数 | 说明 | 默认值 |
| --- | --- | --- | --- |
| `radio` | `shape` | 图标形状 | `'round'` |
| `radio` | `labelPosition` | 标签位置 | `'right'` |
| `radio` | `disabled` | 禁用状态 | `false` |
| `radio` | `labelDisabled` | 禁止点击标签切换 | `false` |
| `switch` | `size` | 尺寸 | `'medium'` |
| `switch` | `disabled` | 禁用状态 | `false` |
| `switch` | `loading` | 加载状态，显示加载图标并禁止切换 | `false` |

Boolean 组件属性采用 `props > 全局配置 > 默认值` 优先级。若要覆盖全局 `disabled` 或 `loading`，请显式传入 `:disabled="false"` 或 `:loading="false"`。

`zIndex` 设置共享层级基数：Popup 为基数，遮罩为基数减一，Loading 为基数加 `100`，Toast 为基数加 `200`。Backtop 默认使用基数加 `400`；可通过组件级 `zIndex` 覆盖。

`locale` 目前只保存语言标识，组件尚未提供自动文案翻译；设置它不会改变内置文案。

### Toast 默认配置

| 参数     | 说明          | 类型                            | 默认值     |
| -------- | ------------- | ------------------------------- | ---------- |
| duration | 展示时长 (ms) | `number`                        | `2000`     |
| position | 位置          | `'top' \| 'center' \| 'bottom'` | `'center'` |
| overlay  | 显示遮罩      | `boolean`                       | `false`    |

### Popup 默认配置

| 参数                | 说明     | 类型      | 默认值     |
| ------------------- | -------- | --------- | ---------- |
| position            | 弹出位置 | `string`  | `'bottom'` |
| round               | 圆角     | `boolean` | `false`    |
| closeable           | 可关闭   | `boolean` | `false`    |
| closeOnClickOverlay | 遮罩关闭 | `boolean` | `true`     |

## 在组件内获取配置

使用 `useConfig` composable 在自定义组件中获取全局配置：

```vue
<script setup>
import { useConfig } from "vue-elite-ui";

const { globalConfig, componentConfig } = useConfig("button");

// componentConfig.value => { type: 'primary', size: 'medium', ... }
</script>
```

## 配置优先级

组件属性优先级：**props > 全局配置 > 默认值**

```vue
<!-- 即使全局配置 button.type = 'primary'，此处依然为 'danger' -->
<eli-button type="danger">按钮</eli-button>
```

## 尺寸配置说明

组件库默认使用 `rem` 作为尺寸单位。全局配置主要用于控制组件行为和默认属性，不负责自动把 `px` 或 `rpx` 转成运行时样式单位。

如果需要调整组件整体尺寸，推荐按下面顺序处理：

1. 通过项目根字号控制整体缩放
2. 通过 CSS 变量覆盖指定组件尺寸 token
3. 仅在组件库源码构建阶段引入单位转换工具，不要求业务项目额外配置

推荐做法：

```css
html {
  font-size: 16px;
}

:root {
  --eli-button-height-medium: 2.5rem;
  --eli-spacing-md: 0.75rem;
}
```

不推荐把带 `rpx` 的样式产物直接发布给接入项目，否则会增加兼容成本。

## 数据源与实时赋值

城市选择器、日历和日期选择器共用以下规则。组件上的 `data` 优先于 `dataSource`，接着读取全局配置。均未配置时，城市选择器使用内置区划，日历按本地日期生成公历。明确传入 `[]` 代表空数据。接口错误保留错误状态，可重试，避免错误地放开业务限制。

```js
import { createEliteUI } from 'vue-elite-ui'
const ui = createEliteUI({
  cityPicker: {
    dataSource: '/api/areas',
    fields: { label: 'name', value: 'code', children: 'items' },
    transformResponse: result => result.data,
  },
  calendar: { dataSource: ({ month, signal }) => loadMonth(month, signal) },
  upload: { dataSource: '/api/files', transformResponse: result => result.data },
  rmbUpload: { variant: 'pound', baseUrl: '/media/' },
})
async function loadMonth(month, signal) {
  const res = await fetch(`/api/days?month=${month}`, { signal })
  if (!res.ok) throw new Error('加载失败')
  return res.json()
}
```

- 静态数据可用 `data` 或数组形式的 `dataSource`。响应式数组替换或原地更新后会重新显示。外部 `v-model` 决定当前选值，数据加载不自动改写它。
- 接口支持 URL、`{ url, method, params, headers, credentials }` 或 `dataSource(context)`。默认 GET 把参数放在查询串，其他方法发送 JSON。`params` 对象追加或覆盖参数，`params(context)` 可完全自定义请求参数。
- 传入 `request(config, context)` 可接入宿主请求库。直接函数数据源自行请求。城市的上下文含 `level`、`parentValue`、`keyword`，日期含 `month`。两者都包含可取消请求的 `signal`。新请求开始后，旧请求和旧转换结果会被忽略。
- `transformResponse(raw, context)` 可同步或异步处理接口响应和自定义数组，处理结果须为数组。组件先转换，再按 `fields` 读取记录。组件单独指定数据源时，建议在同一级声明转换函数和字段，避免混用全局接口的返回结构。
- `datePicker` 通过内置日历复用 `calendar` 的月数据。荣煤宝配置键为 `rmbCityPicker`、`rmbCalendar`、`rmbDatePicker`、`rmbUpload`。`variant` 和受限参数的优先级见[荣煤宝组件模式](./rongmeibao)。
- 上传未配置服务时使用本地预览。配置后可用后端表单、OSS 签名直传或自定义函数，详见 [Upload](../components/upload)。
