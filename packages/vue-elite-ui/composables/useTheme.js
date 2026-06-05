import { ref, watch } from 'vue'

/**
 * 主题切换 composable
 *
 * @param {object} globalConfig - 全局配置对象
 * @returns {{ theme: Ref, isDark: Ref, toggleTheme: Function, setTheme: Function }}
 */
export function useTheme(globalConfig) {
  const theme = ref(globalConfig?.theme || 'light')
  const isDark = ref(theme.value === 'dark')

  /**
   * 切换主题
   */
  function toggleTheme() {
    setTheme(isDark.value ? 'light' : 'dark')
  }

  /**
   * 设置主题
   * @param {'light'|'dark'|'auto'} newTheme
   */
  function setTheme(newTheme) {
    if (newTheme === 'auto') {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches
      theme.value = prefersDark ? 'dark' : 'light'
    } else {
      theme.value = newTheme
    }
    isDark.value = theme.value === 'dark'
  }

  watch(theme, (val) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', val)
    }
  }, { immediate: true })

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme,
  }
}
