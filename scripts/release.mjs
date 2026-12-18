import { createHash } from 'node:crypto'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import readline from 'node:readline/promises'
import process from 'node:process'
import { compareVersions, expandSelection, normalizeComponentDocMapping, normalizeVersion, parseComponentExports, sortUnique, validateCatalog, validateComponentDocMapping, validatePlan } from './release/core.mjs'
import { assertApproval, scopeReview } from './release/approval.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const baselineDir = join(root, 'releases/baselines')
const catalogFile = join(root, 'releases/features/catalog.json')
const stateDir = resolve(root, process.env.RELEASE_STATE_DIR || 'releases')
const plansDir = join(stateDir, 'plans')
const locksDir = join(stateDir, 'locks')
const resultsDir = join(stateDir, 'results')
const outputDir = resolve(root, process.env.RELEASE_OUTPUT_DIR || 'output/releases')

if (!isWithin(root, stateDir) || !isWithin(root, outputDir)) throw new Error('发布状态和输出目录必须位于仓库根目录内')

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
}

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true })
  const temp = `${path}.${process.pid}.tmp`
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
  renameSync(temp, path)
}

function sha256(value) {
  const input = Buffer.isBuffer(value) ? value : typeof value === 'string' ? value : JSON.stringify(value)
  return createHash('sha256').update(input).digest('hex')
}

function sha256File(path) {
  return sha256(readFileSync(path))
}

function parseArgs(argv) {
  const [command = 'help', ...rest] = argv
  const flags = new Set(['dry-run', 'help', 'metadata-only', 'accept-dependencies', 'confirm-online-scope', 'rebuild-baseline'])
  const options = {}
  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index]
    if (!token.startsWith('--')) throw new Error(`无法识别的参数：${token}`)
    const key = token.slice(2)
    if (Object.hasOwn(options, key)) throw new Error(`参数 --${key} 重复`)
    if (flags.has(key)) {
      options[key] = true
      continue
    }
    const value = rest[index + 1]
    if (!value || value.startsWith('--')) throw new Error(`参数 --${key} 需要取值`)
    options[key] = value
    index += 1
  }
  return { command, options }
}

function git(args, cwd = root) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  } catch (error) {
    const details = [error.stdout, error.stderr].filter(Boolean).join('\n').trim()
    throw new Error(`git ${args.join(' ')} 失败${details ? `：\n${details}` : ''}`, { cause: error })
  }
}

function gitOk(args, cwd = root) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', stdio: 'ignore' })
  if (result.error) throw result.error
  return result.status === 0
}

function run(command, args, cwd, options = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: options.stdio || 'inherit',
    env: options.env ? { ...process.env, ...options.env } : process.env,
    shell: options.shell ?? (process.platform === 'win32' && /\.(?:cmd|bat)$/i.test(command)),
    input: options.input,
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    const details = [result.stdout, result.stderr].filter(Boolean).join('\n').trim()
    throw new Error(`${command} ${args.join(' ')} 失败，退出码 ${result.status}${details ? `：\n${details}` : ''}`)
  }
  return result
}

function pnpm(args, cwd, options = {}) {
  const cli = process.env.npm_execpath
  if (cli && existsSync(cli)) return run(process.execPath, [cli, ...args], cwd, options)
  const command = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
  return run(command, args, cwd, options)
}

function releaseId(value) {
  return `v${normalizeVersion(value)}`
}

function baselineFile(version) {
  return join(baselineDir, `${releaseId(version)}.json`)
}

function loadData() {
  const baselineFilePath = baselineFile('0.0.1')
  const baseline = readJson(baselineFilePath)
  const catalog = readJson(catalogFile)
  const errors = validateCatalog(catalog)
  if (errors.length) throw new Error('功能目录无效：\n- ' + errors.join('\n- '))
  const baselineAudit = readJson(join(baselineDir, 'v0.0.1-audit.json'))
  if (baselineAudit.version !== baseline.version) throw new Error('基线组件文档映射版本与 v0.0.1 不一致')
  const baselineComponentDocs = baselineAudit.componentToDocumentMapping
  const mappingErrors = validateComponentDocMapping(baseline.components, baseline.pages, baselineComponentDocs)
  if (mappingErrors.length) throw new Error('基线组件文档映射无效：\n- ' + mappingErrors.join('\n- '))
  validateSourceCatalog(catalog.units, baseline.sourceCommit)
  return { initialBaseline: baseline, baselineComponentDocs, catalog, units: catalog.units, catalogSha256: sha256File(catalogFile), baselineFilePath }
}
function validateSourceCatalog(units, baseSourceCommit) {
  const base = git(['rev-parse', '--verify', `${baseSourceCommit}^{commit}`])
  for (const unit of units) {
    const commit = git(['rev-parse', '--verify', `${unit.sourceCommit}^{commit}`])
    if (!gitOk(['merge-base', '--is-ancestor', base, commit])) throw new Error(`${unit.id} 来源提交不在 v0.0.1 之后`)
    if (!gitOk(['merge-base', '--is-ancestor', commit, 'HEAD'])) throw new Error(`${unit.id} 来源提交不是当前 Git HEAD 的历史祖先`)
    for (const dependency of [...unit.requiresUnits, ...unit.requiresSourceUnits]) {
      const dependencyCommit = units.find(item => item.id === dependency).sourceCommit
      if (!gitOk(['merge-base', '--is-ancestor', dependencyCommit, commit])) throw new Error(`${unit.id} 来源提交早于其依赖 ${dependency}`)
    }
    const indexPath = `${commit}:packages/vue-elite-ui/index.js`
    const exports = parseComponentExports(git(['show', indexPath]))
    for (const component of [...unit.components, ...unit.modifiedComponents]) {
      if (!exports.includes(component)) throw new Error(`${unit.id} 的组件清单与 ${commit.slice(0, 12)} 导出不符：${component}`)
    }
    for (const page of [...unit.pages, ...unit.modifiedPages]) {
      if (!gitOk(['cat-file', '-e', `${commit}:packages/docs/${page}.md`])) throw new Error(`${unit.id} 的文档清单与源码提交不符：${page}`)
    }
  }
}

function latestConfirmedBaseline(units) {
  const files = readdirSync(baselineDir).filter(name => /^v\d+\.\d+\.\d+(?:-[\w.-]+)?\.json$/.test(name))
  const confirmed = files.map(name => readJson(join(baselineDir, name)))
    .filter(item => item.onlineVerified === true && item.status === 'confirmed')
    .sort((a, b) => compareVersions(a.version, b.version))
  const selected = confirmed.at(-1) || readJson(baselineFile('0.0.1'))
  validateBaseline(selected, units)
  return selected
}

function markdownPages(directory) {
  const pages = []
  const visit = (folder, prefix = '') => {
    for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.name === '.vitepress' || entry.name === 'public') continue
      const absolute = join(folder, entry.name)
      const path = prefix ? `${prefix}/${entry.name}` : entry.name
      if (entry.isDirectory()) visit(absolute, path)
      else if (entry.isFile() && entry.name.endsWith('.md')) pages.push(path.replace(/\.md$/, ''))
    }
  }
  visit(directory)
  return sortUnique(pages)
}

