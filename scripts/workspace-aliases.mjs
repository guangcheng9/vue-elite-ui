import { fileURLToPath } from 'node:url'

// Keep HMR and fresh checkouts independent of the last library build.
const source = file => fileURLToPath(new URL(`../packages/vue-elite-ui/${file}`, import.meta.url))
export const workspaceAliases = [
  { find: /^vue-elite-ui$/, replacement: source('index.js') },
  { find: /^vue-elite-ui\/style\.css$/, replacement: source('style.css') },
]
