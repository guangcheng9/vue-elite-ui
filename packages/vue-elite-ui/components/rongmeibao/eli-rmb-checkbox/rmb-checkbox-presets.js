export const RMB_CHECKBOX_VARIANTS = ["default", "row", "chip"];

const shared = {
  shape: "round",
  checkedColor: "var(--eli-rmb-color-primary, #d81f06)",
};

export const RMB_CHECKBOX_PRESETS = {
  default: { ...shared, appearance: "control", block: false, labelPosition: "right" },
  row: { ...shared, appearance: "control", block: true, labelPosition: "left" },
  chip: {
    ...shared,
    appearance: "chip",
    block: false,
    cssVars: {
      "--eli-checkbox-chip-bg": "var(--eli-rmb-choice-chip-bg, var(--eli-color-bg-page))",
      "--eli-checkbox-chip-checked-bg": "var(--eli-rmb-choice-chip-checked-bg, #fff1ef)",
      "--eli-checkbox-chip-radius": "0.375rem",
      "--eli-checkbox-chip-min-height": "2.25rem",
      "--eli-checkbox-chip-padding": "0.375rem 0.875rem",
    },
  },
};
