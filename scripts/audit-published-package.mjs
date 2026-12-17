import process from 'node:process'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve, sep, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { createPublishedPackageEvidence } from './release/published-package.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const options = {}
const args = process.argv.slice(2)
for (let i = 0; i < args.length; i += 1) {
  const key = args[i]
  if (!key.startsWith('--')) throw new Error(`无法识别参数：${key}`)
  const value = args[i + 1]
  if (!value || value.startsWith('--')) throw new Error(`${key} 需要取值`)
  if (options[key]) throw new Error(`${key} 重复`)
  options[key] = value
  i += 1
}
for (const key of ['--tarball', '--metadata', '--registry', '--by', '--output']) {
  if (!options[key]) throw new Error(`缺少必需参数 ${key}`)
}
const tarball = await readFile(resolve(options['--tarball']))
const registryMetadata = JSON.parse((await readFile(resolve(options['--metadata']), 'utf8')).replace(/^\uFEFF/, ''))
const evidence = createPublishedPackageEvidence({
  tarball,
  registryMetadata,
  registry: options['--registry'],
  verifiedBy: options['--by'],
})
const outputPath = resolve(root, options['--output'])
const outputRelative = relative(root, outputPath)
if (outputRelative === '..' || outputRelative.startsWith(`..${sep}`) || isAbsolute(outputRelative)) throw new Error('证据输出路径必须位于仓库根目录内')
await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8')
console.log(`已核验 registry tarball：${evidence.name}@${evidence.version}；组件导出 ${evidence.components.length}；SHA-256 ${evidence.tarballSha256}；证据 ${options['--output']}`)


