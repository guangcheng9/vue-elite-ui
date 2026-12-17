import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { compareVersions, expandSelection, normalizeComponentDocMapping, normalizeVersion, parseComponentExports, validateCatalog, validateComponentDocMapping, validatePlan } from './release/core.mjs'
import { compareComponentInventory, componentRoutesFromPageIds, parseVitePressPageIds } from './release/online-audit.mjs'
import { createPublishedPackageEvidence } from './release/published-package.mjs'
import { reviewMarkdown } from './release/approval.mjs'

assert.equal(normalizeVersion('v0.0.2'), '0.0.2')
assert.equal(compareVersions('0.0.2', '0.0.1'), 1)
assert.equal(compareVersions('1.0.0-rc.2', '1.0.0-rc.10'), -1)
assert.throws(() => normalizeVersion('01.0.0'), /SemVer/)

const sharedDocMap = [
  { page: 'components/radio', components: ['EliRadio', 'EliRadioGroup'] },
  { page: 'components/button', components: ['EliButton'] },
]
assert.deepEqual(validateComponentDocMapping(['EliButton', 'EliRadio', 'EliRadioGroup'], ['index', 'components/button', 'components/radio', 'guide/index'], sharedDocMap), [])
assert.match(validateComponentDocMapping(['EliButton', 'EliMissing'], ['components/button'], [{ page: 'components/button', components: ['EliButton'] }]).join('\n'), /缺少文档映射/)
assert.match(validateComponentDocMapping(['EliButton'], ['components/button', 'components/unused'], [{ page: 'components/button', components: ['EliButton'] }]).join('\n'), /没有对应导出/)
assert.match(validateComponentDocMapping(['EliButton'], ['components/button', 'components/alias'], [
  { page: 'components/button', components: ['EliButton'] },
  { page: 'components/alias', components: ['EliButton'] },
]).join('\n'), /重复归属/)
assert.match(validateComponentDocMapping(['EliButton', 'EliButton'], ['components/button'], [{ page: 'components/button', components: ['EliButton'] }]).join('\n'), /导出清单包含重复项/)
assert.match(validateComponentDocMapping(['EliButton'], ['components/button', 'components/button'], [{ page: 'components/button', components: ['EliButton'] }]).join('\n'), /页面清单包含重复路由/)
assert.deepEqual(normalizeComponentDocMapping([{ page: 'components/radio', components: ['EliRadioGroup', 'EliRadio'] }]), [
  { page: 'components/radio', components: ['EliRadio', 'EliRadioGroup'] },
])

function makeNpmTarball(files) {
  const blocks = []
  for (const [name, contentValue] of Object.entries(files)) {
    const content = Buffer.from(contentValue)
    const header = Buffer.alloc(512)
    header.write(name, 0, 100, 'utf8')
    header.write('0000644\0', 100, 8, 'ascii')
    header.write('0000000\0', 108, 8, 'ascii')
    header.write('0000000\0', 116, 8, 'ascii')
    header.write(content.length.toString(8).padStart(11, '0') + '\0', 124, 12, 'ascii')
    header.write('00000000000\0', 136, 12, 'ascii')
    header.fill(32, 148, 156)
    header[156] = 48
    header.write('ustar\0', 257, 6, 'ascii')
    header.write('00', 263, 2, 'ascii')
    const checksum = header.reduce((sum, value) => sum + value, 0)
    header.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii')
    blocks.push(header, content, Buffer.alloc((512 - (content.length % 512)) % 512))
  }
  blocks.push(Buffer.alloc(1024))
  return gzipSync(Buffer.concat(blocks))
}
const units = [
  { id: 'core', components: ['EliInput'], pages: ['components/input'], componentDocs: [{ page: 'components/input', components: ['EliInput'] }], modifiedComponents: [], modifiedPages: [], requiresUnits: [], requiresSourceUnits: [] },
  { id: 'search', components: ['EliSearch'], pages: ['components/search'], componentDocs: [{ page: 'components/search', components: ['EliSearch'] }], modifiedComponents: [], modifiedPages: [], requiresUnits: ['core'], requiresSourceUnits: [] },
  { id: 'cell', components: ['EliCell'], pages: ['components/cell'], componentDocs: [{ page: 'components/cell', components: ['EliCell'] }], modifiedComponents: [], modifiedPages: [], requiresUnits: [], requiresSourceUnits: ['search'] },
  { id: 'table', components: ['EliTable'], pages: ['components/table'], componentDocs: [{ page: 'components/table', components: ['EliTable'] }], modifiedComponents: [], modifiedPages: [], requiresUnits: [], requiresSourceUnits: ['cell'] },
]
assert.deepEqual(expandSelection(['search'], units), { selected: ['search', 'core'], addedDependencies: ['core'] })
assert.deepEqual(expandSelection(['search'], units, ['core']), { selected: ['search'], addedDependencies: [] })
assert.deepEqual(expandSelection(['table'], units), {
  selected: ['table', 'cell', 'search', 'core'],
  addedDependencies: ['cell', 'search', 'core'],
})
assert.deepEqual(expandSelection(['table'], units, ['core', 'search']), {
  selected: ['table', 'cell'],
  addedDependencies: ['cell'],
})
assert.throws(() => expandSelection(['missing'], units), /未知功能/)
assert.deepEqual(validateCatalog({ schemaVersion: 1, units }), [])
assert.match(validateCatalog({ schemaVersion: 1, units: [{ ...units[0], componentDocs: [] }] }).join('\n'), /缺少显式 componentDocs 映射/)
assert.match(validateCatalog({ schemaVersion: 1, units: [
  { ...units[0], requiresUnits: ['search'] },
  units[1],
] }).join('\n'), /循环/)