function gitMarkdownPages(commit) {
  return sortUnique(git(['ls-tree', '-r', '--name-only', commit, '--', 'packages/docs'])
    .split(/\r?\n/)
    .filter(path => path.startsWith('packages/docs/') && path.endsWith('.md'))
    .map(path => path.slice('packages/docs/'.length, -3)))
}

function compareArrays(actual, expected) {
  return JSON.stringify(sortUnique(actual)) === JSON.stringify(sortUnique(expected))
}

function validateBaseline(baseline, units) {
  const errors = []
  if (!baseline || baseline.schemaVersion !== 1) errors.push('基线 schemaVersion 必须为 1')
  try { normalizeVersion(baseline.version) } catch (error) { errors.push(error.message) }
  if (!/^[0-9a-f]{40}$/i.test(baseline.sourceCommit || '')) errors.push(`${baseline.version} 的 sourceCommit 必须是完整 Git SHA`)
  if (!Array.isArray(baseline.components) || !Array.isArray(baseline.pages) || !Array.isArray(baseline.releasedFeatures || [])) {
    errors.push(`${baseline.version} 缺少组件、页面或已发布功能清单`)
  }
  if (!gitOk(['cat-file', '-e', `${baseline.sourceCommit}^{commit}`])) errors.push(`找不到基线源码提交 ${baseline.sourceCommit}`)
  if (errors.length) throw new Error(errors.join('\n'))

  const baseSource = git(['show', `${baseline.sourceCommit}:packages/vue-elite-ui/index.js`])
  const originalComponents = parseComponentExports(baseSource)
  const originalPages = gitMarkdownPages(baseline.sourceCommit)
  const released = new Set(baseline.releasedFeatures || [])
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const expectedComponents = new Set(originalComponents)
  const expectedPages = new Set(originalPages)
  for (const id of released) {
    const unit = byId.get(id)
    if (!unit) throw new Error(`${baseline.version} 已发布功能目录引用未知 ID：${id}`)
    for (const dependency of [...unit.requiresUnits, ...unit.requiresSourceUnits]) {
      if (!released.has(dependency)) throw new Error(`${baseline.version} 缺少已发布依赖 ${dependency}（由 ${id} 引用）`)
    }
    unit.components.forEach(name => expectedComponents.add(name))
    unit.pages.forEach(page => expectedPages.add(page))
  }
  if (!compareArrays(baseline.components, [...expectedComponents])) errors.push(`${baseline.version} 组件清单与原始基线+已发布功能不一致`)
  if (!compareArrays(baseline.pages, [...expectedPages])) errors.push(`${baseline.version} 页面清单与原始基线+已发布功能不一致`)
  if (baseline.onlineVerified === true && baseline.status !== 'confirmed') errors.push('onlineVerified=true 时基线 status 必须为 confirmed')
  if (errors.length) throw new Error(errors.join('\n'))
  return { originalComponents, originalPages }
}

function resolvePlanPath(value) {
  if (!value) throw new Error('请使用 --plan 指定发布计划 JSON')
  return isAbsolute(value) ? value : resolve(root, value)
}

function resolveLockPath(value) {
  if (!value) throw new Error('请使用 --lock 指定版本锁文件')
  return isAbsolute(value) ? value : resolve(root, value)
}

function printUnits(units, baseline) {
  const released = new Set(baseline.releasedFeatures || [])
  console.log(`线上基线：${baseline.version}（${baseline.status}；线上范围${baseline.onlineVerified ? '已核对' : '待人工核对'}）`)
  console.log(`继承组件：${baseline.components.length}；继承文档页：${baseline.pages.length}`)
  console.log('待发布功能（默认全部不选；每项含其组件、文档、示例、样式与配置变更）：')
  const pending = units.filter(unit => !released.has(unit.id))
  for (const [index, unit] of pending.entries()) {
    const components = unit.components.length ? unit.components.join(', ') : '无新增组件'
    const modifications = unit.modifiedComponents.length ? `；修改已有：${unit.modifiedComponents.join(', ')}` : ''
    console.log(`${index + 1}. ${unit.id} — ${unit.title}`)
    console.log(`   新增组件：${components}${modifications}`)
    console.log(`   新增文档：${unit.pages.join(', ') || '无'}；修改文档：${unit.modifiedPages.join(', ') || '无'}`)
    const dependencyLabels = [
      unit.requiresUnits.length ? `功能依赖：${unit.requiresUnits.join(', ')}` : '',
      unit.requiresSourceUnits.length ? `源码前置：${unit.requiresSourceUnits.join(', ')}` : '',
    ].filter(Boolean)
    console.log(`   来源：${unit.sourceCommit.slice(0, 12)}${dependencyLabels.length ? `；${dependencyLabels.join('；')}` : ''}`)
    console.log(`   边界：${unit.atomicReason}`)
  }
}

async function askYesNo(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  try { return (await rl.question(question)).trim().toLowerCase() === 'yes' } finally { rl.close() }
}

async function createPlan(options, data) {
  if (!options.version) throw new Error('请使用 --version 指定新版本，例如 0.0.2')
  const version = normalizeVersion(options.version)
  const baseline = options.base ? readJson(baselineFile(options.base)) : latestConfirmedBaseline(data.units)
  validateBaseline(baseline, data.units)
  const rebuildBaseline = options['rebuild-baseline'] === true
  if (rebuildBaseline && compareVersions(version, baseline.version) !== 0) throw new Error('--rebuild-baseline 只能与基线版本号相同')
  if (!rebuildBaseline && compareVersions(version, baseline.version) <= 0) throw new Error(`新版本必须高于基线 ${baseline.version}`)
  const id = releaseId(version)
  const planPath = options.output ? resolve(root, options.output) : join(plansDir, `${id}.json`)
  if (existsSync(planPath) && !options['dry-run']) throw new Error(`计划已存在，不会覆盖：${relative(root, planPath)}`)
  printUnits(data.units, baseline)

  let requested
  if (options.select) requested = options.select.split(',').map(value => value.trim()).filter(Boolean)
  else if (process.stdin.isTTY && !options['dry-run']) {
    const answer = await (async () => {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
      try { return await rl.question('\n输入本次发布的功能 ID（逗号分隔；依赖会列出并需确认）：\n> ') } finally { rl.close() }
    })()
    requested = answer.split(',').map(value => value.trim()).filter(Boolean)
  } else {
    throw new Error('非交互模式请使用 --select <功能ID,...>；功能 ID 可通过 pnpm release:features 查看')
  }
  if (!requested.length) throw new Error('未选择功能，未生成发布计划')
  const expanded = expandSelection(requested, data.units, baseline.releasedFeatures || [])
  if (expanded.addedDependencies.length) {
    console.log(`需要随选依赖一并发布：${expanded.addedDependencies.join(', ')}`)
    if (!options['dry-run'] && !options['accept-dependencies'] && !process.stdin.isTTY) {
      throw new Error('非交互模式请显式追加 --accept-dependencies 确认依赖也进入发布范围')
    }
    if (!options['dry-run'] && process.stdin.isTTY && !await askYesNo('确认依赖组件、文档和示例也进入本次发布？输入 yes 确认：')) {
      throw new Error('用户未确认依赖，未生成发布计划')
    }
  }
  const selected = expanded.selected
  const pendingIds = data.units.map(unit => unit.id).filter(id => !(baseline.releasedFeatures || []).includes(id))
  const plan = {
    schemaVersion: 1,
    releaseId: id,
    version,
    baseline: baseline.version,
    rebuildBaseline,
    selectedFeatures: selected,
    excludedFeatures: pendingIds.filter(id => !selected.includes(id)).sort(),
    sourceHead: git(['rev-parse', 'HEAD']),
    featureCatalogSha256: data.catalogSha256,
    status: 'draft',
    createdAt: new Date().toISOString(),
  }
  const errors = validatePlan(plan, baseline, data.units, { allowBaselineRebuild: true })
  if (errors.length) throw new Error(errors.join('\n'))
  console.log(`\n本次新增范围：${selected.map(id => data.units.find(unit => unit.id === id).title).join('；')}`)
  console.log(`累计组件：${sortUnique([...baseline.components, ...selected.flatMap(id => data.units.find(unit => unit.id === id).components)]).length}`)
  console.log(`暂缓功能：${plan.excludedFeatures.map(id => data.units.find(unit => unit.id === id).title).join('；') || '无'}`)
  if (!baseline.onlineVerified) console.log('提示：源码候选已核对，线上范围尚未人工确认；允许生成候选验收，正式发布将被阻断。')
  if (options['dry-run']) { console.log('--dry-run：未写入计划。'); return }
  if (process.stdin.isTTY && !await askYesNo(`确认将以上唯一范围保存到 ${relative(root, planPath)}？输入 yes：`)) throw new Error('用户取消，未生成计划')
  writeJson(planPath, plan)
  console.log(`已保存计划：${relative(root, planPath)}`)
}

