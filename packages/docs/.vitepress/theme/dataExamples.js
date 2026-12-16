import { defineAsyncComponent, h } from 'vue'

const examples = import.meta.env ? import.meta.glob('./dataExamples/*.vue') : {}
const raw = import.meta.env ? import.meta.glob('./dataExamples/*', { query: '?raw', import: 'default', eager: true }) : {}
// Text controls use the same live SFC and snapshot pipeline as the data pickers.
const definitions = {
  input: ['Input', [['order', '运单号'], ['unit', '前后缀'], ['password', '密码输入']],
    { order: '001206', weight: '32.5', clearable: true, readonly: false }],
  search: ['Search', [['order', '运单搜索'], ['action', '自定义操作']],
    { keyword: '', submitted: '', showCancel: false, clearable: true, notice: '' }],
  textarea: ['Textarea', [['note', '发货备注'], ['count', '自定义计数']],
    { note: '请在到达前联系收货人。', autosize: true, showCount: true, readonly: false }],
  picker: ['Picker', [['settlement', '结算方式'], ['mapped', '接口重试'], ['empty', '空数据']], { value: '', mapped: '' }],
  'form-item': ['FormItem', [['contact', '独立字段'], ['error', '外部错误']], { contact: '', code: 'YD-1026', required: true }],
  form: ['Form', [['shipping', '发货单'], ['retry', '附件重试']], {
    model: { contact: '', payment: '', region: ['140000', '140100', '140105'], date: '2026-12-18' },
  }],
  tabs: ['Tabs', [['orders', '运单状态'], ['scroll', '横向滚动']], { selected: 0, section: '装车信息', stretch: true }],
  badge: ['Badge', [['count', '未读数量'], ['dot', '圆点提醒'], ['text', '文字徽标']], { count: 102, showZero: false, hidden: false }],
  empty: ['Empty', [['orders', '暂无运单'], ['filter', '无匹配结果']], { filtered: true }],
  cell: ['Cell', [['address', '收货地址'], ['switch', '消息开关']], { alternate: false, notify: true }],
  'cell-group': ['CellGroup', [['order', '运单详情'], ['receipt', '签收信息']], { inset: true, border: true, expanded: false }],
  divider: ['Divider', [['detail', '运单详情'], ['position', '文字位置'], ['vertical', '同行分隔']],
    { dashed: false, accent: false, compact: false }],
  skeleton: ['Skeleton', [['orders', '运单列表'], ['custom', '自定义占位']],
    { loading: true, animated: true, avatar: true, title: true }],
  image: ['Image', [['crop', '裁剪与圆角'], ['error', '失败重试']],
    { contain: false, right: false, lazy: false, recovered: false }],
  'image-preview': ['ImagePreview', [['proofs', '运单凭证'], ['upload', '上传联动'], ['error', '异常状态']],
    { show: false, index: 0, loop: false, emptyGallery: false, notice: '' }],
  'dropdown-menu': ['DropdownMenu', [['orders', '运单查询'], ['simple', '单选与多选']],
    { keyword: '', submitted: '', status: '全部', city: [], sort: 0, cargo: [], page: 1, closeOnClickOutside: true }],
  'dropdown-item': ['DropdownItem', [['options', '选项筛选'], ['custom', '重量范围'], ['empty', '空选项']],
    { payment: 0, modes: [], weight: 0 }],
  'pull-refresh': ['PullRefresh', [['orders', '更新运单'], ['retry', '失败重试']],
    { latest: 1208, failed: false }],
  'swipe-cell': ['SwipeCell', [['both', '两侧操作'], ['right', '仅右侧']],
    { orders: ['YD-1206', 'YD-1207', 'YD-1208'], marked: [], closeOnClickOutside: true }],
  list: ['List', [['none', '不分页'], ['manual', '分页 · 页面控制'], ['client', '前端分页'], ['server', '后端分页'], ['more', '追加与重试']],
    { status: 0, pages: { manual: 1, client: 1, server: 1 }, autoLoad: false }],
  dialog: ['Dialog', [['remove', '删除确认'], ['notice', '单按钮提示'], ['async', '异步重试']],
    { show: false, overlay: false, notice: '', failed: false }],
  'action-sheet': ['ActionSheet', [['order', '运单操作'], ['custom', '自定义选项'], ['async', '异步选择']],
    { show: false, overlay: true, notice: '' }],
  'city-picker': ['CityPicker', [['offline', '默认区划'], ['mapped', '接口与字段映射']], { path: [], custom: [], searchable: true }],
  'rongmeibao-city-picker': ['RmbCityPicker', [['address', '收货地址'], ['freight', '运费筛选'], ['mine', '矿区四级联动']], { paths: { address: [], freight: [], mine: [] } }],
  upload: ['Upload', [['image', '图片'], ['video', '视频'], ['file', '附件']], { simulate: false }],
  'rongmeibao-upload': ['RmbUpload', [['pound', '磅单'], ['voucher', '付款凭证'], ['image', '上报图片'], ['contract', '合同附件'], ['video', '现场视频']]],
  calendar: ['Calendar', [['single', '单日'], ['range', '日期范围']], { dates: { single: '2026-12-11', range: ['2026-12-11', '2026-12-15'] }, marked: true }],
  'rongmeibao-calendar': ['RmbCalendar', [['quotation', '行情区间'], ['day', '报价日']], { dates: { quotation: ['2026-12-11', '2026-12-15'], day: '2026-12-11' } }],
  'date-picker': ['DatePicker', [['date', '日期'], ['datetime', '日期时间'], ['range', '日期区间']], { dates: { date: '', datetime: '2026-12-14 08:30', range: [] }, weekdays: false }],
  'rongmeibao-date-picker': ['RmbDatePicker', [['delivery', '装车时间'], ['receipt', '卸车时间'], ['quotation', '行情筛选']], { dates: { delivery: '2026-12-14 08:30', receipt: '', quotation: [] } }],
}
const flags = {
  closeOnClickOutside: '点击外部收起',
  clearable: '可清空', showCancel: '显示取消', autosize: '自动增高', showCount: '字数统计', readonly: '只读',
  dashed: '虚线', accent: '主题色', compact: '紧凑间距',
  loading: '加载中', animated: '动画', avatar: '头像', title: '标题',
  contain: '完整显示', right: '靠右对齐', lazy: '懒加载', loop: '循环切换', emptyGallery: '空列表',
  inset: '卡片模式', border: '分隔线',
  overlay: '点遮罩关闭', stretch: '等分宽度', showZero: '显示零值', hidden: '隐藏徽标', autoLoad: '自动加载',
  required: '必填', searchable: '搜索', simulate: '模拟失败与重试', marked: '按月标记', weekdays: '禁选周末', disabled: '禁用',
}
export function dataPreviews(business) {
  return Object.fromEntries(Object.entries(definitions).filter(([type]) => type.startsWith('rongmeibao-') === business)
    .map(([type, [name, scenes, initial]]) => {
      const load = examples[`./dataExamples/${name}.vue`]
      const component = load && defineAsyncComponent(load)
      const defaults = ['badge', 'cell-group', 'divider', 'skeleton', 'image', 'image-preview'].includes(type) ? {} : { disabled: false }
      const createState = () => ({ activeScene: scenes[0][0], ...defaults, ...JSON.parse(JSON.stringify(initial || {})) })
      return [type, {
        theme: business ? 'rongmeibao' : 'default', liveExample: true, createState,
        scenes: scenes.map(([key, label]) => ({ key, label })),
        controls: Object.entries(flags).filter(([key]) => key in defaults || key in (initial || {})).map(([key, label]) => ({
          kind: 'toggle', key, label: key === 'disabled' && type === 'dialog' ? '禁用确认'
            : key === 'disabled' && type === 'action-sheet' ? '禁用选项' : label, when: state => {
            if (type === 'image') return state.activeScene === 'crop' && (key !== 'right' || !state.contain)
            if (type === 'image-preview') return key === 'loop' ? state.activeScene === 'proofs' : state.activeScene === 'error'
            if (type === 'skeleton' && key !== 'loading') return state.loading && (key === 'animated' || state.activeScene === 'orders')
            if (type === 'dialog' && key === 'disabled') return state.activeScene !== 'notice'
            if (key === 'searchable') return state.activeScene === 'offline'
            if (key === 'autoLoad') return state.activeScene === 'more'
            if (key === 'showZero') return state.activeScene === 'count'
            if (key === 'disabled' && type === 'empty') return state.activeScene === 'filter'
            return true
          },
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
