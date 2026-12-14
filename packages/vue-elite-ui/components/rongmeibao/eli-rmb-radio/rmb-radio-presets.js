export const RMB_RADIO_VARIANTS = ["default", "row", "chip"];

const shared = {
  shape: "round",
  iconType: "check",
  checkedColor: "var(--eli-rmb-color-primary, #d81f06)",
};

export const RMB_RADIO_PRESETS = {
  default: { ...shared, appearance: "control", block: false, labelPosition: "right" },
  row: { ...shared, appearance: "control", block: true, labelPosition: "left" },
  chip: {
    ...shared,
    appearance: "chip",
    block: false,
    cssVars: {
      "--eli-radio-chip-bg": "var(--eli-rmb-choice-chip-bg, var(--eli-color-bg-page))",
      "--eli-radio-chip-checked-bg": "var(--eli-rmb-choice-chip-checked-bg, #fff1ef)",
      "--eli-radio-chip-radius": "0.375rem",
      "--eli-radio-chip-min-height": "2.25rem",
      "--eli-radio-chip-padding": "0.375rem 0.875rem",
    },
  },
};