const baselineAudit = JSON.parse(readFileSync(new URL('../releases/baselines/v0.0.1-audit.json', import.meta.url), 'utf8'))
const baselineInventory = JSON.parse(readFileSync(new URL('../releases/baselines/v0.0.1.json', import.meta.url), 'utf8'))
assert.deepEqual(validateComponentDocMapping(baselineInventory.components, baselineInventory.pages, baselineAudit.componentToDocumentMapping), [])
const catalog = JSON.parse(readFileSync(new URL('../releases/features/catalog.json', import.meta.url), 'utf8'))
assert.deepEqual(validateCatalog(catalog), [])
assert.equal(expandSelection(['filter-list-interactions'], catalog.units).selected.length, catalog.units.length,
  '历史提交耦合必须显示为显式依赖，不能隐式带入前置功能')

const baseline = {
  version: 'v0.0.1',
  releasedFeatures: [],
}
const validPlan = {
  schemaVersion: 1,
  releaseId: 'v0.0.2',
  version: '0.0.2',
  baseline: 'v0.0.1',
  selectedFeatures: ['search', 'core'],
  excludedFeatures: ['cell', 'table'],
}
assert.deepEqual(validatePlan(validPlan, baseline, units), [])
assert.match(validatePlan({ ...validPlan, selectedFeatures: ['search'] }, baseline, units).join('\n'), /缺少功能依赖/)
assert.match(validatePlan({ ...validPlan, excludedFeatures: [] }, baseline, units).join('\n'), /excludedFeatures/)
const rebuildPlan = { ...validPlan, releaseId: 'v0.0.1', version: '0.0.1', rebuildBaseline: true }
assert.deepEqual(validatePlan(rebuildPlan, baseline, units, { allowBaselineRebuild: true }), [])
assert.match(reviewMarkdown({ ...rebuildPlan, kind: 'scope', reviewHash: 'test', counts: { totalExports: 1, inherited: 0, added: 1, modified: 0, componentPages: 1, allPages: 1 }, added: ['EliButton'], modified: [], components: ['EliButton'], pages: ['components/button'], componentDocs: [{ page: 'components/button', components: ['EliButton'] }], features: [], excluded: [] }), /待用户确认的发布清单/)
assert.match(validatePlan(rebuildPlan, baseline, units).join('\n'), /仅显式重建流程/)
assert.deepEqual(parseComponentExports(`export { EliButton, EliInput as EliTextInput, createConfig, ELITE_UI_CONFIG_KEY }`), ['EliButton', 'EliInput'])

