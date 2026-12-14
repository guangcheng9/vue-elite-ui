/**
 * vue-elite-ui 默认全局配置
 */
export const defaultConfig = {
  // 主题: 'light' | 'dark' | 'auto'
  theme: "light",

  // 预留语言标识，目前不自动翻译组件文案
  locale: "zh-CN",

  // z-index 基准值
  zIndex: 1000,

  // 组件默认配置
  button: {
    type: "default",
    size: "medium",
    round: false,
    plain: false,
    disabled: false,
    loading: false,
  },

  rmbButton: {
    variant: "secondary",
    type: "",
    size: "",
    plain: undefined,
    round: undefined,
    block: undefined,
    text: undefined,
    disabled: false,
    loading: false,
  },

  rmbBacktop: {
    variant: "label",
    right: "1.25rem",
    bottom: "6.4375rem",
    offset: 200,
    duration: 300,
    immediate: false,
    zIndex: undefined,
  },

  tag: {
    type: "default",
    size: "medium",
    plain: false,
    round: false,
    closeable: false,
  },

  toast: {
    duration: 2000,
    position: "center",
    overlay: false,
  },

  loading: {
    type: "circular",
    size: "var(--eli-loading-size)",
    color: "",
    text: "",
    vertical: false,
  },

  popup: {
    position: "bottom",
    round: false,
    closeable: false,
    closeOnClickOverlay: true,
    duration: 300,
    height: undefined,
    width: undefined,
  },

  backtop: {
    positionMode: "viewport",
    right: "1rem",
    bottom: "5rem",
    offset: 200,
    duration: 300,
    immediate: false,
    zIndex: undefined,
  },

  navigationBar: {
    showBack: false,
    statusBar: true,
    statusBarHeight: "2.75rem",
    titleAlign: "auto",
    tabStyle: "pill",
  },

  radio: {
    shape: "round",
    disabled: false,
    labelDisabled: false,
    labelPosition: "right",
    iconSize: "1.125rem",
  },

  radioGroup: {
    direction: "vertical",
    disabled: false,
  },

  checkbox: {
    disabled: false,
    labelDisabled: false,
    labelPosition: "right",
    iconSize: "1.125rem",
  },

  checkboxGroup: {
    direction: "vertical",
    disabled: false,
  },

  switch: {
    size: "medium",
    disabled: false,
    loading: false,
  },
};
