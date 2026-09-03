// CheckboxGroup 向子 Checkbox 注入的 provide key
// 独立成文件，避免 index.js <-> eli-checkbox.vue 之间的循环依赖
export const CHECKBOX_GROUP_KEY = Symbol("checkboxGroup");
