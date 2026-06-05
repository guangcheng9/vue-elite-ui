# 安装

## 当前状态

`vue-elite-ui` 当前还没有发布到公共 npm registry，因此下面这些命令暂时不能使用：

::: code-group

```bash [pnpm]
pnpm add vue-elite-ui
```

```bash [npm]
npm install vue-elite-ui
```

```bash [yarn]
yarn add vue-elite-ui
```

:::

发布到 npm 后，本文档会切换回正式安装命令。

## 本地开发安装

在当前 monorepo 中，示例项目和文档站通过 workspace 方式引用组件库：

```json
{
  "dependencies": {
    "vue-elite-ui": "workspace:*"
  }
}
```

如果你要在另一个本地 Vue Web 项目里临时试用，可以使用本地路径安装：

::: code-group

```bash [pnpm]
pnpm add ../vue-elite-ui/packages/vue-elite-ui
```

```bash [npm]
npm install ../vue-elite-ui/packages/vue-elite-ui
```

```bash [yarn]
yarn add ../vue-elite-ui/packages/vue-elite-ui
```

:::

请根据你的项目目录调整相对路径。

## 使用方式

### 方式一：完整引入

在 `main.js` 中进行全局安装：

```js
import { createSSRApp } from "vue";
import { createEliteUI } from "vue-elite-ui";
import "vue-elite-ui/style.css";
import App from "./App.vue";

export function createApp() {
  const app = createSSRApp(App);

  const eliteUI = createEliteUI({
    theme: "light",
  });
  app.use(eliteUI);

  return { app };
}
```

### 方式二：按需引入

只使用少量组件时，可以从包入口按需导入：

```vue
<template>
  <eli-button type="primary">按钮</eli-button>
</template>

<script setup>
import { EliButton } from "vue-elite-ui";
import "vue-elite-ui/style.css";
</script>
```
