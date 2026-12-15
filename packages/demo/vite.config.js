import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { workspaceAliases } from '../../scripts/workspace-aliases.mjs'

export default defineConfig({
  resolve: { alias: workspaceAliases },
  plugins: [vue()],
})
