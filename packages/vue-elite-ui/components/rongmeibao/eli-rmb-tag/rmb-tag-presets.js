export const RMB_TAG_VARIANTS = [
  "default",
  "merchant-self",
  "merchant-trust",
  "merchant-attribute",
  "brand-solid",
  "brand-soft",
  "brand-outline",
  "info-soft",
];

function createPreset(variant, size, colors, radius = "0.25rem") {
  const cssVars = {
    "--eli-tag-radius": `var(--eli-rmb-tag-radius, ${radius})`,
  };
  for (const [key, fallback] of Object.entries(colors)) {
    cssVars[`--eli-tag-${key}`] =
      `var(--eli-rmb-tag-${key}, var(--eli-rmb-tag-${variant}-${key}, ${fallback}))`;
  }
  return { size, cssVars };
}

export const RMB_TAG_PRESETS = {
  default: createPreset("default", "medium", {
    bg: "var(--eli-color-bg-page, #f5f5f5)",
    color: "var(--eli-color-text-regular, #666666)",
    border: "var(--eli-color-border, #e5e5e5)",
    "plain-bg": "transparent",
    "plain-color": "var(--eli-color-text-regular, #666666)",
    "plain-border": "var(--eli-color-border, #e5e5e5)",
  }),
  "merchant-self": createPreset("merchant-self", "small", {
    bg: "#f87827", color: "#ffffff", border: "#f87827",
    "plain-bg": "#fff5ed", "plain-color": "#a54410", "plain-border": "#f87827",
  }, "0.125rem"),
  "merchant-trust": createPreset("merchant-trust", "small", {
    bg: "#f4a81e", color: "#ffffff", border: "#f4a81e",
    "plain-bg": "#fff8e9", "plain-color": "#8a5600", "plain-border": "#d3931d",
  }, "0.125rem"),
  "merchant-attribute": createPreset("merchant-attribute", "medium", {
    bg: "#fef8f2", color: "#bc722a", border: "#f8e6da",
    "plain-bg": "transparent", "plain-color": "#a15d1c", "plain-border": "#d8ad88",
  }),
  "brand-solid": createPreset("brand-solid", "small", {
    bg: "var(--eli-rmb-color-primary, #d81f06)", color: "#ffffff",
    border: "var(--eli-rmb-color-primary, #d81f06)",
    "plain-bg": "#fff2f1", "plain-color": "var(--eli-rmb-color-primary, #d81f06)",
    "plain-border": "var(--eli-rmb-color-primary, #d81f06)",
  }),
  "brand-soft": createPreset("brand-soft", "small", {
    bg: "#ffe8e5", color: "var(--eli-rmb-color-primary, #d81f06)", border: "transparent",
    "plain-bg": "transparent", "plain-color": "var(--eli-rmb-color-primary, #d81f06)",
    "plain-border": "var(--eli-rmb-color-primary, #d81f06)",
  }),
  "brand-outline": createPreset("brand-outline", "small", {
    bg: "#fff2f1", color: "var(--eli-rmb-color-primary, #d81f06)",
    border: "var(--eli-rmb-color-primary, #d81f06)",
    "plain-bg": "transparent", "plain-color": "var(--eli-rmb-color-primary, #d81f06)",
    "plain-border": "var(--eli-rmb-color-primary, #d81f06)",
  }),
  "info-soft": createPreset("info-soft", "medium", {
    bg: "#eaf1ff", color: "#3e6edb", border: "transparent",
    "plain-bg": "transparent", "plain-color": "#3e6edb", "plain-border": "#3e6edb",
  }, "0.375rem"),
};

export const RMB_TAG_SIZES = {
  small: { height: "1.125rem", "font-size": "0.625rem", "padding-x": "0.25rem" },
  medium: { height: "1.5rem", "font-size": "0.75rem", "padding-x": "0.5rem" },
  large: { height: "1.75rem", "font-size": "0.875rem", "padding-x": "0.75rem" },
};

export function getRmbTagSizeVars(size) {
  return Object.fromEntries(Object.entries(RMB_TAG_SIZES[size] || RMB_TAG_SIZES.medium).map(
    ([key, fallback]) => [
      `--eli-tag-${key}`,
      `var(--eli-rmb-tag-${key}, var(--eli-rmb-tag-${key}-${size}, ${fallback}))`,
    ],
  ));
}
