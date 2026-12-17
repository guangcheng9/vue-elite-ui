# v0.0.1 项目/线上组件范围审计

- 目标：`http://veui.rongmeibao.com:18765/`
- 时间：2026-12-16（Asia/Shanghai）
- 源码候选：`e798ae7fdc057b260eeeca749f74265560c22f46`
- 方法：仅读取线上首页一次，解析 VitePress `__VP_HASH_MAP__` 的发布页面目录；将 `components/**` 页面与项目 `packages/docs/components/*.md` 对照。不逐条 GET 基线、待发布或指南页面。
- 项目组件文档路由：46；线上组件文档路由：24；共同路由：24；仅项目有：22；仅线上有：0。
- 首页及 8 条指南路由不参与组件文档与组件包映射。组件文档显式映射：线上 24 页覆盖 28 个组件导出（Radio/Checkbox 组等共用文档页）。
- 与 `e798ae7` 的 v0.0.1 源码候选（20 个导出、16 个组件文档页）相比，线上目录多出 8 个组件文档路由：`calendar`、`city-picker`、`date-picker`、`rongmeibao-calendar`、`rongmeibao-city-picker`、`rongmeibao-date-picker`、`rongmeibao-upload`、`upload`。按项目映射，这 8 页对应 `EliCalendar`、`EliCityPicker`、`EliDatePicker`、`EliRmbCalendar`、`EliRmbCityPicker`、`EliRmbDatePicker`、`EliRmbUpload`、`EliUpload`。这是相对历史源码候选的差异，不是 8 个指南页，也不表示路由错误；这些组件是否存在于线上实际发布包仍须用 registry tarball 核对。
- 结果：`package-unverified`。线上页面路由都能在项目找到，但没有精确已发布 registry tarball 的包版本、integrity、SHA-256 和导出清单，无法判断这 28 个组件是否均包含在实际已发布包中。
- 项目 `packages/docs/guide/install.md` 当前说明公共 npm 尚未发布；若实际使用私有 registry，需确认确切 registry 与包版本。工作区包版本 `0.1.0` 不是发布证据。
- 正式基线/发布阻断原因是**缺少实际已发布包证据，无法判断当前线上文档映射的 28 个导出是否与包一致；同时 20 个组件/16 页的 e798 源码候选比线上目录少 8 个组件页及其映射导出**。不得把 e798 当作线上部署证明。项目独有的 22 个文档路由是未上线候选，不构成当前错误。
- 报告：[`v0.0.1-live-route-check.json`](./v0.0.1-live-route-check.json)；基线组件与文档映射：[`../baselines/v0.0.1-audit.json`](../baselines/v0.0.1-audit.json)。

重新审计：

```powershell
pnpm release:audit-online --url http://veui.rongmeibao.com:18765/ --output releases/audits/v0.0.1-live-route-check.json
```

拿到实际已发布包后，先生成符合 `schemaVersion: 1`、`source: registry-tarball` 的 package evidence（registry、包名、精确版本、registry integrity、tarball SHA-256、`Eli*` 导出列表），再使用 `--package-evidence <文件>` 对组件集合做等值核验。不要从项目源码复制导出列表冒充已发布包清单。
