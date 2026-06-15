---
name: vue-elite-ui-docs-sync
description: Use when Vue Elite UI documentation must be created, updated, or checked against component behavior. Trigger for docs page authoring, API table synchronization, sidebar updates, PhonePreview support, demo examples, and component-doc drift checks in packages/docs.
---

# Vue Elite UI Docs Sync

Announce at start: "I'm using the vue-elite-ui-docs-sync skill to keep docs aligned with the component implementation."

## Goal

Make the docs site tell the truth about the current component behavior.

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

If any relevant item cannot be updated in the same turn, do not silently skip it. Name the unfinished item, explain why it remains unfinished, and ask the user whether to continue immediately or defer it to a later phase.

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
- Final handoff must include a clear "unfinished" statement when anything remains, even if the user may choose to schedule it for the next phase.
