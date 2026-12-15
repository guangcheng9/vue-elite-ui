---
name: vue-elite-ui-docs-sync
description: Use when Vue Elite UI documentation must be created, updated, or checked against component behavior. Use for feature designs in docs/plans, development and release status in docs, and API pages, navigation, previews, and runnable examples in packages/docs.
---

# Vue Elite UI Docs Sync

Announce at start: "I'm using the vue-elite-ui-docs-sync skill to keep docs aligned with the component implementation."

## Goal

Keep feature designs, current status, and user-facing component instructions consistent with the requested changes.

## Required Reading

Inspect all affected files before editing:

- The component source in `packages/vue-elite-ui/components`
- The package entry in `packages/vue-elite-ui/index.js` when exports matter
- The target docs page in `packages/docs/components`
- `packages/docs/.vitepress/config.js`
- `packages/docs/.vitepress/theme/PhonePreview.vue` if the docs page uses `<PhonePreview />`
- `packages/docs/.vitepress/theme/previewRegistry.js` if the docs page uses `<PhonePreview />`
- `packages/docs/.vitepress/theme/previewRegistry/default.js` for base component preview entries
- `packages/docs/.vitepress/theme/previewRegistry/rongmeibao.js` for RongMeiBao/business preview entries
- `packages/docs/.vitepress/theme/phonePreviewSource.js` if the docs page uses `<PhonePreview />` and generated source must stay aligned

## Required Updates

For a new or changed component, update all relevant items in the same turn:

1. Docs page under `packages/docs/components`
2. Sidebar/nav entry in `packages/docs/.vitepress/config.js` if needed
3. Phone preview behavior when the page uses it
4. Source-viewer output for PhonePreview when interactive controls can generate code examples
5. Examples, defaults, props, events, and slots to match the real implementation exactly

If a required item remains unfinished, explain the gap and keep the development status accurate.

## Documentation Standard

- Keep examples runnable with the exported component name.
- Keep Chinese prose concise and practical.
- Prefer examples that demonstrate the component's main state changes, not ornamental variations.
- When PhonePreview supports `查看源码`, keep the generated SFC examples consistent with the real public API and current control state.
- PhonePreview is configuration-driven. Prefer extending the correct registry group under `previewRegistry/` and `phonePreviewSource.js` for new component preview support; keep `previewRegistry.js` as the aggregation entry, and only edit `PhonePreview.vue` when the shared shell, control renderer, or preview infrastructure itself needs to change.
- If the component behavior changed, update the API table, examples, and preview together.
- If the implementation contains a limitation or inconsistency, mention it instead of hiding it.
- Keep unit guidance consistent with the repository convention: default to `rem`, use `%` for layout relationships, and avoid showing raw `rpx` in public usage examples unless the page is explicitly teaching build-stage conversion.
- If incoming examples or design notes use `px` or `rpx`, convert them to `rem` in docs-facing code unless the page is explicitly documenting a source-stage conversion workflow.
- Do not add `px`, `vw`, `vh`, or shipped `rpx` examples to public docs without first explaining why the exception exists and keeping it aligned with the repository rule page.
- When a wrapper component exposes a `*Props` pass-through object, document it as a bounded override channel for supported base-component props, not as an unrestricted bag of arbitrary attributes unless the implementation truly guarantees that behavior.
- For visual previews with multiple usage contexts, keep each context visually distinct. Example: a Backtop preview should separate full-page scroll and inner-container scroll instead of reusing one ambiguous shell.
- For stateful visual previews, ensure mock data is long enough and spaced clearly enough to trigger the relevant interaction state in the preview itself.
- When `查看源码` is available, regenerate or update the source builder whenever preview behavior changes so the preview and code sample stay semantically aligned.

## Verification

Prefer these checks when available:

- `pnpm build:docs`
- `pnpm dev:docs` for manual preview when behavior is visual

If docs build output already exists, do not treat that as proof that current edits are valid; rebuild when possible.

## Completion Gate

Before the final response, run a docs sync audit against the component and report the result.

- Confirm whether the docs page, sidebar entry, PhonePreview registry, `phonePreviewSource.js`, examples, API table, and visual/manual verification are complete.
- If PhonePreview exists for comparable components, a new visual component should either receive matching PhonePreview support or be listed as an explicit unfinished item for user confirmation.
- If `查看源码` is available in the preview shell, source generation must be updated together with the preview registry; otherwise list it as unfinished.
- Build success is not enough to claim completion when interactive preview or visual verification remains undone.
- State any remaining work in the handoff.

## 功能设计与示例同步

遵循[功能设计与状态同步](../vue-elite-ui-component-dev/SKILL.md#功能设计与状态同步)。对照 `docs/plans/` 的功能设计，检查[待上线记录](../../docs/待上线记录.md)和[上线记录](../../docs/上线记录.md)中的设计链接、开发完成时间、上线时间、状态和数量。核对历史条目仍可追溯。仅修改这些 Markdown 文件时，验证链接与状态一致性即可。涉及组件站时，同步 `guide/index.md`、组件使用页和交互示例，默认配置有变更时更新 `guide/config.md`。

输入类与数据类示例共用 `.vitepress/theme/dataExamples.js` 和 `dataExamples/` 中的真实 Vue 文件。此路径已接入预览注册表和源码生成器，复用现有映射即可。验证当前场景、控件值、输入特殊字符后的源码编译，以及密码示例的局部状态隔离。

[表单预览](../../packages/docs/.vitepress/theme/dataExamples/Form.vue)演示控件组合和失败恢复。检查 `查看源码` 保留确认值的类型，文件、临时地址留在示例局部状态。窄屏实测首个错误焦点和成功提示的可见性。参见[通用选择器与表单校验](../../docs/plans/2026-12-15-通用选择器与表单校验.md)。

[运单列表示例](../../packages/docs/.vitepress/theme/dataExamples/List.vue)用同一组数据演示不分页、页面控制分页、前端分页和后端分页。用独立的追加场景展示错误恢复。查看源码时检查当前场景、筛选条件、页码和自动加载开关。参见[运单列表与分页](../../docs/plans/2026-12-15-运单列表与分页.md)。

[对话框示例](../../packages/docs/.vitepress/theme/dataExamples/Dialog.vue)和[动作面板示例](../../packages/docs/.vitepress/theme/dataExamples/ActionSheet.vue)使用真实组件。检查切换场景能关闭旧面板，源码保留当前场景、显隐、选项和操作结果。
