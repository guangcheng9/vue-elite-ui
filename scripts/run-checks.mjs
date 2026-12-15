import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const directory = new URL('./', import.meta.url)
const checks = readdirSync(directory).filter(name => /^check-.*\.mjs$/.test(name)).sort()
if (!checks.length) throw new Error('未找到回归脚本')

// Each script gets an isolated Vue instance and its own mocked browser globals.
for (const name of checks) {
  console.log(`\n${name}`)
  const result = spawnSync(process.execPath, [fileURLToPath(new URL(name, directory))], { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
console.log(`\n全部 ${checks.length} 个检查脚本通过`)
