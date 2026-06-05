# RongMeiBao Component Checklist

Use this checklist while implementing or reviewing a `荣煤宝` / `RMB` component.

## Architecture

- Confirm there is a corresponding base component in `packages/vue-elite-ui/components`.
- Keep the base component generic and reusable.
- Keep the RongMeiBao component inside `packages/vue-elite-ui/components/rongmeibao`.
- If there are multiple RongMeiBao components, give each one its own child directory and keep its preset/helper files in that same directory.
- Wrap the base component instead of recreating the raw DOM logic.

## API

- Expose business-facing presets such as `variant`.
- Preserve base behavior through explicit prop mapping.
- Keep override escape hatches for `class`, `style` / `customStyle`, and selected pass-through props.
- Forward events from the base component.

## Styling

- Prefer CSS variables and preset maps over repeated inline style objects.
- Keep published sizing in `rem`.
- Use `px` only for fine-detail cases such as borders or shadow tuning.
- Document the supported override path instead of encouraging large `custom-style` objects everywhere.

## Docs

- Update the relevant page in `packages/docs/components`.
- Keep examples aligned with the RongMeiBao wrapper API.
- When the pattern matters, include:
  - component usage code
  - component implementation source code
- Update preview components and sidebar entries when needed.

## Verification

- Build the component package.
- Build the docs site.
- Check that the docs do not describe unsupported props or stale examples.
