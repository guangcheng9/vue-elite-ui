import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { assertApproval, scopeReview } from './release/approval.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const lockIndex = args.indexOf('--lock')
if (lockIndex < 0 || !args[lockIndex + 1] || args[lockIndex + 1].startsWith('--')) {
  throw new Error('用法：pnpm release:publish --lock releases/locks/v0.0.2.lock.json')
}
const lockPath = resolve(root, args[lockIndex + 1])
const verification = spawnSync(process.execPath, [join(root, 'scripts/release.mjs'), 'verify', '--lock', lockPath], {
  cwd: root,
  encoding: 'utf8',
  stdio: 'inherit',
})
if (verification.error) throw verification.error
if (verification.status !== 0) process.exit(verification.status || 1)

const lock = JSON.parse(readFileSync(lockPath, 'utf8').replace(/^\uFEFF/, ''))
const rootPlanPath = join(root, 'releases/plans', `${lock.releaseId}.json`)
assertApproval(root, scopeReview(root, relative(root, rootPlanPath)))
const source = resolve(root, lock.sourceDirectory)
const manifestPath = join(dirname(source), 'artifacts', 'release-artifacts.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const sourceTarball = resolve(dirname(manifestPath), manifest.package.path)
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex')
if (hash(sourceTarball) !== manifest.package.sha256) throw new Error('tarball SHA-256 与制品清单不符')
const publishDir = join(root, 'output/releases/published', lock.releaseId)
mkdirSync(publishDir, { recursive: true })
const target = join(publishDir, `vue-elite-ui-${lock.version}.tgz`)
if (existsSync(target)) {
  if (hash(target) !== manifest.package.sha256) throw new Error(`目标已存在且内容不同，拒绝覆盖：${target}`)
} else {
  copyFileSync(sourceTarball, target)
}
const receipt = {
  schemaVersion: 1,
  releaseId: lock.releaseId,
  version: lock.version,
  file: relative(root, target).replaceAll('\\', '/'),
  sha256: manifest.package.sha256,
  scopeHash: lock.scopeHash,
  destination: 'local-only',
  publishedAt: new Date().toISOString(),
}
const receiptPath = join(publishDir, 'publish-manifest.json')
if (existsSync(receiptPath)) {
  const prior = JSON.parse(readFileSync(receiptPath, 'utf8'))
  if (prior.sha256 !== receipt.sha256) throw new Error('已有发布回执的 SHA-256 不同，拒绝覆盖')
} else {
  await import('node:fs/promises').then(({ writeFile }) => writeFile(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8'))
}
console.log(`本地 .tgz 制品已就绪：${receipt.file}`)
console.log(`SHA-256：${receipt.sha256}`)
console.log('未上传到 GitHub 或 npm。')