function validateSourcePatches(patches) {
  if (patches === undefined) return []
  if (!Array.isArray(patches) || patches.length > 1) throw new Error('sourcePatches 只允许本次经审核的单项文档配置修改')
  for (const patch of patches) {
    if (patch.path !== 'packages/docs/.vitepress/config.js'
      || patch.before !== "{ icon: 'github', link: 'https://github.com' },"
      || patch.after !== "{ icon: 'github', link: 'https://github.com/guangcheng9/vue-elite-ui' },") {
      throw new Error('sourcePatches 仅允许将文档站 GitHub 社交链接更新为已确认的 vue-elite-ui 仓库地址')
    }
  }
  return patches
}
function getPlan(options, data) {
  const path = resolvePlanPath(options.plan)
  const plan = readJson(path)
  const baseline = readJson(baselineFile(plan.baseline))
  validateBaseline(baseline, data.units)
  if (plan.featureCatalogSha256 !== data.catalogSha256) throw new Error('功能目录在计划创建后发生变化；请重新检查并创建计划')
  const errors = validatePlan(plan, baseline, data.units, { allowBaselineRebuild: true })
  if (errors.length) throw new Error(`发布计划无效：\n- ${errors.join('\n- ')}`)
  validateSourcePatches(plan.sourcePatches)
  if (!/^[0-9a-f]{40}$/i.test(plan.sourceHead || '') || !gitOk(['cat-file', '-e', `${plan.sourceHead}^{commit}`])) {
    throw new Error('计划 sourceHead 不是当前仓库可用的完整提交')
  }
  if (!gitOk(['merge-base', '--is-ancestor', plan.sourceHead, 'HEAD'])) throw new Error('计划创建后仓库历史已分叉，请重新创建计划')
  return { path, plan, baseline, ...data }
}

function sourceFilesForUnit(unit) {
  const parent = `${unit.sourceCommit}^`
  return git(['diff-tree', '--no-commit-id', '--name-only', '-r', parent, unit.sourceCommit]).split(/\r?\n/).filter(Boolean)
}

function assemble(options, data) {
  const { path: planPath, plan, baseline, units } = getPlan(options, data)
  assertApproval(root, scopeReview(root, relative(root, planPath)))
  const id = releaseId(plan.version)
  const releaseRoot = join(outputDir, id)
  const source = join(releaseRoot, 'source')
  const lockPath = join(locksDir, `${id}.lock.json`)
  if (existsSync(releaseRoot) || existsSync(lockPath)) throw new Error(`版本 ${id} 的输出或锁文件已存在，不覆盖已冻结的版本`)

  const baseCommit = git(['rev-parse', '--verify', `${baseline.sourceCommit}^{commit}`])
  const cumulativeIds = sortUnique([...(baseline.releasedFeatures || []), ...plan.selectedFeatures])
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const commitOrder = git(['rev-list', '--reverse', `${baseCommit}..${plan.sourceHead}`]).split(/\r?\n/)
  const sourceToUnit = new Map(cumulativeIds.map(unitId => [git(['rev-parse', '--verify', `${byId.get(unitId).sourceCommit}^{commit}`]), byId.get(unitId)]))
  const commits = commitOrder.filter(sha => sourceToUnit.has(sha)).map(sha => ({ sha, unit: sourceToUnit.get(sha) }))
  if (commits.length !== cumulativeIds.length) {
    const included = new Set(commits.map(item => item.unit.id))
    throw new Error(`以下功能提交不在基线之后且可达：${cumulativeIds.filter(id => !included.has(id)).join(', ')}`)
  }
  for (const { unit, sha } of commits) {
    if (!gitOk(['merge-base', '--is-ancestor', baseCommit, sha])) throw new Error(`${unit.id} 来源提交不在原始源码基线之后`)
  }

  mkdirSync(releaseRoot, { recursive: true })
  try {
    git(['clone', '--no-hardlinks', '--no-checkout', root, source])
    git(['checkout', '--detach', baseCommit], source)
    for (const item of commits) {
      console.log(`组合功能：${item.unit.id} (${item.sha.slice(0, 12)})`)
      git(['-c', 'user.name=Release assembler', '-c', 'user.email=release-assembler@localhost', 'cherry-pick', '--no-edit', '-x', item.sha], source)
    }
    const dirty = git(['status', '--porcelain', '--untracked-files=all'], source)
    if (dirty) throw new Error(`候选源码组合后存在非预期工作区修改：\n${dirty}`)
    for (const patch of validateSourcePatches(plan.sourcePatches)) {
      const patchPath = join(source, patch.path)
      const original = readFileSync(patchPath, 'utf8')
      if (original.split(patch.before).length !== 2) throw new Error(`候选源码中的定点修改锚点不唯一：${patch.path}`)
      writeFileSync(patchPath, original.replace(patch.before, patch.after), 'utf8')
      git(['add', patch.path], source)
      git(['-c', 'user.name=Release assembler', '-c', 'user.email=release-assembler@localhost', 'commit', '-m', 'docs: update repository social link for release candidate'], source)
    }    const candidateCommit = git(['rev-parse', 'HEAD'], source)
    const candidateTree = git(['rev-parse', 'HEAD^{tree}'], source)
    const allComponents = sortUnique([...baseline.components, ...plan.selectedFeatures.flatMap(featureId => byId.get(featureId).components)])
    const allPages = sortUnique([...baseline.pages, ...plan.selectedFeatures.flatMap(featureId => byId.get(featureId).pages)])
    const componentDocs = [...data.baselineComponentDocs, ...cumulativeIds.flatMap(featureId => byId.get(featureId).componentDocs)]
    const mappingErrors = validateComponentDocMapping(allComponents, allPages, componentDocs)
    if (mappingErrors.length) throw new Error('组合后的组件文档映射无效：\n- ' + mappingErrors.join('\n- '))
    const selectedFeatures = plan.selectedFeatures.map(featureId => {
      const unit = byId.get(featureId)
      return {
        id: unit.id,
        title: unit.title,
        sourceCommit: git(['rev-parse', '--verify', `${unit.sourceCommit}^{commit}`]),
        components: unit.components,
        modifiedComponents: unit.modifiedComponents,
        pages: unit.pages,
        modifiedPages: unit.modifiedPages,
        componentDocs: unit.componentDocs,
        acceptance: unit.acceptance,
      }
    })
    const lock = {
      schemaVersion: 1,
      releaseId: id,
      version: plan.version,
      rebuildBaseline: plan.rebuildBaseline === true,
      baseline: {
        version: baseline.version,
        sourceCommit: baseCommit,
        releasedFeatures: baseline.releasedFeatures || [],
        candidateCommit: baseline.candidateCommit || null,
        onlineVerified: baseline.onlineVerified === true,
      },
      sourceHead: plan.sourceHead,
      candidateCommit,
      candidateTree,
      cumulativeFeatures: cumulativeIds,
      selectedFeatures,
      inheritedComponents: baseline.components,
      components: allComponents,
      pages: allPages,
      componentDocs: normalizeComponentDocMapping(componentDocs),
      excludedFeatures: plan.excludedFeatures,
      sourceFilesByFeature: Object.fromEntries(cumulativeIds.map(featureId => [featureId, sourceFilesForUnit(byId.get(featureId))])),
      featureCatalogSha256: data.catalogSha256,
      planSha256: sha256File(planPath),
      scopeHash: sha256({ baseline: baseCommit, version: plan.version, features: cumulativeIds, components: allComponents, pages: allPages, componentDocs: normalizeComponentDocMapping(componentDocs), candidateTree }),
      assembledAt: new Date().toISOString(),
      sourceDirectory: relative(root, source).replaceAll('\\', '/'),
      status: 'assembled',
    }
    writeJson(lockPath, lock)
    console.log(`候选源码：${relative(root, source)}`)
    console.log(`冻结锁文件：${relative(root, lockPath)}`)
    console.log(`候选树：${candidateTree}`)
  } catch (error) {
    console.error(`组装未完成；保留诊断目录：${relative(root, releaseRoot)}`)
    throw error
  }
}

