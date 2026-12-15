import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const library = fileURLToPath(new URL('../packages/vue-elite-ui/', import.meta.url))
const demo = createRequire(new URL('../packages/demo/package.json', import.meta.url))
const parent = realpathSync(tmpdir())
const project = mkdtempSync(join(parent, 'vue-elite-ui-consumer-'))
function pnpm(cwd, ...args) {
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, stdio: 'inherit' })
}

try {
  pnpm(library, 'pack', '--pack-destination', project)
  const archives = readdirSync(project).filter(name => name.endsWith('.tgz'))
  assert.equal(archives.length, 1)
  // Only the Vue peer comes from the host. The UI must resolve from the packed archive.
  const vue = dirname(demo.resolve('vue/package.json')).replaceAll('\\', '/')
  writeFileSync(join(project, 'package.json'), JSON.stringify({
    private: true, type: 'module', dependencies: { vue: `link:${vue}`, 'vue-elite-ui': `file:./${archives[0]}` },
  }))
  pnpm(project, 'install', '--offline', '--ignore-scripts', '--no-frozen-lockfile', '--ignore-workspace')
  const require = createRequire(join(project, 'package.json'))
  const common = require('vue-elite-ui')
  const entry = join(project, 'consumer.mjs')
  writeFileSync(entry, `
    import * as ui from 'vue-elite-ui'
    import { createSSRApp, h } from 'vue'
    import { renderToString } from 'vue/server-renderer'
    export { ui }
    export const app = createSSRApp({ render: () => h(ui.EliButton, null, () => 'Save') })
    app.use(ui.default)
    export const html = await renderToString(app)
  `)
  const { ui, app, html } = await import(pathToFileURL(entry).href)
  assert.match(html, /eli-button__content/)
  assert.match(html, />Save</)
  assert.equal(typeof common.default.install, 'function')
  assert.equal(typeof common.createEliteUI, 'function')
  assert.deepEqual(Object.keys(common).sort(), Object.keys(ui).sort())
  const components = Object.keys(ui).filter(name => name.startsWith('Eli'))
  assert.ok(components.includes('EliRmbButton'))
  for (const key of components) assert.equal(app.component(ui[key].name), ui[key], key)

  writeFileSync(join(project, 'main.js'), `
    import { EliButton } from 'vue-elite-ui'
    import 'vue-elite-ui/style.css'
    console.log(EliButton.name)
  `)
  const { output } = await build({ root: project, configFile: false, logLevel: 'error',
    build: { write: false, rollupOptions: { input: join(project, 'main.js') } } })
  const css = output.find(asset => asset.fileName.endsWith('.css'))?.source
  assert.match(css, /\.eli-button\b/)
  assert.match(css, /--eli-color-primary:/)
  console.log(`独立安装通过，已验证 ${components.length} 个组件注册、ESM、CommonJS、SSR 与样式打包`)
} finally {
  if (dirname(realpathSync(project)) === parent) rmSync(project, { recursive: true, force: true, maxRetries: 3 })
}
