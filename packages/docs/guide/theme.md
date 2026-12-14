# 主题定制

vue-elite-ui 基于 CSS 自定义属性 (CSS Variables) 实现主题定制，内置亮色和深色两套主题。

## 切换主题

### 全局配置切换

```js
const eliteUI = createEliteUI({
  theme: "dark", // 'light' | 'dark' | 'auto'
});
```

### 运行时切换

```vue
<script setup>
import { useTheme } from "vue-elite-ui";

const { theme, resolvedTheme, isDark, toggleTheme, setTheme } = useTheme();
</script>

<template>
  <div>
    <p>主题模式：{{ theme }}；当前显示：{{ resolvedTheme }}</p>
    <eli-button @click="toggleTheme">切换明暗主题</eli-button>
    <eli-button @click="setTheme('auto')">跟随系统</eli-button>
  </div>
</template>
```

`useTheme()` 在组件 `setup` 中读取 `createEliteUI` 注入的同一份响应式配置。`theme` 返回 `light`、`dark` 或 `auto` 模式；`resolvedTheme` 和 `isDark` 返回当前生效的外观。选择 `auto` 后，库监听系统深浅色偏好变化并在卸载时清理监听；SSR 渲染期间不会访问浏览器对象。无参数调用 `useTheme()` 应在 `app.use(createEliteUI())` 注册的应用组件中进行。

首次设置主题时，库会将实际生效的 `light` 或 `dark` 写入页面根元素的 `data-theme` 属性，供内置深色 token 使用。

## 自定义主题色

覆盖 CSS 变量即可自定义品牌色：

```css
/* 在 App.vue 或全局样式中 */
:root {
  --eli-color-primary: #7c3aed;
  --eli-color-primary-light: #a78bfa;
  --eli-color-primary-dark: #5b21b6;
}
```

## 可用变量

## 移动端 rem 配置

组件库的尺寸、间距、字号默认使用 `rem`，但不会强制设置 `html` 根字号。不同项目可以选择自己的缩放方案：

```css
/* 固定基准，适合普通 Web 项目 */
html {
  font-size: 16px;
}

/* 移动端自适应基准，适合 Capacitor/H5 项目 */
@media (max-width: 480px) {
  html {
    font-size: 4.2667vw;
  }
}
```

需要局部调整组件尺寸时，覆盖 CSS 变量即可：

```css
:root {
  --eli-button-height-medium: 2.75rem;
  --eli-font-size-md: 0.9375rem;
  --eli-spacing-md: 0.875rem;
}
```

## 尺寸单位规范

vue-elite-ui 默认以 `rem` 作为组件库的尺寸单位，方便在不同项目中保持一致的缩放能力，同时避免把非标准 Web 单位暴露给接入方。

### 默认规则

- 组件内部的宽高、间距、字号、圆角默认使用 `rem`
- 布局拉伸和占满容器优先使用 `%`、`flex`、`grid`
- `1px` 边框、阴影细节等精细场景可以继续使用 `px`
- 不直接向发布产物输出 `rpx`

### 为什么默认使用 rem

- `rem` 是标准 Web 单位，导入任意 Vue Web 项目都能直接生效
- 组件库可以保持统一尺寸体系，不依赖业务项目额外安装单位转换插件
- 使用方仍然可以通过根字号方案控制整体缩放

### 可配置修改

如果业务项目希望组件整体更大或更小，不需要改组件源码，优先通过下面两种方式调整：

1. 修改项目根字号

```css
html {
  font-size: 18px;
}
```

2. 覆盖组件库 CSS 变量

```css
:root {
  --eli-button-height-medium: 2.75rem;
  --eli-font-size-md: 1rem;
  --eli-spacing-md: 0.875rem;
}
```

### 与设计稿换算

如果设计稿按 `750` 宽编写，并沿用常见移动端换算习惯，可以约定：

- `750rpx = 10rem`
- `1rem = 75rpx`
- 换算公式：`rem = rpx / 75`

例如：

- `75rpx = 1rem`
- `150rpx = 2rem`
- `702rpx = 9.36rem`

### 品牌色

| 变量                  | 默认值    | 说明   |
| --------------------- | --------- | ------ |
| `--eli-color-primary` | `#4361ee` | 主色   |
| `--eli-color-success` | `#2ec4b6` | 成功色 |
| `--eli-color-warning` | `#ff9f1c` | 警告色 |
| `--eli-color-danger`  | `#e63946` | 危险色 |
| `--eli-color-info`    | `#8d99ae` | 信息色 |

### 文字

| 变量                         | 默认值    | 说明     |
| ---------------------------- | --------- | -------- |
| `--eli-color-text-primary`   | `#1a1a2e` | 主要文字 |
| `--eli-color-text-regular`   | `#4a4a68` | 常规文字 |
| `--eli-color-text-secondary` | `#8e8ea0` | 次要文字 |

### 圆角

| 变量                 | 默认值   |
| -------------------- | -------- |
| `--eli-radius-sm`    | `0.25rem`  |
| `--eli-radius-md`    | `0.375rem` |
| `--eli-radius-lg`    | `0.5rem`   |
| `--eli-radius-round` | `999rem`   |

### 间距

| 变量               | 默认值  |
| ------------------ | ------- |
| `--eli-spacing-xs` | `0.25rem`  |
| `--eli-spacing-sm` | `0.5rem` |
| `--eli-spacing-md` | `0.75rem` |
| `--eli-spacing-lg` | `1rem` |

完整变量列表请查看源码文件 `packages/vue-elite-ui/theme/variables.css`。