function isWithin(parent, child) {
  const rel = relative(resolve(parent), resolve(child))
  return rel === '' || (!rel.startsWith(`..${sep}`) && rel !== '..' && !isAbsolute(rel))
}

function listFiles(directory, prefix = '') {
  const files = []
  for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = join(directory, entry.name)
    const path = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) files.push(...listFiles(absolute, path))
    else if (entry.isFile()) files.push({ path: path.replaceAll('\\', '/'), sha256: sha256File(absolute) })
  }
  return files
}

function hashDirectory(directory) {
  const files = listFiles(directory)
  return { sha256: sha256(files), files }
}

function assertFrozenSource(lock, source) {
  const commit = git(['rev-parse', 'HEAD'], source)
  const tree = git(['rev-parse', 'HEAD^{tree}'], source)
  const dirty = git(['status', '--porcelain', '--untracked-files=all'], source)
  if (commit !== lock.candidateCommit || tree !== lock.candidateTree || dirty) {
    throw new Error(`候选快照与冻结 lock 不一致（commit=${commit}, tree=${tree}${dirty ? ', dirty' : ''}）`)
  }
}

function ensureEmptyDirectory(path) {
  if (existsSync(path)) throw new Error(`输出目录已存在，不覆盖：${relative(root, path)}`)
  mkdirSync(path, { recursive: true })
}

function copyTree(source, destination) {
  if (existsSync(destination)) throw new Error(`拒绝覆盖复制目标：${destination}`)
  mkdirSync(destination, { recursive: true })
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name)
    const to = join(destination, entry.name)
    if (entry.isDirectory()) copyTree(from, to)
    else if (entry.isFile()) copyFileSync(from, to)
    else throw new Error(`不支持发布目录中的链接或特殊文件：${from}`)
  }
}

async function runCandidateChecks(source, lock, units) {
  pnpm(['install', '--offline', '--frozen-lockfile'], source)
  const rootPackage = readJson(join(source, 'package.json'))
  if (rootPackage.scripts?.verify) {
    pnpm(['verify'], source)
    return
  }
  pnpm(['--filter', 'vue-elite-ui', 'build'], source)
  const checkRunner = join(source, 'scripts/run-checks.mjs')
  if (existsSync(checkRunner)) run(process.execPath, [checkRunner], source)
  else {
    const checks = sortUnique(lock.cumulativeFeatures.flatMap(id => units.find(unit => unit.id === id)?.acceptance || [])
      .filter(command => command.startsWith('scripts/') && command.endsWith('.mjs')))
    for (const script of checks) {
      const path = join(source, script)
      if (existsSync(path)) run(process.execPath, [path], source)
    }
  }
}

function archiveFiles(tarPath) {
  const result = run('tar', ['-tzf', tarPath], dirname(tarPath), { stdio: ['ignore', 'pipe', 'pipe'] })
  return result.stdout.trim().split(/\r?\n/).filter(Boolean).map(path => path.replaceAll('\\', '/'))
}

