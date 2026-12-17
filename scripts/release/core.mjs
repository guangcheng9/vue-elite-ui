const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/

export function normalizeVersion(value) {
  const version = String(value || '').replace(/^v/, '')
  if (!SEMVER.test(version)) throw new Error(`版本号必须符合 SemVer，例如 0.0.2；收到：${value || '空'}`)
  return version
}

export function compareVersions(left, right) {
  const a = normalizeVersion(left).split('+')[0]
  const b = normalizeVersion(right).split('+')[0]
  const [aCore, aPre = ''] = a.split('-', 2)
  const [bCore, bPre = ''] = b.split('-', 2)
  const aParts = aCore.split('.').map(Number)
  const bParts = bCore.split('.').map(Number)
  for (let index = 0; index < 3; index += 1) {
    if (aParts[index] !== bParts[index]) return aParts[index] > bParts[index] ? 1 : -1
  }
  if (!aPre && !bPre) return 0
  if (!aPre) return 1
  if (!bPre) return -1
  const aIds = aPre.split('.')
  const bIds = bPre.split('.')
  for (let index = 0; index < Math.max(aIds.length, bIds.length); index += 1) {
    if (aIds[index] === undefined) return -1
    if (bIds[index] === undefined) return 1
    if (aIds[index] === bIds[index]) continue
    const aNumeric = /^\d+$/.test(aIds[index])
    const bNumeric = /^\d+$/.test(bIds[index])
    if (aNumeric && bNumeric) return Number(aIds[index]) > Number(bIds[index]) ? 1 : -1
    if (aNumeric !== bNumeric) return aNumeric ? -1 : 1
    return aIds[index] > bIds[index] ? 1 : -1
  }
  return 0
}

export function expandSelection(requested, units, alreadyReleased = []) {
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const released = new Set(alreadyReleased)
  const selected = new Set()
  const unknown = requested.filter(id => !byId.has(id))
  if (unknown.length) throw new Error(`未知功能单元：${unknown.join(', ')}`)
  const add = id => {
    if (released.has(id) || selected.has(id)) return
    selected.add(id)
    const unit = byId.get(id)
    for (const dependency of [...unit.requiresUnits, ...unit.requiresSourceUnits]) add(dependency)
  }
  requested.forEach(add)
  return {
    selected: [...selected],
    addedDependencies: [...selected].filter(id => !requested.includes(id)),
  }
}

export function validateCatalog(catalog) {
  const errors = []
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.units)) return ['功能目录 schemaVersion/units 格式无效']
  const ids = new Set()
  for (const unit of catalog.units) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(unit.id) || ids.has(unit.id)) errors.push(`功能单元 ID 无效或重复：${unit.id}`)
    ids.add(unit.id)
    for (const key of ['components', 'pages', 'modifiedComponents', 'modifiedPages', 'requiresUnits', 'requiresSourceUnits', 'componentDocs']) {
      if (!Array.isArray(unit[key])) errors.push(`${unit.id} 缺少 ${key} 数组`)
    }
    for (const page of [...(unit.pages || []), ...(unit.modifiedPages || [])]) {
      if (typeof page !== 'string' || page.startsWith('/') || page.endsWith('.md') || page.includes('..')) {
        errors.push(`${unit.id} 文档路由必须是相对 packages/docs 的无扩展名路径：${page}`)
      }
    }
    const mappedPages = new Set()
    const mappedComponents = new Set()
    for (const item of unit.componentDocs || []) {
      if (!item || typeof item.page !== 'string' || !Array.isArray(item.components) || !item.components.length) {
        errors.push(`${unit.id} 的 componentDocs 项必须包含 page 和非空 components 数组`)
        continue
      }
      if (mappedPages.has(item.page)) errors.push(`${unit.id} componentDocs 页面重复映射：${item.page}`)
      mappedPages.add(item.page)
      if (!(unit.pages || []).includes(item.page)) errors.push(`${unit.id} componentDocs 页面不在新增 pages 中：${item.page}`)
      for (const component of item.components) {
        if (!(unit.components || []).includes(component)) errors.push(`${unit.id} componentDocs 映射了非新增组件：${component}`)
        if (mappedComponents.has(component)) errors.push(`${unit.id} 组件重复映射到文档：${component}`)
        mappedComponents.add(component)
      }
    }
    for (const page of unit.pages || []) if (!mappedPages.has(page)) errors.push(`${unit.id} 新增组件文档页缺少显式 componentDocs 映射：${page}`)
    for (const component of unit.components || []) if (!mappedComponents.has(component)) errors.push(`${unit.id} 新增组件缺少 componentDocs 映射：${component}`)
  }
  for (const unit of catalog.units) {
    for (const dependency of [...(unit.requiresUnits || []), ...(unit.requiresSourceUnits || [])]) {
      if (!ids.has(dependency)) errors.push(`${unit.id} 依赖不存在的功能：${dependency}`)
    }
  }
  const state = new Map()
  const visit = id => {
    if (state.get(id) === 1) { errors.push(`功能依赖形成循环：${id}`); return }
    if (state.get(id) === 2) return
    state.set(id, 1)
    const unit = catalog.units.find(item => item.id === id)
    for (const dependency of [...(unit?.requiresUnits || []), ...(unit?.requiresSourceUnits || [])]) visit(dependency)
    state.set(id, 2)
  }
  for (const id of ids) visit(id)
  return [...new Set(errors)]
}
export function validatePlan(plan, baseline, units, { allowBaselineRebuild = false } = {}) {
  const errors = []
  if (plan.schemaVersion !== 1) errors.push('schemaVersion 必须为 1')
  try {
    normalizeVersion(plan.version)
    if (plan.releaseId !== `v${normalizeVersion(plan.version)}`) errors.push('releaseId 与 version 不一致')
  } catch (error) { errors.push(error.message) }
  if (plan.baseline !== baseline.version) errors.push(`计划基线 ${plan.baseline} 与所选基线 ${baseline.version} 不一致`)
  if (!Array.isArray(plan.selectedFeatures) || plan.selectedFeatures.length === 0) errors.push('至少选择一个待发布功能单元')
  const selected = new Set(plan.selectedFeatures || [])
  const byId = new Map(units.map(unit => [unit.id, unit]))
  const released = new Set(baseline.releasedFeatures || [])
  for (const id of selected) {
    const unit = byId.get(id)
    if (!unit) { errors.push(`计划引用未知功能：${id}`); continue }
    if (released.has(id)) errors.push(`${id} 已包含在 ${baseline.version} 基线中，不能重复选择`)
    for (const dependency of [...unit.requiresUnits, ...unit.requiresSourceUnits]) {
      if (!selected.has(dependency) && !released.has(dependency)) errors.push(`${id} 缺少功能依赖 ${dependency}`)
    }
  }
  if (!Array.isArray(plan.excludedFeatures)) errors.push('excludedFeatures 必须是数组')
  const allPending = units.map(unit => unit.id).filter(id => !released.has(id))
  const expectedExcluded = allPending.filter(id => !selected.has(id)).sort()
  const actualExcluded = [...(plan.excludedFeatures || [])].sort()
  if (JSON.stringify(expectedExcluded) !== JSON.stringify(actualExcluded)) errors.push('excludedFeatures 与待排功能目录不一致')
  const isBaselineRebuild = allowBaselineRebuild && plan.rebuildBaseline === true && compareVersions(plan.version, baseline.version) === 0
  if (plan.rebuildBaseline === true && !allowBaselineRebuild) errors.push('仅显式重建流程允许复用基线版本')
  if (!isBaselineRebuild && compareVersions(plan.version, baseline.version) <= 0) errors.push(`新版本必须高于基线 ${baseline.version}`)
  return errors
}

