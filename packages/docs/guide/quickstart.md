# 快速开始

本节将介绍如何在 Vue Web 项目中快速使用 vue-elite-ui。

## 1. 安装

`vue-elite-ui` 当前还没有发布到公共 npm registry。发布前请在 monorepo 内使用 workspace 引用，或在外部项目中使用本地路径安装。

当前仓库内的示例项目配置如下：

```json
{
  "dependencies": {
    "vue-elite-ui": "workspace:*"
  }
}
```

外部项目使用本地路径前，在组件库仓库根目录执行 `pnpm build:lib`。也可以[安装本地压缩包](./install#安装本地压缩包)。以下命令在业务项目根目录执行。

```bash
pnpm add ../vue-elite-ui/packages/vue-elite-ui
```

## 2. 配置全局安装

```js
// main.js
import { createSSRApp } from "vue";
import { createEliteUI } from "vue-elite-ui";
import "vue-elite-ui/style.css";
import App from "./App.vue";

export function createApp() {
  const app = createSSRApp(App);

  const eliteUI = createEliteUI({
    // 全局配置
    theme: "light",
    button: {
      type: "primary",
      round: true,
    },
  });
  app.use(eliteUI);

  return { app };
}
```

## 3. 配置移动端 rem

vue-elite-ui 默认使用 `rem` 尺寸 token，但不主动修改业务项目的根字号。移动端项目可以在全局样式中配置：

```css
html {
  font-size: 16px;
}

@media (max-width: 480px) {
  html {
    font-size: 4.2667vw;
  }
}
```

如果项目已经使用 `postcss-pxtorem`、`amfe-flexible` 或自己的根字号方案，保持项目原有方案即可。

## 4. 使用组件

```vue
<template>
  <div class="container">
    <eli-button type="primary" @click="handleClick"> 主要按钮 </eli-button>

    <eli-tag type="success">成功标签</eli-tag>

    <eli-loading text="加载中..." />

    <eli-toast :show="showToast" message="操作成功" type="success" />

    <eli-popup :show="showPopup" position="bottom" round>
      <div style="padding: 1.25rem;"> 弹出层内容 </div>
    </eli-popup>
  </div>
</template>

<script setup>
import { ref } from "vue";

const showToast = ref(false);
const showPopup = ref(false);

function handleClick() {
  showToast.value = true;
}
</script>
```
