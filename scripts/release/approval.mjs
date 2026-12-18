import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { normalizeComponentDocMapping, sortUnique, validateComponentDocMapping } from './core.mjs'

export const json = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
export const digest = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex')
export const fileDigest = path => digest(readFileSync(path))
export function inside(root, path) {
  const resolved = resolve(root, path)
  const rel = relative(root, resolved)
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) throw new Error('Path outside workspace: ' + path)
  return resolved
}
export function save(path, data) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n')
}
export function stateRoot(root) { return inside(root, process.env.RELEASE_STATE_DIR || 'releases') }
export function readOptions(args, allowed) {
  const options = {}
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i]?.replace(/^--/, '')
    if (!args[i]?.startsWith('--') || !allowed.includes(key) || options[key] || !args[i + 1] || args[i + 1].startsWith('--')) throw new Error('Invalid option: ' + args[i])
    options[key] = args[i + 1]
  }
  return options
}
export function scopeReview(root, planPath) {
  const plan = json(inside(root, planPath))
  if (!/^v\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(plan.releaseId)) throw new Error('Invalid releaseId')
  const baselinePath = join(root, 'releases/baselines', `${plan.baseline}.json`)
  const catalogPath = join(root, 'releases/features/catalog.json')
  const baseline = json(baselinePath)
  const catalog = json(catalogPath)
  if (fileDigest(catalogPath) !== plan.featureCatalogSha256) throw new Error('计划与功能目录哈希不一致')
  const ids = sortUnique([...(baseline.releasedFeatures || []), ...plan.selectedFeatures])
  const units = ids.map(id => {
    const unit = catalog.units.find(unit => unit.id === id)
    if (!unit) throw new Error('Unknown feature: ' + id)
    return unit
  })
  const selected = units.filter(unit => plan.selectedFeatures.includes(unit.id))
  const added = sortUnique(selected.flatMap(unit => unit.components))
  const modified = sortUnique(selected.flatMap(unit => unit.modifiedComponents))
  const components = sortUnique([...baseline.components, ...added])
  const pages = sortUnique([...baseline.pages, ...selected.flatMap(unit => unit.pages)])
  const mappingPath = join(root, 'releases/baselines/v0.0.1-audit.json')
  const componentDocs = normalizeComponentDocMapping([...json(mappingPath).componentToDocumentMapping, ...units.flatMap(unit => unit.componentDocs)])
  const errors = validateComponentDocMapping(components, pages, componentDocs)
  if (errors.length) throw new Error(errors.join('\n'))
  const review = {
    schemaVersion: 1, kind: 'scope', releaseId: plan.releaseId, version: plan.version,
    planSha256: fileDigest(inside(root, planPath)), baselineSha256: fileDigest(baselinePath), mappingSha256: fileDigest(mappingPath),
    featureCatalogSha256: fileDigest(catalogPath), sourceHead: plan.sourceHead, rebuildBaseline: plan.rebuildBaseline === true,
    sourcePatches: plan.sourcePatches || [],
    counts: { totalExports: components.length, inherited: baseline.components.length, added: added.length, modified: modified.length, componentPages: componentDocs.length, allPages: pages.length },
    inherited: sortUnique(baseline.components), added, modified, components, pages, componentDocs,
    addedPages: sortUnique(selected.flatMap(unit => unit.pages)), modifiedPages: sortUnique(selected.flatMap(unit => unit.modifiedPages)),
    features: selected, excluded: plan.excludedFeatures.map(id => catalog.units.find(unit => unit.id === id)),
    packageDestination: 'local-only', productionDocs: 'requires-separate-target-and-artifact-approval',
  }
  return { ...review, reviewHash: digest(review) }
}
export function deploymentTarget(root, path) {
  const value = json(inside(root, path))
  const keys = ['host', 'port', 'user', 'webroot', 'siteUrl', 'identityFile', 'deploymentMode']
  if (Object.keys(value).some(key => !keys.includes(key))) throw new Error('Unknown target field')
  for (const key of ['host', 'user']) if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value[key] || '')) throw new Error('Invalid target ' + key)
  if (!['overlay', 'replace'].includes(value.deploymentMode)) throw new Error('deploymentMode 必须为 overlay 或 replace')
  if (!Number.isInteger(value.port) || value.port < 1 || value.port > 65535) throw new Error('Invalid SSH port')
  if (!/^\/www\/wwwroot\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value.webroot || '')) throw new Error('webroot 必须是宝塔站点的独立子目录')
  const url = new URL(value.siteUrl)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid siteUrl')
  if (typeof value.identityFile !== 'string' || !value.identityFile.startsWith('~/.ssh/') || value.identityFile.includes('..')) throw new Error('Identity must reference ~/.ssh/ without embedding a key')
  return value
}
export function docsReview(root, lockPath, targetPath) {
  const lock = json(inside(root, lockPath))
  const planPath = join(stateRoot(root), 'plans', `${lock.releaseId}.json`)
  const plan = json(planPath)
  const baseline = json(join(root, 'releases/baselines', `${plan.baseline}.json`))

  const scope = scopeReview(root, planPath)
  const artifactPath = inside(root, join(dirname(lock.sourceDirectory), 'artifacts/release-artifacts.json'))
  const manifest = json(artifactPath)
  if (lock.planSha256 !== scope.planSha256 || manifest.scopeHash !== lock.scopeHash) throw new Error('Lock/plan/artifact mismatch')
  const target = deploymentTarget(root, targetPath)
  const review = { schemaVersion: 1, kind: 'docs-deploy', releaseId: lock.releaseId, version: lock.version,
    scopeReviewHash: scope.reviewHash, lockSha256: fileDigest(inside(root, lockPath)), manifestSha256: fileDigest(artifactPath),
    scopeHash: lock.scopeHash, packageSha256: manifest.package.sha256, siteSha256: manifest.docsSite.sha256,
    historicalBaseline: { status: baseline.status, onlineVerified: baseline.onlineVerified === true },
    target, scope,
    actions: ['use-frozen-docs-site', target.deploymentMode === 'replace' ? 'delete-existing-webroot-files-except-.user.ini-and-.htaccess' : 'overlay-existing-files-without-deleting', 'no-sudo-no-permission-mutation', 'generic-homepage-check-only'],
    doesNot: ['npm-publish', 'github-upload', 'atomic-cutover', 'automatic-rollback', 'confirm-historical-baseline'],
  }
  return { ...review, reviewHash: digest(review) }
}
export function approvalPath(root, review) { return join(stateRoot(root), 'approvals', `${review.releaseId}.${review.kind}.json`) }
export function assertApproval(root, review) {
  const path = approvalPath(root, review)
  if (!existsSync(path)) throw new Error(`缺少明确用户确认：先展示 release:review 清单并等待用户回复，再 release:approve（${review.kind}）`)
  const approval = json(path)
  const date = Date.parse(approval.approvedAt)
  if (approval.reviewHash !== review.reviewHash || approval.kind !== review.kind || !approval.approvedBy?.trim() || !approval.confirmation?.trim()
    || !Number.isFinite(date) || date > Date.now() + 60000
    || (review.kind === 'docs-deploy' && Date.now() - date > 24 * 60 * 60 * 1000)) throw new Error('确认已过期或清单/制品/目标发生变化，请重新向用户确认')
  return approval
}
export function reviewMarkdown(review) {
  const scope = review.scope || review
  const rows = scope.componentDocs.map(item => {
    const kinds = item.components.map(name => scope.added.includes(name) ? '新增' : scope.modified.includes(name) ? '修改' : '继承')
    return `| ${item.page} | ${item.components.join(', ')} | ${[...new Set(kinds)].join('/')} |`
  })
  return [
    `# ${scope.releaseId} 待用户确认的发布清单`, '', `reviewHash: \`${review.reviewHash}\``, '',
    `总导出 ${scope.counts.totalExports}；继承 ${scope.counts.inherited}；新增 ${scope.counts.added}；修改 ${scope.counts.modified}（修改数与继承/新增可能重叠）；组件页 ${scope.counts.componentPages}；总页 ${scope.counts.allPages}。`,
    '', '## 逐页组件和分类', '| 文档页 | 组件导出 | 类型 |', '| --- | --- | --- |', ...rows, '',
    ...(scope.sourcePatches?.length ? ['## 纳入候选的定点文档修改', ...scope.sourcePatches.map(patch => `- ${patch.path}: ${patch.before} → ${patch.after}`), ''] : []),
    '## 本次功能与新增/修改内容', ...scope.features.flatMap(unit => [
      `### ${unit.id} — ${unit.title}`, unit.summary, `来源：${unit.sourceCommit}`, `新增组件：${unit.components.join(', ') || '无'}`,
      `修改已有组件：${unit.modifiedComponents.join(', ') || '无'}`, `新增文档：${unit.pages.join(', ') || '无'}`, `修改文档：${unit.modifiedPages.join(', ') || '无'}`,
      `依赖：${[...unit.requiresUnits, ...unit.requiresSourceUnits].join(', ') || '无'}`, `不可拆分原因：${unit.atomicReason}`, '',
    ]), '## 未纳入的功能', ...scope.excluded.map(unit => `- ${unit.id}：${unit.title}；新增 ${unit.components.join(', ') || '无'}；修改 ${unit.modifiedComponents.join(', ') || '无'}`), '',
    '## 目标与授权', '组件包：本地 .tgz；不要求 npm registry。范围确认不是生产站点部署确认。',
    ...(review.target ? [`站点目标：${JSON.stringify(review.target)}`, `包 SHA-256：${review.packageSha256}`, `站点 SHA-256：${review.siteSha256}`, `scopeHash：${review.scopeHash}`, `历史基线 onlineVerified：${review.historicalBaseline?.onlineVerified ?? '未审核'}（本次部署不会改变该历史状态）`, `明确风险/操作：${review.actions.join(', ')}；不会自动回滚` ] : ['生产站点：须制品生成后另行确认 host/port/webroot/URL/hash。']),
    '', '**待确认，不代表已批准。请在聊天中展示此完整清单，等用户明确回复后才记录批准。**', '',
  ].join('\n')
}
