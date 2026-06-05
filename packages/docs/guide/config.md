# 全局配置

vue-elite-ui 提供全局配置系统，可以一次性设置所有组件的默认属性。

## 基础用法

通过 `createEliteUI` 传入全局配置：

```js
import { createEliteUI } from "vue-elite-ui";

const eliteUI = createEliteUI({
  // 主题模式
  theme: "light", // 'light' | 'dark' | 'auto'

  // 国际化
  locale: "zh-CN",

  // z-index 基准值
  zIndex: 1000,

  // 组件默认属性
  button: {
    type: "primary",
    size: "medium",
    round: false,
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
    size: "30",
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
| locale | 语言           | `string`                      | `'zh-CN'` |
| zIndex | z-index 基准值 | `number`                      | `1000`    |

### Button 默认配置

| 参数  | 说明     | 类型      | 默认值      |
| ----- | -------- | --------- | ----------- |
| type  | 按钮类型 | `string`  | `'default'` |
| size  | 按钮尺寸 | `string`  | `'medium'`  |
| round | 圆角按钮 | `boolean` | `false`     |
| plain | 朴素按钮 | `boolean` | `false`     |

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