async function verifyConsumer(tarPath, expectedComponents, source, consumerRoot) {
  mkdirSync(consumerRoot, { recursive: true })
  const docRequire = createRequire(join(source, 'packages/docs/package.json'))
  const vueDirectory = dirname(realpathSync(docRequire.resolve('vue/package.json')))
  writeJson(join(consumerRoot, 'package.json'), {
    name: 'vue-elite-ui-release-consumer',
    private: true,
    type: 'module',
    dependencies: {
      'vue-elite-ui': `file:${tarPath.replaceAll('\\', '/')}`,
    },
  })
  pnpm(['install', '--offline', '--ignore-scripts', '--no-frozen-lockfile', '--ignore-workspace', '--config.auto-install-peers=false'], consumerRoot)
  const vueLink = join(consumerRoot, 'node_modules/vue')
  if (existsSync(vueLink)) throw new Error('隔离消费者的 Vue peer 目录已存在，拒绝覆盖')
  symlinkSync(vueDirectory, vueLink, 'junction')
  const consumerRequire = createRequire(join(consumerRoot, 'package.json'))
  const cjs = consumerRequire('vue-elite-ui')
  const cjsNames = Object.keys(cjs).filter(name => /^Eli[A-Z]/.test(name)).sort()
  if (!compareArrays(cjsNames, expectedComponents)) throw new Error('组件 tarball CommonJS 导出范围与 lock 不一致')
  const packageEntry = realpathSync(consumerRequire.resolve('vue-elite-ui'))
  const distDir = dirname(packageEntry)
  const esm = await import(pathToFileURL(join(distDir, 'vue-elite-ui.es.js')).href)
  const esmNames = Object.keys(esm).filter(name => /^Eli[A-Z]/.test(name)).sort()
  if (!compareArrays(esmNames, expectedComponents)) throw new Error('组件 tarball ESM 导出范围与 lock 不一致')
  for (const name of expectedComponents) {
    if (!cjs[name] || !esm[name]) throw new Error(`tarball 缺少组件 ${name}`)
  }
  const app = consumerRequire('vue').createSSRApp({ render: () => consumerRequire('vue').h(cjs.EliButton, null, 'release-check') })
  app.use(cjs.default)
  for (const name of expectedComponents) {
    const component = cjs[name]
    if (app.component(component.name) !== component) throw new Error(`默认插件未注册 ${name}`)
  }
  const { renderToString } = consumerRequire('vue/server-renderer')
  const html = await renderToString(app)
  if (!html.includes('release-check')) throw new Error('tarball SSR 正向渲染失败')

  const modulePath = join(consumerRoot, 'package-check.mjs')
  writeFileSync(modulePath, "import * as ui from 'vue-elite-ui'; console.log(Object.keys(ui).length)\n", 'utf8')
  run(process.execPath, [modulePath], consumerRoot, { stdio: 'pipe' })
  const vite = docRequire('vite')
  const cssEntry = join(consumerRoot, 'style-check.js')
  writeFileSync(cssEntry, "import { EliButton } from 'vue-elite-ui'; import 'vue-elite-ui/style.css'; console.log(EliButton.name)\n", 'utf8')
  const cssBuild = await vite.build({
    root: consumerRoot,
    configFile: false,
    logLevel: 'error',
    build: { write: false, rollupOptions: { input: cssEntry } },
  })
  const outputs = Array.isArray(cssBuild) ? cssBuild : [cssBuild]
  const css = outputs.flatMap(output => output.output || []).find(item => item.type === 'asset' && String(item.fileName).endsWith('.css'))?.source
  if (typeof css !== 'string' || !css.includes('.eli-button') || !css.includes('--eli-color-primary')) {
    throw new Error('隔离消费者无法从 tarball 解析组件样式入口')
  }
  return { commonJsComponents: cjsNames, esmComponents: esmNames, ssr: 'passed', css: 'passed', installedPackage: realpathSync(join(distDir, '..')) }
}

function configureDocsSource(docsSource, packageTarball, auditFile, releaseVersion) {
  const packageJsonPath = join(docsSource, 'packages/docs/package.json')
  const packageJson = readJson(packageJsonPath)
  packageJson.version = releaseVersion
  packageJson.dependencies = packageJson.dependencies || {}
  const docsDirectory = dirname(packageJsonPath)
  const relativeTarball = relative(docsDirectory, packageTarball).replaceAll('\\', '/')
  packageJson.dependencies['vue-elite-ui'] = `file:${relativeTarball}`
  writeJson(packageJsonPath, packageJson)
  writeFileSync(join(docsSource, 'scripts/workspace-aliases.mjs'), 'export const workspaceAliases = []\n', 'utf8')

  const auditModule = join(docsSource, 'scripts/release-module-audit.mjs')
  writeFileSync(auditModule, `import { appendFileSync } from 'node:fs'\n\nexport const releaseModuleAudit = {\n  name: 'vue-elite-ui-release-module-audit',\n  apply: 'build',\n  generateBundle() {\n    const path = process.env.RELEASE_MODULE_AUDIT_PATH\n    if (!path) return\n    const modules = [...this.getModuleIds()].map(id => String(id)).sort()\n    appendFileSync(path, JSON.stringify(modules) + '\\n', 'utf8')\n  },\n}\n`, 'utf8')
  const configPath = join(docsSource, 'packages/docs/.vitepress/config.js')
  let config = readFileSync(configPath, 'utf8')
  if (!config.includes('release-module-audit.mjs')) {
    config = `import { releaseModuleAudit } from '../../../scripts/release-module-audit.mjs'\n${config}`
  }
  const viteBlock = /vite:\s*\{\s*resolve:\s*\{\s*alias:\s*workspaceAliases\s*\}\s*\},/
  if (viteBlock.test(config)) {
    config = config.replace(viteBlock, 'vite: { resolve: { alias: workspaceAliases }, plugins: [releaseModuleAudit] },')
  } else if (/import\s+\{\s*workspaceAliases\s*\}/.test(config)) {
    config = config.replace('export default defineConfig({', 'export default defineConfig({\n  vite: { resolve: { alias: workspaceAliases }, plugins: [releaseModuleAudit] },')
  } else {
    config = config.replace('export default defineConfig({', 'export default defineConfig({\n  vite: { plugins: [releaseModuleAudit] },')
  }
  writeFileSync(configPath, config, 'utf8')
  writeFileSync(auditFile, '', 'utf8')
}

function verifyDocsScope(docsSource, docsDist, lock, units) {
  const mappingErrors = validateComponentDocMapping(lock.components, lock.pages, lock.componentDocs)
  if (mappingErrors.length) throw new Error('锁文件组件文档映射无效：\n- ' + mappingErrors.join('\n- '))
  const mappedPages = lock.componentDocs.map(item => item.page)
  const componentPages = lock.pages.filter(page => page.startsWith('components/'))
  if (!compareArrays(mappedPages, componentPages)) throw new Error('组件文档映射页与锁定组件路由不一致')
  const sourceDocs = join(docsSource, 'packages/docs')
  const actualPages = markdownPages(sourceDocs)
  if (!compareArrays(actualPages, lock.pages)) {
    const missing = lock.pages.filter(page => !actualPages.includes(page))
    const extra = actualPages.filter(page => !lock.pages.includes(page))
    throw new Error(`候选文档源码超出冻结范围（缺失：${missing.join(', ') || '无'}；额外：${extra.join(', ') || '无'}）`)
  }
  for (const page of lock.pages) {
    const html = join(docsDist, `${page}.html`)
    if (!existsSync(html)) throw new Error(`已纳入范围的文档页未生成：${page}`)
  }
  const selectedIds = new Set(lock.cumulativeFeatures)
  for (const unit of units) {
    if (selectedIds.has(unit.id)) continue
    for (const page of unit.pages) {
      const html = join(docsDist, `${page}.html`)
      if (existsSync(html)) throw new Error(`未选文档进入站点：${page}`)
    }
  }
  const distFiles = listFiles(docsDist)
  const htmlFiles = distFiles.filter(file => file.path.endsWith('.html'))
  if (distFiles.some(file => file.path.endsWith('.map'))) throw new Error('文档站产物不允许包含 source map')
  const searchFiles = listFiles(docsDist).filter(file => /search|page-data|route/i.test(file.path) && file.path.endsWith('.json'))
  for (const file of searchFiles) {
    const contents = readFileSync(join(docsDist, file.path), 'utf8')
    for (const unit of units) {
      if (selectedIds.has(unit.id)) continue
      for (const page of unit.pages) {
        if (contents.includes(page)) throw new Error(`未选路由出现在文档搜索/页面索引：${page} (${file.path})`)
      }
    }
  }
  return { pages: actualPages, htmlCount: htmlFiles.length }
}

