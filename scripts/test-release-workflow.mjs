import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseComponentExports } from './release/core.mjs'
import { save, scopeReview } from './release/approval.mjs'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const runRoot = join(root, 'output/releases', `.integration-${process.pid}`)
const state = join(runRoot, 'state')
const artifacts = join(runRoot, 'artifacts')
const script = join(root, 'scripts/release.mjs')
const env = { ...process.env, RELEASE_STATE_DIR: state, RELEASE_OUTPUT_DIR: artifacts }
let success = false

function run(...args) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd: root, env, encoding: 'utf8', stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`release ${args[0]} 失败，退出码 ${result.status}`)
}

function gitShow(revision, path) {
  return execFileSync('git', ['show', `${revision}:${path}`], { cwd: root, encoding: 'utf8' })
}

function expectFailure(args, pattern) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd: root, env, encoding: 'utf8' })
  if (result.error) throw result.error
  if (result.status === 0) throw new Error(args[0] + ' should be blocked')
  assert.match((result.stdout || '') + '\n' + (result.stderr || ''), pattern)
}

function safelyRemoveTestOutput() {
  if (!existsSync(runRoot)) return
  const absolute = realpathSync(runRoot)
  const parent = realpathSync(join(root, 'output/releases'))
  const rel = relative(parent, absolute)
  if (!rel.startsWith(`.integration-${process.pid}`) || rel.includes(sep) || rel === '..') {
    throw new Error(`拒绝清理非本次集成测试目录：${absolute}`)
  }
  rmSync(absolute, { recursive: true, force: true, maxRetries: 3 })
}

try {
  mkdirSync(runRoot, { recursive: true })
  expectFailure(
    ['baseline-confirm', '--version', 'v0.0.1', '--by', 'integration-test', '--confirm-online-scope', '--dry-run'],
    /项目\/线上组件路由、精确已发布 vue-elite-ui@0\.0\.1 包导出或 v0\.0\.1 组件范围未能证明一致/,
  )
  run('plan', '--version', '0.0.2', '--base', 'v0.0.1', '--select', 'business-data-components')
  run('check', '--plan', join(state, 'plans/v0.0.2.json'))
  expectFailure(['assemble', '--plan', join(state, 'plans/v0.0.2.json')], /缺少明确用户确认/)
  const scopeApproval = scopeReview(root, relative(root, join(state, 'plans/v0.0.2.json')))
  save(join(state, 'approvals', scopeApproval.releaseId + '.scope.json'), { schemaVersion: 1, releaseId: scopeApproval.releaseId, kind: scopeApproval.kind, reviewHash: scopeApproval.reviewHash, approvedBy: 'integration-test', confirmation: 'synthetic fixture approval', approvedAt: new Date().toISOString() })
  run('assemble', '--plan', join(state, 'plans/v0.0.2.json'))
  run('build', '--lock', join(state, 'locks/v0.0.2.lock.json'))
  run('verify', '--lock', join(state, 'locks/v0.0.2.lock.json'))

  const lock = JSON.parse(readFileSync(join(state, 'locks/v0.0.2.lock.json'), 'utf8'))
  assert.equal(lock.components.length, 28)
  assert.equal(lock.pages.length, 33)
  assert.equal(lock.componentDocs.length, 24)
  assert.deepEqual(lock.componentDocs.find(item => item.page === 'components/radio').components, ['EliRadio', 'EliRadioGroup'])
  assert.ok(lock.excludedFeatures.includes('core-input-form-list-feedback'))
  assert.ok(lock.excludedFeatures.includes('image-and-image-preview'))
  const source = join(root, lock.sourceDirectory)
  const entry = readFileSync(join(source, 'packages/vue-elite-ui/index.js'), 'utf8')
  assert.deepEqual(parseComponentExports(entry), lock.components)
  assert.ok(existsSync(join(source, 'packages/vue-elite-ui/components/eli-city-picker')))
  assert.ok(existsSync(join(source, 'packages/docs/components/city-picker.md')))
  assert.ok(!existsSync(join(source, 'packages/vue-elite-ui/components/eli-input')))
  assert.ok(!existsSync(join(source, 'packages/docs/components/input.md')))
  assert.equal(
    readFileSync(join(source, 'packages/vue-elite-ui/components/eli-button/eli-button.vue'), 'utf8').replaceAll('\r\n', '\n'),
    gitShow('e798ae7fdc057b260eeeca749f74265560c22f46', 'packages/vue-elite-ui/components/eli-button/eli-button.vue').replaceAll('\r\n', '\n'),
    '未选中的按钮增强不得覆盖基线实现',
  )
  const manifest = JSON.parse(readFileSync(join(artifacts, 'v0.0.2/artifacts/release-artifacts.json'), 'utf8'))
  assert.deepEqual(manifest.package.exports, lock.components)
  assert.deepEqual(manifest.componentDocs, lock.componentDocs)
  const siteManifest = JSON.parse(readFileSync(join(artifacts, 'v0.0.2/artifacts/docs-site/release-manifest.json'), 'utf8'))
  assert.deepEqual(siteManifest.componentDocs, lock.componentDocs)
  assert.equal(manifest.package.consumerVerification.ssr, 'passed')
  assert.equal(manifest.package.consumerVerification.css, 'passed')
  assert.equal(manifest.docsSite.pageVerification.pages.length, 33)
  success = true
  console.log('端到端选择性发布检查通过：基线 + 已选城市/上传/日历功能；未选组件、页面和基线增强均未进入候选。')
} finally {
  if (success) safelyRemoveTestOutput()
  else console.error(`集成测试失败，诊断目录保留：${runRoot}`)
}


