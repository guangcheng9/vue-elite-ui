import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['**/dist/**', '**/.vitepress/cache/**', '**/.vitepress/.temp/**'] },
  js.configs.recommended,
  { rules: { 'no-unused-vars': ['error', { ignoreRestSiblings: true }] } },
  ...vue.configs['flat/essential'],
  {
    // Preview files share a reactive state object with the controls and source viewer.
    files: ['packages/docs/.vitepress/theme/{dataExamples,rmbExamples}/*.vue'],
    rules: {
      'vue/no-mutating-props': ['error', { shallowOnly: true }],
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    files: ['packages/**/*.{js,vue}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['**/*.mjs', '**/vite.config.js', '**/.vitepress/config.js'],
    languageOptions: { globals: globals.node },
  },
]
