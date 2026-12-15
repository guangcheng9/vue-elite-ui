import { defineAsyncComponent, h } from 'vue'

const examples = import.meta.env ? import.meta.glob('./dataExamples/*.vue') : {}
const raw = import.meta.env ? import.meta.glob('./dataExamples/*', { query: '?raw', import: 'default', eager: true }) : {}
const definitions = {
  'city-picker': ['CityPicker', [['offline', '默认区划'], ['mapped', '接口与字段映射']], { path: [], custom: [], searchable: true }],
  'rongmeibao-city-picker': ['RmbCityPicker', [['address', '收货地址'], ['freight', '运费筛选'], ['mine', '矿区四级联动']], { paths: { address: [], freight: [], mine: [] } }],
  upload: ['Upload', [['image', '图片'], ['video', '视频'], ['file', '附件']], { simulate: false }],
  'rongmeibao-upload': ['RmbUpload', [['pound', '磅单'], ['voucher', '付款凭证'], ['image', '上报图片'], ['contract', '合同附件'], ['video', '现场视频']]],
  calendar: ['Calendar', [['single', '单日'], ['range', '日期范围']], { dates: { single: '2026-12-11', range: ['2026-12-11', '2026-12-15'] }, marked: true }],
  'rongmeibao-calendar': ['RmbCalendar', [['quotation', '行情区间'], ['day', '报价日']], { dates: { quotation: ['2026-12-11', '2026-12-15'], day: '2026-12-11' } }],
  'date-picker': ['DatePicker', [['date', '日期'], ['datetime', '日期时间'], ['range', '日期区间']], { dates: { date: '', datetime: '2026-12-14 08:30', range: [] }, weekdays: false }],
  'rongmeibao-date-picker': ['RmbDatePicker', [['delivery', '装车时间'], ['receipt', '卸车时间'], ['quotation', '行情筛选']], { dates: { delivery: '2026-12-14 08:30', receipt: '', quotation: [] } }],
}
const flags = { searchable: '搜索', simulate: '模拟失败与重试', marked: '按月标记', weekdays: '禁选周末', disabled: '禁用' }
export function dataPreviews(business) {
  return Object.fromEntries(Object.entries(definitions).filter(([type]) => type.startsWith('rongmeibao-') === business)
    .map(([type, [name, scenes, initial]]) => {
      const load = examples[`./dataExamples/${name}.vue`]
      const component = load && defineAsyncComponent(load)
      const createState = () => ({ activeScene: scenes[0][0], disabled: false, ...JSON.parse(JSON.stringify(initial || {})) })
      return [type, {
        theme: business ? 'rongmeibao' : 'default', liveExample: true, createState,
        scenes: scenes.map(([key, label]) => ({ key, label })),
        controls: Object.entries(flags).filter(([key]) => key in createState()).map(([key, label]) => ({
          kind: 'toggle', key, label, when: state => key !== 'searchable' || state.activeScene === 'offline',
        })),
        render: state => h(component, { state }), toSourceState: state => state,
      }]
    }))
}
export function buildDataExample(type, state, files = raw) {
  const definition = definitions[type]
  if (!definition) return
  const source = files[`./dataExamples/${definition[0]}.vue`]
  const snapshot = JSON.stringify(state, null, 2).replaceAll('<', '\\u003c')
  return source.replace(/const \{ state \} = defineProps\(.+\)/, () => `import { reactive } from 'vue'\nconst state = reactive(${snapshot})`)
    .replace('<style scoped src="./example.css"></style>', () => `<style scoped>\n${files['./dataExamples/example.css']}</style>`)
}
