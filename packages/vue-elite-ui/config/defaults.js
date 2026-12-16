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
  input: { clearable: false, readonly: false, disabled: false },
  search: { clearable: true, showCancel: false, readonly: false, disabled: false },
  textarea: { rows: 3, autosize: false, showCount: false, readonly: false, disabled: false },
  picker: { disabled: false },
  formItem: { required: false },
  form: { focusOnError: true },
  tabs: { stretch: true },
  badge: { max: 99, showZero: false },
  empty: { description: '暂无数据' },
  cell: { border: true, disabled: false },
  cellGroup: { inset: false, border: true },
  divider: { dashed: false, contentPosition: 'center' },
  skeleton: { rows: 3, animated: true },
  image: { fit: 'cover', lazy: false },
  imagePreview: { loop: false, maxZoom: 4 },
  dropdownMenu: { closeOnClickOutside: true, disabled: false },
  dropdownItem: { disabled: false },
  pullRefresh: { threshold: 64, successDuration: 600, disabled: false },
  swipeCell: { closeOnClickOutside: true, disabled: false },
  list: { pageSize: 10, pageStyle: 'pager', autoLoad: false },
  dialog: { showCancel: true, cancelText: '取消', confirmText: '确定', closeOnClickOverlay: false },
  actionSheet: { cancelText: '取消', closeOnClickOverlay: true },
  cityPicker: { levels: 3, searchable: true, lazy: false, remoteSearch: false, disabled: false },
  calendar: { mode: 'single', disabled: false },
  datePicker: { mode: 'date', disabled: false },
  upload: { mediaType: 'file', valueFormat: 'object', maxCount: 9, maxSize: 0, multiple: true, disabled: false },
  rmbCityPicker: { variant: 'address' },
  rmbCalendar: { variant: 'quotation' },
  rmbDatePicker: { variant: 'delivery' },
  rmbUpload: { variant: 'image', valueFormat: 'url', maxSize: 10 * 1024 * 1024 },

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
    clickable: undefined,
    ellipsis: false,
    maxWidth: undefined,
  },

  rmbRadio: { variant: 'default', disabled: false, allowClear: false },
  rmbRadioGroup: { direction: 'vertical', disabled: false, allowClear: false },
  rmbCheckbox: { variant: 'default', disabled: false, indeterminate: false },
  rmbCheckboxGroup: { direction: 'vertical', disabled: false },
  rmbTag: {
    variant: 'default', plain: false, round: false, mark: false,
    closeable: false, clickable: false, ellipsis: false, maxWidth: '100%',
  },
  rmbNavigationBar: { variant: 'page' },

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
    position: 'static',
    placeholder: true,
    offsetTop: 0,
    zIndex: undefined,
    background: undefined,
    foregroundColor: undefined,
    showBack: false,
    statusBar: true,
    statusBarHeight: "2.75rem",
    titleAlign: "auto",
    tabStyle: "pill",
  },

  radio: {
    shape: "round",
    iconType: 'dot',
    appearance: 'control',
    block: false,
    allowClear: false,
    disabled: false,
    labelDisabled: false,
    labelPosition: "right",
    iconSize: "1.125rem",
  },

  radioGroup: {
    allowClear: false,
    direction: "vertical",
    disabled: false,
  },

  checkbox: {
    shape: 'square',
    appearance: 'control',
    block: false,
    indeterminate: false,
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
