# vue-elite-ui

<img src="./packages/docs/public/logo.svg" alt="Vue Elite UI" width="128" height="128" />

🎨 一个精致的 Vue Web Vue 3 组件库，支持 H5 / Web / Capacitor 移动端适配。

## ✨ 特性

- 🚀 **Vue 3** — 基于 Composition API
- 📦 **按需引入** — 支持全局注册和 ES module 按需导入
- 🎨 **主题定制** — CSS 变量 + 深色模式
- ⚙️ **全局配置** — 统一管理组件默认值
- 📱 **多端适配** — Web / Capacitor
- 📖 **完善文档** — VitePress 驱动，带组件预览

## 功能设计与上线状态

[功能设计](./docs/plans/) · [分步上线与范围确认方案](./docs/plans/2026-12-16-分步上线与范围确认.md) · [待上线记录](./docs/待上线记录.md) · [上线记录](./docs/上线记录.md)

功能设计按创建日期归档。两份上线文档持续记录整个项目的开发完成时间和实际上线时间。

### 分步选择性发布

组件包与文档站使用同一发布计划和范围锁。未选功能仍留在开发源码与功能目录中，不会合入本次候选快照。`v0.0.1` 源码候选为 `e798ae7fdc057b260eeeca749f74265560c22f46`。按线上首页 VitePress 页面目录与项目组件文档路由对照：项目有46条组件文档路由，线上有24条且全部匹配，项目另有22条尚未上线；指南和首页不参与组件包对应。线上24个组件文档页映射到28个组件导出；与 e798 源码候选的16页/20导出相比，线上多出8个组件页及对应的8个导出（不是指南页）。实际已发布包证据尚缺，不能据此断定已上线包范围，因此基线与正式发布仍待核验。见[组件范围审计报告](./releases/audits/v0.0.1-live-route-check.json)与[手动上线操作手册](./docs/releases/分步上线操作手册.md)。

```bash
pnpm release:features
pnpm release:plan --version 0.0.2 --base v0.0.1 --select business-data-components --dry-run
pnpm release:plan --version 0.0.2 --base v0.0.1 --select business-data-components
pnpm release:check --plan releases/plans/v0.0.2.json
pnpm release:assemble --plan releases/plans/v0.0.2.json
pnpm release:build --lock releases/locks/v0.0.2.lock.json
pnpm release:verify --lock releases/locks/v0.0.2.lock.json
```

`release:build` 只在 `output/releases/<版本>/` 生成组件 tarball 和文档站制品，并做隔离安装/路由范围检查；不会发布 npm 或部署生产站点。先检查 `--dry-run` 输出，依赖也会进入同一范围。基线范围偏差解决并完成人工确认前，只能生成和验收候选制品。`docs.sh` 传入 `DOCS_DIST_DIR` 时使用冻结制品（未提供时才构建）并以 `overlay` 模式更新同名文件；不清理旧文件、不使用 sudo，也不修改属主、权限、ACL 或用户组。仅当发布审核清单明确标注 `replace` 并取得该目标的单独确认时，才会清理目标目录中的旧站点文件（保留 `.user.ini`、`.htaccess`）；目录不可写时脚本直接失败，权限修复须另行由服务器管理员处理。首页改版等不改变路由范围的更新用 `overlay`；精确范围发布用审核后的 `replace`，否则旧路由可能残留。更多边界见[发布 skill 操作参考](./skills/vue-elite-ui-release-readiness/references/selective-release.md)及[手动上线操作手册](./docs/releases/分步上线操作手册.md)。

### 组件文档路由与已发布包范围核验

审计只 GET 线上首页一次并读取 VitePress `__VP_HASH_MAP__`；将线上 `components/**` 页面与项目组件文档路由对照，指南和首页不参与组件映射。它不逐条探测猜测的待发布 URL。当前结果为 `package-unverified`：路由集合是项目 46、线上 24、相同 24、项目未上线 22、线上独有 0；已发布 registry tarball 的组件导出证据尚未提供。请先确认 registry/包版本，依操作手册生成 `--package-evidence` 文件后再重跑，不能用工作区 package 代替已发布包。

```powershell
pnpm release:audit-online --url http://veui.rongmeibao.com:18765/
pnpm release:audit-online --url http://veui.rongmeibao.com:18765/ --package-evidence releases/packages/v0.0.1-package-evidence.json --output releases/audits/v0.0.1-live-route-check.json
```

第一个命令没有包证据时会正确报告 `package-unverified` 并以退出码 1 阻断基线确认；只有线上组件文档映射与精确已发布包导出清单相等时才为 `scope-match`。详细说明见[线上范围审计报告](./releases/audits/v0.0.1-live-route-check.json)。
## 本地开发与检查

推荐 Node.js 22.13 或更高的 22.x 版本，使用仓库指定的 pnpm 9.15.0。完整的 Node.js 版本范围见根目录 [package.json](./package.json) 的 `engines`。这些版本要求适用于本仓库的开发工具。

```bash
pnpm install --frozen-lockfile
pnpm verify
```

