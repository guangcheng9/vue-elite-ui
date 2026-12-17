import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseVitePressPageIds, componentRoutesFromPageIds } from './release/online-audit.mjs'
import { readNpmTarball, parsePublishedComponentExports } from './release/published-package.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = Object.fromEntries(process.argv.slice(2).reduce((all, arg, i, list) => arg.startsWith('--') ? [...all, [arg.slice(2), list[i + 1]]] : all, []))
if (!args.lock || !args.target || !args.out) throw new Error('Usage: node scripts/verify-first-docs-deploy.mjs --lock <lock.json> --target <deployment-target.json> --out <audit.json>')
const readJson = p => JSON.parse(readFileSync(resolve(root, p), 'utf8').replace(/^\uFEFF/, ''))
const lockPath = resolve(root, args.lock)
const lock = readJson(args.lock)
const target = readJson(args.target)
if (lock.rebuildBaseline !== true || lock.baseline?.onlineVerified !== false) throw new Error('这不是待核验的首次发布锁')
const artifactDir = join(dirname(resolve(root, lock.sourceDirectory)), 'artifacts')
const manifest = readJson(join(artifactDir, 'release-artifacts.json'))
const hash = b => createHash('sha256').update(b).digest('hex')
const pkgPath = join(artifactDir, manifest.package.path)
const sitePath = join(artifactDir, manifest.docsSite.path)
const pkg = readFileSync(pkgPath)
if (hash(pkg) !== manifest.package.sha256) throw new Error('本地 tgz hash 与 manifest 不符')
if (!manifest.docsSite.files?.length || !manifest.docsSite.files.every(item => readFileSync(join(sitePath, item.path)))) throw new Error('冻结文档站文件清单不完整')
const githubUrl = 'https://github.com/guangcheng9/vue-elite-ui'
const localGithub = manifest.docsSite.files.some(item => readFileSync(join(sitePath, item.path)).includes(Buffer.from(githubUrl)))
if (!localGithub) throw new Error('本地冻结站点中缺少预期 GitHub 地址')
const entries = readNpmTarball(pkg)
const esm = entries.get('package/dist/vue-elite-ui.es.js')
if (!esm) throw new Error('tgz 中找不到 package/dist/vue-elite-ui.es.js')
const exports = parsePublishedComponentExports(esm.toString('utf8')).sort()
if (JSON.stringify(exports) !== JSON.stringify([...lock.components].sort())) throw new Error('tgz 导出与发布 lock 组件清单不一致')
const response = await fetch(target.siteUrl, { cache: 'no-store' })
if (!response.ok) throw new Error(`线上首页 HTTP ${response.status}`)
const html = await response.text()
const pageIds = parseVitePressPageIds(html)
const onlineRoutes = componentRoutesFromPageIds(pageIds)
const expectedRoutes = [...new Set(lock.pages.filter(x => x.startsWith('components/')))].sort()
if (JSON.stringify(onlineRoutes) !== JSON.stringify(expectedRoutes)) throw new Error(`线上组件页路由与 lock 不一致：线上 ${onlineRoutes.length}，预期 ${expectedRoutes.length}`)
const expectedPageIds = expectedRoutes.map(x => `${x.replaceAll('/', '_')}.md`).sort()
const actualPageIds = pageIds.filter(x => /^components_.+\.md$/.test(x)).sort()
if (JSON.stringify(actualPageIds) !== JSON.stringify(expectedPageIds)) throw new Error('线上 VitePress 页面目录与 lock 页面集合不一致')
const gh = githubUrl
const assets = [...html.matchAll(/(?:src|href)="([^"]+\.js(?:\?[^"]*)?)"/g)].map(x => new URL(x[1], target.siteUrl).href)
let githubFound = html.includes(gh)
for (const url of assets) {
  const r = await fetch(url, { cache: 'no-store' })
  if (!r.ok) continue
  if ((await r.text()).includes(gh)) { githubFound = true; break }
}
if (!githubFound) throw new Error('线上首页及其直接引用 JS 中未发现预期 GitHub 地址')
const audit = {
  schemaVersion: 1, kind: 'first-release-docs-deployment', releaseId: lock.releaseId, version: lock.version,
  verifiedAt: new Date().toISOString(), verifiedBy: process.env.USERNAME || process.env.USER || 'operator',
  source: 'frozen-local-release-artifacts-and-live-http-audit', siteUrl: target.siteUrl,
  lockSha256: hash(readFileSync(lockPath)), scopeHash: lock.scopeHash,
  package: { name: 'vue-elite-ui', version: lock.version, sha256: hash(pkg), components: exports },
  docsSite: { sha256: manifest.docsSite.sha256, onlineRoutes, pageCount: pageIds.length, componentPageCount: onlineRoutes.length, githubUrl: gh, githubUrlVerified: true },
  result: 'verified', limitations: ['首次发布证据来自经审核的本地锁定 tgz 与部署后 HTTP 路由核验；不代表 npm registry 发布。']
}
const out = resolve(root, args.out)
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, `${JSON.stringify(audit, null, 2)}\n`, 'utf8')
console.log(`首次发布线上审计通过：${exports.length} 个导出、${onlineRoutes.length} 个组件页；证据 ${args.out}`)
