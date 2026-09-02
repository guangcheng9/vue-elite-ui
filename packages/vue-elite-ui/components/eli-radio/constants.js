// RadioGroup 向子 Radio 注入的 provide key
// 独立成文件，避免 index.js <-> eli-radio.vue 之间的循环依赖
export const RADIO_GROUP_KEY = Symbol("radioGroup");
