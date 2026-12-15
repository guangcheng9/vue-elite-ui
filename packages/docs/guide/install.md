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

工作区内的文档站和 Demo 通过 Vite 别名加载源码，开发时无需先构建。外部项目通过包入口加载编译后的 JS 和 CSS，需要安装满足组件库 peerDependencies 的 Vue。

### 安装本地压缩包

在组件库仓库根目录执行以下命令。打包会自动构建，并在 `packages/vue-elite-ui/` 生成 `.tgz` 文件。

```bash
pnpm -F vue-elite-ui pack
```

将压缩包复制到业务项目中，从业务项目根目录安装，文件名以实际版本为准。

```bash
pnpm add ./vue-elite-ui-0.1.0.tgz
```

### 使用本地目录

在组件库仓库根目录先运行 `pnpm build:lib`，修改组件后重新构建。随后在业务项目中按实际路径安装。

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

## 入口与样式

ES 模块支持默认插件和具名导出。CommonJS 使用 `require('vue-elite-ui').default` 获取默认插件，或通过解构取得 `createEliteUI` 和单个组件。两种方式均需在业务应用入口引入 `vue-elite-ui/style.css`，其中包含主题变量和组件样式。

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
