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
