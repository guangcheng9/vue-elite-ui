import { defaultPreviewRegistry } from "./previewRegistry/default.js";
import { rongmeibaoPreviewRegistry } from "./previewRegistry/rongmeibao.js";

export const previewRegistry = {
  ...defaultPreviewRegistry,
  ...rongmeibaoPreviewRegistry,
};

export function createPreviewState(type) {
  return previewRegistry[type]?.createState?.() || {};
}

export function getPreviewSourceState(type, state) {
  return previewRegistry[type]?.toSourceState?.(state) || {};
}

export function cleanupPreviewState(type, state) {
  previewRegistry[type]?.cleanup?.(state);
}