async function build(options, data) {
  const lockPath = resolveLockPath(options.lock)
  const lock = readJson(lockPath)
  const planPath = join(plansDir, `${lock.releaseId}.json`)
  assertApproval(root, scopeReview(root, relative(root, planPath)))
  if (lock.schemaVersion !== 1 || lock.status !== 'assembled') throw new Error('锁文件不是可构建的 assembled 版本')
  const mappingErrors = validateComponentDocMapping(lock.components, lock.pages, lock.componentDocs)
  if (mappingErrors.length) throw new Error('锁文件组件文档映射无效：\n- ' + mappingErrors.join('\n- '))
  if (lock.featureCatalogSha256 !== data.catalogSha256) throw new Error('功能目录与冻结 lock 不一致，请重新创建版本')
  const baseline = readJson(baselineFile(lock.baseline.version))
  validateBaseline(baseline, data.units)
  if (lock.baseline.sourceCommit !== baseline.sourceCommit || lock.baseline.version !== baseline.version) throw new Error('锁文件基线与已登记基线不一致')
  const source = resolve(root, lock.sourceDirectory)
  if (!isWithin(outputDir, source) || !existsSync(source)) throw new Error('候选源码目录无效，必须位于 output/releases 内')
  assertFrozenSource(lock, source)
  const releaseRoot = dirname(source)
  const artifacts = join(releaseRoot, 'artifacts')
  const buildWork = join(releaseRoot, 'build-work')
  ensureEmptyDirectory(artifacts)
  ensureEmptyDirectory(buildWork)
  const packageOut = join(artifacts, 'package')
  const stagePackage = join(buildWork, 'package-stage')
  const consumerRoot = join(buildWork, 'consumer-test')
  const docsSource = join(buildWork, 'docs-source')
  mkdirSync(packageOut, { recursive: true })
  mkdirSync(stagePackage, { recursive: true })

  console.log('安装候选提交锁定的依赖并运行候选范围回归…')
  await runCandidateChecks(source, lock, data.units)
  assertFrozenSource(lock, source)
  const libraryDir = join(source, 'packages/vue-elite-ui')
  const distSource = join(libraryDir, 'dist')
  for (const required of ['vue-elite-ui.es.js', 'vue-elite-ui.umd.cjs', 'style.css']) {
    if (!existsSync(join(distSource, required))) throw new Error(`组件库构建缺少 ${required}`)
  }
  const packageDir = join(stagePackage, 'package')
  mkdirSync(packageDir, { recursive: true })
  copyTree(distSource, join(packageDir, 'dist'))
  const packageJson = readJson(join(libraryDir, 'package.json'))
  packageJson.version = lock.version
  packageJson.main = './dist/vue-elite-ui.umd.cjs'
  packageJson.module = './dist/vue-elite-ui.es.js'
  packageJson.style = './dist/style.css'
  packageJson.exports = {
    '.': {
      import: './dist/vue-elite-ui.es.js',
      require: './dist/vue-elite-ui.umd.cjs',
      default: './dist/vue-elite-ui.es.js',
    },
    './style.css': './dist/style.css',
  }
  packageJson.files = ['dist']
  delete packageJson.scripts
  writeJson(join(packageDir, 'package.json'), packageJson)
  pnpm(['pack', '--pack-destination', packageOut], packageDir)
  const archives = readdirSync(packageOut).filter(name => name.endsWith('.tgz'))
  if (archives.length !== 1) throw new Error(`预期一个限定组件包，实际找到 ${archives.length} 个`)
  const packageTarball = join(packageOut, archives[0])
  const archiveEntries = archiveFiles(packageTarball)
  if (archiveEntries.some(path => path !== 'package/package.json' && !path.startsWith('package/dist/'))) {
    throw new Error(`组件 tarball 含 dist 以外文件：${archiveEntries.filter(path => path !== 'package/package.json' && !path.startsWith('package/dist/')).join(', ')}`)
  }
  const expectedComponents = lock.components
  const consumerReport = await verifyConsumer(packageTarball, expectedComponents, source, consumerRoot)

  console.log('以刚生成并试装的组件 tarball 构建隔离文档站…')
  git(['clone', '--no-hardlinks', '--no-checkout', source, docsSource])
  git(['checkout', '--detach', lock.candidateCommit], docsSource)
  const auditFile = join(buildWork, 'docs-module-ids.jsonl')
  configureDocsSource(docsSource, packageTarball, auditFile, lock.version)
  pnpm(['install', '--offline', '--no-frozen-lockfile', '--ignore-scripts', '--prod=false'], docsSource, { env: { NODE_ENV: 'development' } })
  const docRequire = createRequire(join(docsSource, 'packages/docs/package.json'))
  const docsPackageEntry = realpathSync(docRequire.resolve('vue-elite-ui'))
  if (!isWithin(join(docsSource, 'node_modules/.pnpm'), docsPackageEntry) && !isWithin(join(docsSource, 'packages/docs/node_modules/.pnpm'), docsPackageEntry)) {
    throw new Error(`文档站没有解析已安装 tarball（实际解析到 ${docsPackageEntry}）`)
  }
  if (readJson(join(docsSource, 'packages/docs/package.json')).version !== lock.version) throw new Error('文档站显示版本与 release lock 不一致')
  const docsPackageRoot = dirname(dirname(docsPackageEntry))
  if (readJson(join(docsPackageRoot, 'package.json')).version !== lock.version) throw new Error('文档构建使用的组件包版本与 release lock 不一致')
  const docsBuildEnv = { RELEASE_MODULE_AUDIT_PATH: auditFile, VUE_ELITE_UI_DOCS_RELEASE_VERSION: lock.version }
  pnpm(['--filter', '@vue-elite-ui/docs', 'build'], docsSource, { env: { ...docsBuildEnv, NODE_ENV: 'development' } })
  const docsDist = join(docsSource, 'packages/docs/.vitepress/dist')
  const docsIndexPath = join(docsDist, 'index.html')
  if (!existsSync(docsIndexPath)) throw new Error('文档站未生成 index.html')
  if (!readFileSync(docsIndexPath, 'utf8').includes(`v${lock.version}`)) throw new Error(`文档首页版本标识未匹配 release lock：v${lock.version}`)
  const docsScope = verifyDocsScope(docsSource, docsDist, lock, data.units)
  const moduleIdLines = readFileSync(auditFile, 'utf8').split(/\r?\n/).filter(Boolean)
  const docsModuleIds = sortUnique(moduleIdLines.flatMap(line => JSON.parse(line)))

  const docsOut = join(artifacts, 'docs-site')
  copyTree(docsDist, docsOut)
  const siteReleaseManifest = {
    releaseId: lock.releaseId,
    version: lock.version,
    baseline: lock.baseline.version,
    candidateCommit: lock.candidateCommit,
    scopeHash: lock.scopeHash,
    components: lock.components,
    pages: lock.pages,
    componentDocs: lock.componentDocs,
  }
  writeJson(join(docsOut, 'release-manifest.json'), siteReleaseManifest)

  const docsFiles = hashDirectory(docsOut)
  const releaseManifest = {
    schemaVersion: 1,
    releaseId: lock.releaseId,
    version: lock.version,
    baseline: lock.baseline,
    candidateCommit: lock.candidateCommit,
    candidateTree: lock.candidateTree,
    selectedFeatures: lock.selectedFeatures,
    cumulativeFeatures: lock.cumulativeFeatures,
    excludedFeatures: lock.excludedFeatures,
    components: lock.components,
    pages: lock.pages,
    componentDocs: lock.componentDocs,
    scopeHash: lock.scopeHash,
    package: {
      path: `package/${archives[0]}`,
      sha256: sha256File(packageTarball),
      files: archiveEntries,
      exports: expectedComponents,
      consumerVerification: consumerReport,
    },
    docsSite: { path: 'docs-site', ...docsFiles, pageVerification: docsScope, moduleIdsSha256: sha256(docsModuleIds), moduleCount: docsModuleIds.length },
    featureCatalogSha256: data.catalogSha256,
    builtAt: new Date().toISOString(),
    status: 'built-and-verified',
  }
  writeJson(join(artifacts, 'release-artifacts.json'), releaseManifest)
  writeJson(join(resultsDir, `${lock.releaseId}.json`), {
    schemaVersion: 1,
    releaseId: lock.releaseId,
    version: lock.version,
    scopeHash: lock.scopeHash,
    status: 'artifacts-verified',
    package: { status: 'pending', sha256: releaseManifest.package.sha256 },
    docsSite: { status: 'pending', sha256: docsFiles.sha256 },
    artifactsDirectory: relative(root, artifacts).replaceAll('\\', '/'),
    builtAt: releaseManifest.builtAt,
    onlineBaselineVerified: lock.baseline.onlineVerified,
    productionPublishEnabled: false,
    publicationBlockedBy: lock.baseline.onlineVerified
      ? 'production publish/deploy executor is not implemented'
      : 'online baseline scope is not verified; production publish/deploy executor is not implemented',
  })
  if (!isWithin(releaseRoot, buildWork) || resolve(buildWork) !== resolve(join(releaseRoot, 'build-work'))) {
    throw new Error('拒绝清理越界的临时构建目录')
  }
  rmSync(buildWork, { recursive: true, force: true, maxRetries: 3 })
  console.log(`范围构建、tarball 隔离试装和文档路由检查通过：${relative(root, artifacts)}`)
  console.log(`组件：${expectedComponents.length}；文档页：${lock.pages.length}；scopeHash：${lock.scopeHash}`)
  console.log(`提示：生产发布仍需基线线上核对、目标环境配置及单独的显式执行确认。`)
}