| 命令 | 检查范围 |
| --- | --- |
| `pnpm lint` | 组件、文档站、Demo 和脚本的 JS 与 Vue 规则，警告也会导致失败 |
| `pnpm typecheck` | 用 vue-tsc 检查组件库 JS、JSDoc 与 Vue 单文件组件，不生成类型声明 |
| `pnpm test` | 先构建组件库，再逐个执行 `scripts/check-*.mjs`，失败时停止 |
| `pnpm test:package` | 打包到临时目录，离线试装，校验组件注册、ESM、CommonJS、SSR 和 CSS |
| `pnpm verify` | 上述全部检查及 Demo、文档站构建，与 [GitHub Actions](./.github/workflows/verify.yml) 一致 |

文档站和 Demo 直接使用工作区源码，运行 `pnpm dev:docs` 或 `pnpm dev:demo` 前无需构建组件库。检查流程不会发布组件包或部署站点。

## 📦 安装

> 当前包还没有发布到公共 npm registry。发布前请使用 workspace 或本地路径安装。

```bash
# 在组件库仓库根目录运行
pnpm build:lib

# 在需要接入的 Vue 项目中运行
pnpm add ../vue-elite-ui/packages/vue-elite-ui
```

跨项目交付建议在仓库根目录执行 `pnpm -F vue-elite-ui pack`，将生成的 `.tgz` 文件交给接入项目安装。打包时会自动重新构建，具体用法见[安装说明](./packages/docs/guide/install.md)。

## 🚀 快速开始

```js
// main.js
import { createSSRApp } from "vue";
import { createEliteUI } from "vue-elite-ui";
import "vue-elite-ui/style.css";

export function createApp() {
  const app = createSSRApp(App);
  const eliteUI = createEliteUI({
    theme: "light",
  });
  app.use(eliteUI);
  return { app };
}
```

```html
<template>
  <eli-button type="primary">按钮</eli-button>
</template>
```

## 📱 移动端尺寸

组件库默认使用 `rem` 尺寸 token，不主动设置 `html` 根字号。业务项目可以在全局样式里配置：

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

也可以直接覆盖组件变量：

```css
:root {
  --eli-button-height-medium: 2.75rem;
  --eli-spacing-md: 0.875rem;
}
```

## 📌 项目必读规则

开始新增或修改组件前，请先阅读文档中的单位规则：

- [项目规则](D:/workspace/项目基础搭建/vue-elite-ui/packages/docs/guide/rules.md)
- [尺寸规范](D:/workspace/项目基础搭建/vue-elite-ui/packages/docs/guide/unit.md)

当前仓库统一约定：

- 组件库最终产物统一使用 `rem` 作为标准尺寸单位
- 设计稿中的 `px`、`rpx` 只作为输入或源码阶段的中间表达，落到代码时必须换算为 `rem`
- `px` 仅允许用于 `1px` 边框、阴影微调等精细视觉场景
- `vw`、`vh` 仅建议用于宿主项目页面级适配或根字号策略，不默认写入通用组件内部
- 如需在组件源码或公开文档中使用 `px`、`vw`、`vh`、`rpx` 等非默认单位，必须先确认用途、影响范围和替代方案

## 📁 项目结构

```
vue-elite-ui/
├── packages/
│   ├── vue-elite-ui/    # 组件库核心
│   ├── docs/            # VitePress 文档站
│   └── demo/            # Vue Web 演示项目(暂时先不进行同步)
├── package.json
└── pnpm-workspace.yaml
```

## 📖 文档

```bash
pnpm dev:docs
```

## 📄 License

MIT

## `.tgz` 制品发布（本地）

当前采用**本地发布目录**，不上传 GitHub Releases、GitHub Actions Artifact 或 npm。项目的选择性发布仍受线上基线人工核验约束；本地交付保留现有审核边界，也便于直接将 tarball 交给接入项目。先完成 `release:build` 和 `release:verify`，再执行：

```bash
pnpm release:publish --lock releases/locks/v0.0.2.lock.json
```

命令会再次校验冻结源码、范围、tarball SHA-256 和文档产物，然后将包复制到 `output/releases/published/v0.0.2/vue-elite-ui-0.0.2.tgz`，并写入 `publish-manifest.json` 回执。该目录被 Git 忽略，制品不会意外提交；同版本同内容重复执行安全，目标内容不同时会拒绝覆盖。把 `.tgz` 交付给消费者后可用 `pnpm add ./vue-elite-ui-0.0.2.tgz` 安装。

组件文档允许共用：一个组件文档页可说明一个组件或一组相关组件。发布时以显式映射保证每个包导出且只归属一个组件页、每个组件页至少对应一个本版导出；不要求页面数与导出数相等。

历史基线的本地重建仅在明确选择要纳入的已完成原子功能后使用，不会改写历史基线或自动确认线上状态。例如本次 v0.0.1 重建命令为：

```powershell
pnpm release:plan --version 0.0.1 --base v0.0.1 --select business-data-components --rebuild-baseline
pnpm release:check --plan releases/plans/v0.0.1.json
pnpm release:assemble --plan releases/plans/v0.0.1.json
pnpm release:build --lock releases/locks/v0.0.1.lock.json
pnpm release:verify --lock releases/locks/v0.0.1.lock.json
pnpm release:publish --lock releases/locks/v0.0.1.lock.json
```

该例重建 28 个组件导出与 24 个组件文档页；只是本地重建/交付，不是生产部署或历史 registry 发布证明。当前制品路径、hash 和线上阻断项见[本次上线说明](./docs/releases/本次上线说明.md)。

本次发布状态、阻断项与候选验收步骤见[本次上线说明](./docs/releases/本次上线说明.md)。
