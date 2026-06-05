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

## Output Format

Produce a short design with these sections:

1. Component goal
2. Public API
3. States and interactions
4. File changes
5. Docs, preview, and source-viewer updates
6. Verification plan
7. Assumptions

## Stop Rule

Do not implement anything after presenting the design. Wait for explicit user approval such as "确认开发", "开始实现", or an equivalent instruction.