function verifyArtifacts(options, data) {
  const lockPath = resolveLockPath(options.lock)
  const lock = readJson(lockPath)
  const source = resolve(root, lock.sourceDirectory)
  if (!isWithin(outputDir, source)) throw new Error('lock 中的候选源码路径越界')
  assertFrozenSource(lock, source)
  const artifacts = join(dirname(source), 'artifacts')
  const releaseManifest = readJson(join(artifacts, 'release-artifacts.json'))
  if (releaseManifest.scopeHash !== lock.scopeHash || releaseManifest.candidateTree !== lock.candidateTree) throw new Error('制品清单与冻结 lock 不一致')
  const mappingErrors = validateComponentDocMapping(lock.components, lock.pages, lock.componentDocs)
  if (mappingErrors.length) throw new Error('锁文件组件文档映射无效：\n- ' + mappingErrors.join('\n- '))
  if (JSON.stringify(normalizeComponentDocMapping(releaseManifest.componentDocs || [])) !== JSON.stringify(normalizeComponentDocMapping(lock.componentDocs))) throw new Error('制品清单组件文档映射与冻结 lock 不一致')
  if (!compareArrays(releaseManifest.package.exports || [], lock.components)) throw new Error('tarball 导出清单与冻结组件范围不一致')
  const archivePath = resolve(artifacts, releaseManifest.package.path)
  if (!isWithin(artifacts, archivePath) || sha256File(archivePath) !== releaseManifest.package.sha256) throw new Error('组件 tarball 缺失或 hash 不匹配')
  const docsPath = resolve(artifacts, releaseManifest.docsSite.path)
  if (!isWithin(artifacts, docsPath) || !existsSync(docsPath)) throw new Error('文档站制品路径无效')
  const docsHash = hashDirectory(docsPath)
  if (docsHash.sha256 !== releaseManifest.docsSite.sha256) throw new Error('文档站目录发生变化，停止发布')
  if (!compareArrays(releaseManifest.components, lock.components) || !compareArrays(releaseManifest.pages, lock.pages)) throw new Error('组件/文档范围与 lock 不一致')
  const siteManifest = readJson(join(docsPath, 'release-manifest.json'))
  if (siteManifest.releaseId !== lock.releaseId || siteManifest.version !== lock.version || siteManifest.scopeHash !== lock.scopeHash
    || !compareArrays(siteManifest.components || [], lock.components) || !compareArrays(siteManifest.pages || [], lock.pages)
    || JSON.stringify(normalizeComponentDocMapping(siteManifest.componentDocs || [])) !== JSON.stringify(normalizeComponentDocMapping(lock.componentDocs))) {
    throw new Error('文档站 release-manifest 与包/lock 的版本、范围或组件文档映射不一致')
  }
  if (archiveFiles(archivePath).some(path => path !== 'package/package.json' && !path.startsWith('package/dist/'))) throw new Error('组件包文件范围校验失败')
  for (const page of lock.pages) if (!existsSync(join(docsPath, `${page}.html`))) throw new Error(`文档产物缺页：${page}`)
  for (const unit of data.units) {
    if (lock.cumulativeFeatures.includes(unit.id)) continue
    for (const page of unit.pages) if (existsSync(join(docsPath, `${page}.html`))) throw new Error(`未选文档进入制品：${page}`)
  }
  console.log(`验收通过：${lock.releaseId}，组件包与文档站共享 ${lock.scopeHash}`)
  console.log(`组件 ${lock.components.length} 个；页面 ${lock.pages.length} 个；npm=${releaseManifest.package.sha256}`)
  console.log(`静态站点 SHA-256=${docsHash.sha256}`)
  if (!lock.baseline.onlineVerified) console.log('阻断提示：线上基线尚未人工核对，不能执行正式发布。')
}

