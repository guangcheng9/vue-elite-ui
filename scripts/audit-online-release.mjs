import process from 'node:process'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve, sep, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { compareComponentInventory, componentRoutesFromPageIds, parseVitePressPageIds } from './release/online-audit.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const baselinePath = resolve(root, 'releases/baselines/v0.0.1.json')
const baselineAuditPath = resolve(root, 'releases/baselines/v0.0.1-audit.json')
const catalogPath = resolve(root, 'releases/features/catalog.json')
const packagePath = resolve(root, 'packages/vue-elite-ui/package.json')
const args = process.argv.slice(2)
const options = {}
for (let i = 0; i < args.length; i += 1) {
  const key = args[i]
  if (!key.startsWith('--')) throw new Error(`无法识别参数：${key}`)
  const value = args[i + 1]
  if (!value || value.startsWith('--')) throw new Error(`${key} 需要取值`)
  if (options[key]) throw new Error(`${key} 重复`)
  options[key] = value
  i += 1
}

const baseUrl = new URL(options['--url'] || 'http://veui.rongmeibao.com:18765/')
if (!['http:', 'https:'].includes(baseUrl.protocol)) throw new Error('只支持 HTTP/HTTPS URL')
if (!baseUrl.pathname.endsWith('/')) baseUrl.pathname += '/'
const [baseline, baselineAudit, catalog, packageJson] = await Promise.all([
  readFile(baselinePath, 'utf8').then(JSON.parse),
  readFile(baselineAuditPath, 'utf8').then(JSON.parse),
  readFile(catalogPath, 'utf8').then(JSON.parse),
  readFile(packagePath, 'utf8').then(JSON.parse),
])

