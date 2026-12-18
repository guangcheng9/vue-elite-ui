import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { assertApproval, docsReview, readOptions } from './release/approval.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const options = readOptions(process.argv.slice(2), ['lock', 'target'])
if (!options.lock || !options.target) throw new Error('Usage: pnpm release:deploy-docs --lock releases/locks/<id>.lock.json --target releases/deployment-target.json')
const review = docsReview(root, options.lock, options.target)
assertApproval(root, review.scope)
assertApproval(root, review)
const lockPath = resolve(root, options.lock)
const verification = spawnSync(process.execPath, [join(root, 'scripts/release.mjs'), 'verify', '--lock', lockPath], { cwd: root, stdio: 'inherit' })
if (verification.error) throw verification.error
if (verification.status !== 0) process.exit(verification.status || 1)
const lock = JSON.parse(readFileSync(resolve(root, options.lock), 'utf8').replace(/^\uFEFF/, ''))
if (lock.rebuildBaseline !== true || lock.baseline?.onlineVerified !== false) throw new Error('首次发布文档部署仅允许显式 rebuildBaseline=true 且锁定基线仍未 onlineVerified；已确认基线请走常规发布流程')
const artifactPath = join(dirname(resolve(root, lock.sourceDirectory)), 'artifacts')
const target = review.target
const identity = target.identityFile.replace(/^~(?=\/)/, homedir())
const env = {
  ...process.env,
  DOCS_DIST_DIR: join(artifactPath, 'docs-site'),
  REMOTE_HOST: target.host,
  REMOTE_PORT: String(target.port),
  REMOTE_USER: target.user,
  REMOTE_PATH: target.webroot,
  SSH_KEY: identity,
  DOCS_DEPLOY_MODE: target.deploymentMode,
  ...(target.deploymentMode === 'replace' ? { DOCS_CONFIRM_REPLACE: target.webroot } : {}),
  SITE_URL: target.siteUrl,
  NO_PAUSE: '1',
}
const bash = process.env.DOCS_DEPLOY_BASH || (process.platform === 'win32' ? null : 'bash')
if (!bash) throw new Error('Windows 下需设置 DOCS_DEPLOY_BASH 指向 Git Bash；没有执行任何远端操作')
console.log(`首次正式发布路径：${lock.releaseId}；部署前 onlineVerified=false 为预期，部署后必须通过独立线上核验才可确认基线。`)
console.log(`部署授权已匹配 reviewHash=${review.reviewHash}`)
console.log(`生产动作：以冻结 docs-site 按 ${target.deploymentMode} 模式部署到 ${target.user}@${target.host}:${target.webroot}；不使用 sudo、不修改权限。${target.deploymentMode === 'replace' ? 'replace 会删除目标目录中的旧站点文件。' : 'overlay 不删除旧文件。'}`)
const deploy = spawnSync(bash, [join(root, 'docs.sh')], { cwd: root, env, stdio: 'inherit' })
if (deploy.error) throw deploy.error
if (deploy.status !== 0) throw new Error(`文档站部署命令失败/部分完成（退出码 ${deploy.status}）；必须人工检查线上状态后再重试`)
console.log(`docs.sh 完成通用首页校验。发布范围：${review.scopeHash}；站点 hash：${review.siteSha256}`)
console.log('注意：部署脚本不校验线上 release-manifest 或逐路由哈希；上线记录仍需独立审计线上路由和内容。')