function confirmInitialBaseline(options, data) {
  const version = normalizeVersion(options.version || '')
  if (version !== '0.0.1') throw new Error('当前只允许核对并确认已有的 v0.0.1 基线；后续版本由已完成发布记录生成')
  if (!options['confirm-online-scope'] || !options.by) throw new Error('必须人工核对线上组件文档与已发布包范围后，使用 --confirm-online-scope --by <确认人>；不要以源码提交日期代替部署证据')
  const baseline = readJson(baselineFile('0.0.1'))
  validateBaseline(baseline, data.units)
  const routeAuditPath = join(root, 'releases/audits/v0.0.1-live-route-check.json')
  if (!existsSync(routeAuditPath)) throw new Error('缺少项目/线上组件路由及已发布包审计；先运行 pnpm release:audit-online 并提供 registry tarball 证据')
  const routeAudit = readJson(routeAuditPath)
  const auditedAt = Date.parse(routeAudit.generatedAt || '')
  const projectComponentRoutes = readdirSync(join(root, 'packages/docs/components'))
    .filter(name => name.endsWith('.md')).map(name => `components/${name.slice(0, -3)}`)
  const sourceRoutesMatch = JSON.stringify(sortUnique(projectComponentRoutes))
    === JSON.stringify(sortUnique(routeAudit.projectRoutes || []))
  const packageComponents = routeAudit.packageVerification?.components || []
  const onlineDocComponents = routeAudit.packageVerification?.onlineDocComponents || []
  const baselineComponentsMatch = routeAudit.packageVerification?.status === 'match'
    && routeAudit.packageVerification.version === '0.0.1'
    && JSON.stringify(sortUnique(packageComponents)) === JSON.stringify(sortUnique(baseline.components))
    && JSON.stringify(sortUnique(onlineDocComponents)) === JSON.stringify(sortUnique(baseline.components))
  if (routeAudit.schemaVersion !== 2 || routeAudit.baseline !== 'v0.0.1' || routeAudit.result !== 'scope-match'
    || routeAudit.onlineInventorySource?.requestedUrl !== 'http://veui.rongmeibao.com:18765/'
    || !Number.isFinite(auditedAt) || Date.now() - auditedAt > 24 * 60 * 60 * 1000 || auditedAt > Date.now() + 5 * 60 * 1000
    || !sourceRoutesMatch || !baselineComponentsMatch
    || routeAudit.counts?.projectComponentDocsWithoutMapping !== 0
    || routeAudit.counts?.onlineComponentDocsWithoutMapping !== 0) {
    throw new Error('项目/线上组件路由、精确已发布 vue-elite-ui@0.0.1 包导出或 v0.0.1 组件范围未能证明一致；指南页不参与组件对应，项目未上线路由不视为错误。请核实 registry/版本证据并按线上实际发布范围修订基线。')
  }
  if (process.stdin.isTTY && !options['dry-run']) {
    console.log(`即将记录：线上组件文档与 registry 已发布包 vue-elite-ui@0.0.1 的组件导出一致，并与 v0.0.1 的 ${baseline.components.length} 个组件范围一致。`)
    if (!options['dry-run']) return askYesNo('你已实际核对线上页面和功能范围并确认一致？输入 yes：').then(confirmed => {
      if (!confirmed) throw new Error('未确认线上范围，基线状态保持不变')
      baseline.status = 'confirmed'
      baseline.onlineVerified = true
      baseline.confirmedBy = options.by
      baseline.confirmedAt = new Date().toISOString()
      baseline.evidence.push({ type: 'human-online-scope-confirmation', value: `由 ${options.by} 于 ${baseline.confirmedAt} 确认线上组件文档路由与已发布包 vue-elite-ui@0.0.1 及 v0.0.1 组件范围一致` })
      writeJson(baselineFile('0.0.1'), baseline)
      console.log('v0.0.1 基线线上范围已确认。')
    })
  }
  if (!options['dry-run']) throw new Error('基线确认必须在交互终端逐项确认；不能通过非交互脚本静默确认线上环境')
  console.log(`dry-run：v0.0.1 的 ${baseline.components.length} 个组件及线上组件文档/已发布包映射仍待人工核对；指南页不参与。`)
}

function printStatus(options) {
  const version = options.version ? releaseId(options.version) : undefined
  const versions = existsSync(plansDir)
    ? readdirSync(plansDir, { withFileTypes: true }).filter(entry => entry.isFile() && entry.name.endsWith('.json')).map(entry => entry.name.slice(0, -5)).sort()
    : []
  const targets = version ? [version] : versions
  if (!targets.length) { console.log('尚无发布计划。'); return }
  for (const id of targets) {
    const planPath = join(plansDir, `${id}.json`)
    const lockPath = join(locksDir, `${id}.lock.json`)
    const resultPath = join(resultsDir, `${id}.json`)
    const plan = existsSync(planPath) ? readJson(planPath) : null
    const lock = existsSync(lockPath) ? readJson(lockPath) : null
    const result = existsSync(resultPath) ? readJson(resultPath) : null
    console.log(`${id}: ${result?.status || lock?.status || plan?.status || 'unknown'}`)
    if (plan) console.log(`  计划：${plan.selectedFeatures.join(', ')}`)
    if (lock) console.log(`  范围：${lock.components.length} 组件 / ${lock.pages.length} 页面；${lock.scopeHash}`)
    if (result) console.log(`  组件包：${result.package.status}；文档站：${result.docsSite.status}`)
  }
}

function printHelp() {
  console.log(`按版本清单组合并验证组件包与文档站（不会自动执行生产发布）

用法：
  pnpm release:features
  pnpm release:plan --version 0.0.2 [--base v0.0.1] --select <功能ID,...> [--accept-dependencies]
  pnpm release:plan --version 0.0.1 --base v0.0.1 --select business-data-components --rebuild-baseline
  pnpm release:review --plan releases/plans/v0.0.2.json  # 先展示完整清单
  pnpm release:approve --plan releases/plans/v0.0.2.json --review-hash <hash> --by <用户> --confirmation <明确确认原文>
  pnpm release:check --plan releases/plans/v0.0.2.json [--metadata-only]
  pnpm release:assemble --plan releases/plans/v0.0.2.json
  pnpm release:build --lock releases/locks/v0.0.2.lock.json
  pnpm release:verify --lock releases/locks/v0.0.2.lock.json
  pnpm release:status [--version v0.0.2]
  pnpm release:baseline-confirm --version v0.0.1 --by <确认人> --confirm-online-scope
  pnpm release:audit-online --url http://veui.rongmeibao.com:18765/ [--output <仓库内JSON路径>]

计划中未选功能不会 cherry-pick 到候选快照；已发布基线能力累计保留。--rebuild-baseline 仅允许按明确清单重建同版本候选，不修改历史基线，也不证明历史发布事实。build 会生成仅含 dist 的 npm tarball，并用该 tarball 构建隔离文档站。
正式发布命令不会在此实现阶段自动执行；线上基线尚待人工核验。`)
}

async function main() {
  const { command, options } = parseArgs(process.argv.slice(2))
  if (options.help || command === 'help') return printHelp()
  const data = loadData()
  if (command === 'features') {
    const baseline = options.base ? readJson(baselineFile(options.base)) : latestConfirmedBaseline(data.units)
    validateBaseline(baseline, data.units)
    return printUnits(data.units, baseline)
  }
  if (command === 'plan') return createPlan(options, data)
  if (command === 'check') {
    const { path, baseline } = getPlan(options, data)
    console.log(`计划结构和依赖有效：${relative(root, path)}`)
    console.log(`基线线上核验：${baseline.onlineVerified ? '已确认' : '待人工确认（阻断正式发布）'}`)
    if (options['metadata-only']) return
    return
  }
  if (command === 'assemble') return assemble(options, data)
  if (command === 'build') return build(options, data)
  if (command === 'verify') return verifyArtifacts(options, data)
  if (command === 'status') return printStatus(options)
  if (command === 'baseline-confirm') return confirmInitialBaseline(options, data)
  throw new Error(`未知命令：${command}`)
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (import.meta.url === invokedPath) {
  main().catch(error => {
    console.error(`发布流程停止：${error.message}`)
    process.exitCode = 1
  })
}

export { compareVersions, expandSelection, normalizeVersion, parseComponentExports, validateCatalog, validatePlan }
