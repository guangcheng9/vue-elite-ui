---
name: vue-elite-ui-component-design
description: Use when a Vue Elite UI component needs design work before code changes. Trigger for new components, component API redesigns, unclear requirements, interaction planning, prop/event/slot definition, or when the user asks what a component should support before implementation.
---

# Vue Elite UI Component Design

Announce at start: "I'm using the vue-elite-ui-component-design skill to shape the component design before code."

## Goal

Turn a rough component request into an implementation-ready design that fits this repository's patterns.

## Required Inputs

Collect or infer:

- Component name and target directory
- Main usage scenarios
- Props, events, slots, and any `v-model` behavior
- Visual states and interactions
- Mobile or cross-platform constraints
- Documentation demos needed for the docs site

Ask follow-up questions only when a safe design cannot be produced from repository context.

## Required Reading

Before proposing the design, inspect:

- Nearby components in `packages/vue-elite-ui/components`
- `packages/vue-elite-ui/index.js`
- Related docs pages in `packages/docs/components`
- `packages/docs/.vitepress/config.js`
- `packages/docs/.vitepress/theme/PhonePreview.vue` if the component should appear in mobile preview
- `packages/docs/.vitepress/theme/phonePreviewSource.js` if the component should appear in mobile preview and expose generated example code
- Theme/config helpers when they affect the API:
  - `packages/vue-elite-ui/config/defaults.js`
  - `packages/vue-elite-ui/theme/variables.css`
  - `packages/vue-elite-ui/composables/useConfig.js`

## Sizing Convention

- Default all component visual sizes to `rem`, including width and height tokens, spacing, font sizes, and radii.
- Use `%`, `flex`, or `grid` for layout fill and responsive container relationships.
- Keep `px` only for fine-detail cases such as `1px` borders, hairlines, or shadow tuning.
- Do not design new components around shipping `rpx` in the final library CSS.
- If the request mentions `px` or `rpx`, treat them as source-authoring inputs and convert the design to repository-facing `rem` tokens unless the user explicitly asks for a build-stage conversion plan.
- Before proposing `px`, `vw`, `vh`, or shipped `rpx` as part of the design, confirm why the default `rem` or container-relative approach is not enough and describe the tradeoff clearly.
- Prefer exposing size customization through CSS variables or documented root-font-size guidance rather than component-specific unit props.

## 记录本次功能设计

按[功能设计与状态同步](../vue-elite-ui-component-dev/SKILL.md#功能设计与状态同步)在 `docs/plans/` 新建或更新本次功能设计，并在 `docs/` 同步当前状态。结合需求说明关键字段与默认值、触发条件、事件结果和兼容变化。只保留与本次修改相关的内容。

若用户只要求设计，记录方案后停止，不实施代码。已明确要求开发时，沿用同一份设计进入实现。

## 交互参考

[通用选择器与表单校验](../../docs/plans/2026-12-15-通用选择器与表单校验.md)涉及选择草稿、已确认值、外部错误和异步队列。表单设计应说明空值和零值的含义、校验触发时机、焦点去向、动态字段和页面负责的提交行为。

[运单列表与分页](../../docs/plans/2026-12-15-运单列表与分页.md)把 `pagination` 与 `pageStyle` 分开。列清不分页、页面控制、前端分页、后端分页的数据边界，以及筛选重置、末页、错误重试、零值和按键操作。

[对话框与动作面板](../../docs/plans/2026-12-15-对话框与动作面板.md)区分确认、选择、用户取消和页面主动关闭。写明遮罩默认行为、键盘焦点循环及恢复、禁用项、等待期间可用操作、失败重试，以及对迟到结果的处理。