const vitePressHtml = `<script>window.__VP_HASH_MAP__=JSON.parse("{\\"components_button.md\\":\\"a1\\",\\"components_radio.md\\":\\"b2\\",\\"guide_index.md\\":\\"c3\\",\\"index.md\\":\\"d4\\"}")</script>`
const onlinePageIds = parseVitePressPageIds(vitePressHtml)
assert.deepEqual(componentRoutesFromPageIds(onlinePageIds), ['components/button', 'components/radio'])
const publishedTarball = makeNpmTarball({
  'package/package.json': JSON.stringify({ name: 'vue-elite-ui', version: '0.0.1' }),
  'package/dist/vue-elite-ui.es.js': 'const a=1,b=2; export { a as EliButton, b as EliRadio };',
})
const publishedIntegrity = `sha512-${createHash('sha512').update(publishedTarball).digest('base64')}`
const extractedEvidence = createPublishedPackageEvidence({
  tarball: publishedTarball,
  registryMetadata: { name: 'vue-elite-ui', version: '0.0.1', dist: { integrity: publishedIntegrity, tarball: 'https://registry.example.test/vue-elite-ui.tgz' } },
  registry: 'https://registry.example.test/',
  verifiedBy: 'release-test',
})
assert.deepEqual(extractedEvidence.components, ['EliButton', 'EliRadio'])
assert.equal(extractedEvidence.version, '0.0.1')
assert.throws(() => createPublishedPackageEvidence({
  tarball: publishedTarball,
  registryMetadata: { name: 'vue-elite-ui', version: '0.0.1', dist: { integrity: 'sha512-wrong' } },
  registry: 'https://registry.example.test/',
  verifiedBy: 'release-test',
}), /integrity 与 registry metadata 不匹配/)
const packageEvidence = {
  schemaVersion: 1,
  source: 'registry-tarball',
  registry: 'https://registry.example.test/',
  name: 'vue-elite-ui',
  version: '0.0.1',
  integrity: 'sha512-example',
  tarballSha256: 'a'.repeat(64),
  verifiedBy: 'release-test',
  verifiedAt: '2026-12-16T00:00:00.000Z',
  components: ['EliButton', 'EliRadio', 'EliRadioGroup'],
}
const routeComparison = compareComponentInventory({
  projectRoutes: ['components/button', 'components/input', 'components/radio'],
  onlineRoutes: componentRoutesFromPageIds(onlinePageIds),
  pageIds: onlinePageIds,
  componentDocs: {
    'components/button': ['EliButton'],
    'components/input': ['EliInput'],
    'components/radio': ['EliRadio', 'EliRadioGroup'],
  },
  packageEvidence,
  expectedPackageName: 'vue-elite-ui',
})
assert.equal(routeComparison.result, 'scope-match')
assert.deepEqual(routeComparison.projectOnlyNotYetOnline, ['components/input'])
assert.deepEqual(routeComparison.onlineOnlyNotInProject, [])
assert.equal(routeComparison.counts.nonComponentPagesIgnored, 2)
const packageMismatch = compareComponentInventory({
  projectRoutes: ['components/button', 'components/radio'],
  onlineRoutes: ['components/button', 'components/radio'],
  pageIds: onlinePageIds,
  componentDocs: { 'components/button': ['EliButton'], 'components/radio': ['EliRadio', 'EliRadioGroup'] },
  packageEvidence: { ...packageEvidence, components: ['EliButton', 'EliRadio'] },
})
assert.equal(packageMismatch.result, 'package-component-mismatch')
const wrongPackageName = compareComponentInventory({
  projectRoutes: ['components/button', 'components/radio'],
  onlineRoutes: ['components/button', 'components/radio'],
  pageIds: onlinePageIds,
  componentDocs: { 'components/button': ['EliButton'], 'components/radio': ['EliRadio', 'EliRadioGroup'] },
  packageEvidence,
  expectedPackageName: '@wrong/package',
})
assert.equal(wrongPackageName.result, 'package-unverified')
const missingEvidenceAudit = compareComponentInventory({
  projectRoutes: ['components/button', 'components/radio'],
  onlineRoutes: ['components/button', 'components/radio'],
  pageIds: onlinePageIds,
  componentDocs: { 'components/button': ['EliButton'], 'components/radio': ['EliRadio', 'EliRadioGroup'] },
  packageEvidence: { ...packageEvidence, verifiedAt: undefined },
  expectedPackageName: 'vue-elite-ui',
})
assert.equal(missingEvidenceAudit.result, 'package-unverified')
const routeMismatch = compareComponentInventory({
  projectRoutes: ['components/button'],
  onlineRoutes: ['components/button', 'components/removed'],
  pageIds: onlinePageIds,
  componentDocs: { 'components/button': ['EliButton'] },
  packageEvidence,
})
assert.equal(routeMismatch.result, 'component-route-mismatch')

console.log('选择依赖、SemVer、功能目录、组件文档路由与发布包范围检查通过')