const componentDocs = Object.create(null)
function addMapping(page, components, origin) {
  if (componentDocs[page] && JSON.stringify(componentDocs[page]) !== JSON.stringify(components)) {
    throw new Error(`组件文档映射冲突：${page}（${origin}）`)
  }
  componentDocs[page] = [...new Set([...(componentDocs[page] || []), ...components])].sort()
}
for (const item of baselineAudit.componentToDocumentMapping || []) addMapping(item.page, item.components, 'v0.0.1 baseline audit')
for (const unit of catalog.units) {
  if (!Array.isArray(unit.componentDocs)) throw new Error(`功能 ${unit.id} 缺少显式 componentDocs 页面/组件映射`)
  for (const item of unit.componentDocs) addMapping(item.page, item.components, unit.id)
}
const componentDirectory = resolve(root, 'packages/docs/components')
const projectRoutes = (await readdir(componentDirectory, { withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
  .map(entry => `components/${entry.name.slice(0, -'.md'.length)}`)
  .sort()
const unmappedProjectRoutes = projectRoutes.filter(page => !componentDocs[page]?.length)
const staleMappedRoutes = Object.keys(componentDocs).filter(page => !projectRoutes.includes(page))
if (unmappedProjectRoutes.length || staleMappedRoutes.length) {
  throw new Error(`组件文档映射与项目文件不一致；未映射：${unmappedProjectRoutes.join(', ') || '无'}；已删除页面映射：${staleMappedRoutes.join(', ') || '无'}`)
}

let packageEvidence
if (options['--package-evidence']) {
  const evidencePath = resolve(root, options['--package-evidence'])
  packageEvidence = JSON.parse(await readFile(evidencePath, 'utf8'))
  packageEvidence.evidenceFile = relative(root, evidencePath).split(sep).join('/')
}

let pageIds
let responseMeta
try {
  const response = await fetch(baseUrl, { redirect: 'follow', signal: AbortSignal.timeout(20000) })
  responseMeta = { status: response.status, finalUrl: response.url }
  if (!response.ok) throw new Error(`线上首页返回 HTTP ${response.status}`)
  pageIds = parseVitePressPageIds(await response.text())
} catch (error) {
  const report = {
    schemaVersion: 2,
    baseline: baseline.version,
    generatedAt: new Date().toISOString(),
    requestedUrl: baseUrl.href,
    result: 'inconclusive',
    error: error.message,
    targetPackageName: packageJson.name,
    limitations: ['仅读取线上首页以发现 VitePress 页面清单；无法解析时不会逐条探测页面作为替代。'],
  }
  if (options['--output']) {
    const outputPath = resolve(root, options['--output'])
    const outputRelative = relative(root, outputPath)
    if (outputRelative === '..' || outputRelative.startsWith(`..${sep}`) || isAbsolute(outputRelative)) throw new Error('报告输出路径必须位于仓库根目录内', { cause: error })
    await mkdir(dirname(outputPath), { recursive: true })
    await writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  }
  console.log(JSON.stringify(report, null, 2))
  process.exitCode = 1
}

if (pageIds) {
  const comparison = compareComponentInventory({
    projectRoutes,
    onlineRoutes: componentRoutesFromPageIds(pageIds),
    pageIds,
    componentDocs,
    packageEvidence,
    expectedPackageName: packageJson.name,
  })
  const baselineRoutes = new Set((baseline.pages || []).filter(page => page.startsWith('components/')))
  const baselineComponents = new Set(baseline.components || [])
  const onlineRoutesBeyondSourceCandidate = comparison.onlineDocs
    .filter(item => !baselineRoutes.has(item.page))
    .map(item => ({ page: item.page, components: item.components }))
  const onlineComponentsBeyondSourceCandidate = comparison.packageVerification.onlineDocComponents
    .filter(name => !baselineComponents.has(name))
    .sort()
  const onlineComponentsMissingFromSourceCandidate = [...baselineComponents]
    .filter(name => !comparison.packageVerification.onlineDocComponents.includes(name))
    .sort()
  const sourceCandidateMatchesOnlineDocs = onlineComponentsBeyondSourceCandidate.length === 0
    && onlineComponentsMissingFromSourceCandidate.length === 0
  const baselineReconciliationStatus = comparison.packageVerification.status === 'unverified'
    ? 'package-unverified'
    : sourceCandidateMatchesOnlineDocs ? 'matches-source-candidate' : 'differs-from-source-candidate'
  const result = comparison.result === 'scope-match' && !sourceCandidateMatchesOnlineDocs
    ? 'baseline-scope-mismatch'
    : comparison.result
  const report = {
    schemaVersion: 2,
    baseline: baseline.version,
    sourceCandidate: baseline.sourceCommit,
    generatedAt: new Date().toISOString(),
    baselineReconciliation: {
      sourceCandidateComponentCount: baselineComponents.size,
      status: baselineReconciliationStatus,
      sourceCandidateComponentRouteCount: baselineRoutes.size,
      onlineComponentRoutesBeyondSourceCandidate: onlineRoutesBeyondSourceCandidate,
      onlineComponentExportsBeyondSourceCandidate: onlineComponentsBeyondSourceCandidate,
      sourceCandidateComponentsMissingFromOnlineDocs: onlineComponentsMissingFromSourceCandidate,
      sourceCandidateMatchesOnlineDocs,
      interpretation: '此差异仅比较线上首页发布目录/项目显式路由映射与历史源码候选，不是已发布包证据，也不代表路由错误；必须以 registry tarball 导出清单完成包对应核验。',
    },
    onlineInventorySource: {
      requestedUrl: baseUrl.href,
      finalUrl: responseMeta.finalUrl,
      homepageHttpStatus: responseMeta.status,
      method: 'single homepage GET; parse VitePress window.__VP_HASH_MAP__ route inventory',
    },
    projectInventorySource: {
      docsDirectory: 'packages/docs/components',
      componentExportPackage: packageJson.name,
      packageVersionInWorkspace: packageJson.version,
      note: '工作区 package.json 只用于识别包名；不作为已发布组件包的证据。',
    },
    ...comparison,
    result,
  }
  const output = `${JSON.stringify(report, null, 2)}\n`
  if (options['--output']) {
    const outputPath = resolve(root, options['--output'])
    const outputRelative = relative(root, outputPath)
    if (outputRelative === '..' || outputRelative.startsWith(`..${sep}`) || isAbsolute(outputRelative)) throw new Error('报告输出路径必须位于仓库根目录内')
    await mkdir(dirname(outputPath), { recursive: true })
    await writeFile(outputPath, output, 'utf8')
    console.log(`项目/线上组件路由及包范围审计：${comparison.result}；报告：${options['--output']}`)
  } else {
    console.log(output)
  }
  if (result !== 'scope-match') process.exitCode = 1
}


