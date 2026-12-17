import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { approvalPath, assertApproval, docsReview, readOptions, reviewMarkdown, save, scopeReview, stateRoot } from './release/approval.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [command, ...args] = process.argv.slice(2)
const options = readOptions(args, ['plan', 'lock', 'target', 'review-hash', 'by', 'confirmation'])
if ((options.plan && options.lock) || (!options.plan && !options.lock) || (options.lock && !options.target)) throw new Error('Specify --plan OR --lock plus --target')
const review = options.plan ? scopeReview(root, options.plan) : docsReview(root, options.lock, options.target)
if (command === 'review') {
  const path = join(stateRoot(root), 'reviews', `${review.releaseId}.${review.kind}`)
  save(path + '.json', review)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path + '.md', reviewMarkdown(review))
  console.log(reviewMarkdown(review))
  console.log('待确认清单：' + path + '.md')
} else if (command === 'approve') {
  if (options['review-hash'] !== review.reviewHash || !options.by?.trim() || !options.confirmation?.trim()) throw new Error('必须先向用户展示清单，并填写匹配的 --review-hash、--by、--confirmation（用户原意确认回复）')
  if (review.kind === 'docs-deploy') assertApproval(root, review.scope)
  const path = approvalPath(root, review)
  if (existsSync(path)) throw new Error('已有批准记录，不覆盖；变更范围请新建审核记录或由负责人归档旧记录')
  save(path, { schemaVersion: 1, releaseId: review.releaseId, kind: review.kind, reviewHash: review.reviewHash, approvedBy: options.by, confirmation: options.confirmation, approvedAt: new Date().toISOString() })
  console.log('已记录明确确认：' + path)
} else throw new Error('Command must be review or approve')