export function parseComponentExports(source) {
  const names = new Set()
  for (const match of source.matchAll(/\bexport\s*\{([^}]+)\}/g)) {
    for (const specifier of match[1].split(',')) {
      const localName = specifier.trim().split(/\s+as\s+/)[0]
      if (/^Eli[A-Z]/.test(localName)) names.add(localName)
    }
  }
  return [...names].sort()
}

export function validateComponentDocMapping(components, pages, componentDocs) {
  const errors = []
  if (!Array.isArray(components) || !Array.isArray(pages) || !Array.isArray(componentDocs)) {
    return ['组件导出、页面或 componentDocs 映射必须是数组']
  }
  const expectedComponents = new Set(components)
  if (expectedComponents.size !== components.length) errors.push('组件导出清单包含重复项')
  if (components.some(component => typeof component !== 'string' || !component)) errors.push('组件导出清单包含无效名称')
  if (pages.some(page => typeof page !== 'string' || !page || page.startsWith('/') || page.includes('..'))) errors.push('页面清单包含无效路由')
  if (new Set(pages).size !== pages.length) errors.push('页面清单包含重复路由')
  const componentPages = new Set(pages.filter(page => typeof page === 'string' && page.startsWith('components/')))
  const mappedPages = new Set()
  const mappedComponents = new Set()
  for (const item of componentDocs) {
    if (!item || typeof item.page !== 'string' || !Array.isArray(item.components) || item.components.length === 0) {
      errors.push('componentDocs 每项必须包含 page 和非空 components 数组')
      continue
    }
    if (!componentPages.has(item.page)) errors.push('映射页面不在组件文档路由清单中：' + item.page)
    if (mappedPages.has(item.page)) errors.push('组件文档页重复映射：' + item.page)
    mappedPages.add(item.page)
    const localComponents = new Set()
    for (const component of item.components) {
      if (typeof component !== 'string' || !expectedComponents.has(component)) {
        errors.push('映射引用了未知或未发布的组件导出：' + component)
        continue
      }
      if (localComponents.has(component) || mappedComponents.has(component)) {
        errors.push('组件导出重复归属文档页：' + component)
      }
      localComponents.add(component)
      mappedComponents.add(component)
    }
  }
  for (const component of expectedComponents) {
    if (!mappedComponents.has(component)) errors.push('组件导出缺少文档映射：' + component)
  }
  for (const page of componentPages) {
    if (!mappedPages.has(page)) errors.push('组件文档页没有对应导出：' + page)
  }
  return [...new Set(errors)]
}

export function normalizeComponentDocMapping(componentDocs) {
  return [...componentDocs]
    .map(item => ({ page: item.page, components: [...item.components].sort((a, b) => a.localeCompare(b)) }))
    .sort((a, b) => a.page.localeCompare(b.page))
}

export function sortUnique(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}


