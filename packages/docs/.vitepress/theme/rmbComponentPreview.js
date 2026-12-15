export function createRmbComponentState(type) {
  const common = { activeScene: 'form', disabled: false, notice: '' };
  if (type === 'rongmeibao-radio') return { ...common, value: '直接输入', bank: 'card-a', showNumber: false, coal: '块煤', standalone: 0, direction: 'horizontal', customIcon: false };
  if (type === 'rongmeibao-checkbox') return { ...common, activeScene: 'agreement', agreed: false, selected: ['w1'], expanded: false, mixed: true, square: false, draft: ['块煤'], committed: ['块煤'], editing: true };
  if (type === 'rongmeibao-tag') return { ...common, activeScene: 'presets', visible: true, plain: false, size: 'medium', custom: false };
  return { ...common, activeScene: 'page', activeTab: 'all', statusBar: false, inverse: false, position: 'fixed', placeholder: true, extended: true, search: '', submitted: '', height: 0, placeholderHeight: 0, alpha: 0 };
}

// 使用原始文件，避免生产构建压缩函数后破坏复制出的源码。
const sources = import.meta.env ? import.meta.glob('./rmbExamples/*', { query: '?raw', import: 'default', eager: true }) : {}
export function buildRmbComponentSource(type, state, files = sources) {
  const name = type.slice('rongmeibao-'.length).split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('')
  const template = files[`./rmbExamples/${name}.vue`]
  const style = files['./rmbExamples/example.css']
  const snapshot = JSON.stringify({ ...createRmbComponentState(type), ...state }, null, 2).replaceAll('<', '\\u003c')
  return template
    .replace(/const \{ state \} = defineProps\(.+\)/, () => `import { reactive } from 'vue'\nconst state = reactive(${snapshot})`)
    .replace('<style scoped src="./example.css"></style>', () => `<style scoped>\n${style}</style>`)
}
