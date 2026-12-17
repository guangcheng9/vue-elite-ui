export function parseVitePressPageIds(html) {
  const match = html.match(/window\.__VP_HASH_MAP__\s*=\s*JSON\.parse\(("(?:\\.|[^"\\])*")\s*\)/)
  if (!match) throw new Error('线上首页没有 VitePress __VP_HASH_MAP__；无法从站点路由清单发现页面')

  let pageMap
  try {
    pageMap = JSON.parse(JSON.parse(match[1]))
  } catch (error) {
    throw new Error(`线上 VitePress 路由清单格式无效：${error.message}`, { cause: error })
  }
  if (!pageMap || typeof pageMap !== 'object' || Array.isArray(pageMap)) {
    throw new Error('线上 VitePress 路由清单不是页面映射对象')
  }
  return Object.keys(pageMap).sort()
}

export function componentRoutesFromPageIds(pageIds) {
  return pageIds
    .filter(pageId => /^components_.+\.md$/.test(pageId))
    .map(pageId => `components/${pageId.slice('components_'.length, -'.md'.length)}`)
    .sort()
}

export function compareComponentInventory({ projectRoutes, onlineRoutes, pageIds, componentDocs, packageEvidence, expectedPackageName }) {
  const project = [...new Set(projectRoutes)].sort()
  const online = [...new Set(onlineRoutes)].sort()
  const projectSet = new Set(project)
  const onlineSet = new Set(online)
  const matched = online.filter(route => projectSet.has(route))
  const projectOnly = project.filter(route => !onlineSet.has(route))
  const onlineOnly = online.filter(route => !projectSet.has(route))
  const projectDocs = project.map(page => ({ page, components: componentDocs[page] || [] }))
  const onlineDocs = online.map(page => ({ page, components: componentDocs[page] || [] }))
  const unmappedProjectDocs = projectDocs.filter(item => item.components.length === 0)
  const unmappedOnlineDocs = onlineDocs.filter(item => item.components.length === 0)
  const projectComponents = [...new Set(projectDocs.flatMap(item => item.components))].sort()
  const onlineComponents = [...new Set(onlineDocs.flatMap(item => item.components))].sort()
  const nonComponentPages = pageIds.filter(pageId => !/^components_.+\.md$/.test(pageId)).sort()

  let packageVerification
  if (!packageEvidence) {
    packageVerification = {
      status: 'unverified',
      reason: '没有提供从实际已发布 registry tarball 核验的组件导出证据。',
      packageName: null,
      evidenceFile: null,
      version: null,
      registry: null,
      integrity: null,
      tarballSha256: null,
      components: [],
      onlineDocComponents: onlineComponents,
      onlineDocsMissingFromPackage: [],
      packageComponentsWithoutOnlineDocs: [],
      matchesOnlineDocs: false,
    }
  } else {
    const completeEvidence = packageEvidence.schemaVersion === 1
      && packageEvidence.source === 'registry-tarball'
      && typeof packageEvidence.registry === 'string'
      && typeof packageEvidence.name === 'string'
      && (!expectedPackageName || packageEvidence.name === expectedPackageName)
      && typeof packageEvidence.version === 'string'
      && typeof packageEvidence.integrity === 'string'
      && /^sha(?:256|384|512)-/.test(packageEvidence.integrity)
      && typeof packageEvidence.tarballSha256 === 'string'
      && /^[a-f0-9]{64}$/i.test(packageEvidence.tarballSha256)
      && typeof packageEvidence.verifiedBy === 'string'
      && packageEvidence.verifiedBy.trim().length > 0
      && typeof packageEvidence.verifiedAt === 'string'
      && Number.isFinite(Date.parse(packageEvidence.verifiedAt))
      && Array.isArray(packageEvidence.components)
      && packageEvidence.components.every(name => /^Eli[A-Z]/.test(name))
    const packageComponents = completeEvidence ? [...new Set(packageEvidence.components)].sort() : []
    const packageSet = new Set(packageComponents)
    const onlineSetOfComponents = new Set(onlineComponents)
    const onlineDocsMissingFromPackage = onlineDocs
      .filter(item => item.components.some(name => !packageSet.has(name)))
      .map(item => ({ page: item.page, components: item.components.filter(name => !packageSet.has(name)) }))
    const packageComponentsWithoutOnlineDocs = packageComponents.filter(name => !onlineSetOfComponents.has(name))
    const matchesOnlineDocs = completeEvidence
      && onlineDocsMissingFromPackage.length === 0
      && packageComponentsWithoutOnlineDocs.length === 0
    packageVerification = {
      status: !completeEvidence ? 'unverified' : matchesOnlineDocs ? 'match' : 'mismatch',
      reason: completeEvidence ? null : 'package evidence 缺少精确 registry、包名/版本、integrity、tarball SHA-256、核验人/时间或组件导出清单。',
      packageName: packageEvidence.name || null,
      evidenceFile: packageEvidence.evidenceFile || null,
      version: packageEvidence.version || null,
      registry: packageEvidence.registry || null,
      integrity: packageEvidence.integrity || null,
      tarballSha256: packageEvidence.tarballSha256 || null,
      components: packageComponents,
      onlineDocComponents: onlineComponents,
      onlineDocsMissingFromPackage,
      packageComponentsWithoutOnlineDocs,
      matchesOnlineDocs,
    }
  }

  const routeStatus = onlineOnly.length || unmappedOnlineDocs.length || unmappedProjectDocs.length
    ? 'mismatch'
    : 'aligned-subset'
  const result = routeStatus === 'mismatch'
    ? 'component-route-mismatch'
    : packageVerification.status === 'unverified'
      ? 'package-unverified'
      : packageVerification.status === 'mismatch'
        ? 'package-component-mismatch'
        : 'scope-match'

  return {
    result,
    routeStatus,
    counts: {
      projectComponentRoutes: project.length,
      onlineComponentRoutes: online.length,
      routesPresentInBoth: matched.length,
      projectOnlyNotYetOnline: projectOnly.length,
      onlineOnlyNotInProject: onlineOnly.length,
      projectComponentExportsMapped: projectComponents.length,
      onlineComponentExportsMapped: onlineComponents.length,
      projectComponentDocsWithoutMapping: unmappedProjectDocs.length,
      onlineComponentDocsWithoutMapping: unmappedOnlineDocs.length,
      nonComponentPagesIgnored: nonComponentPages.length,
    },
    projectRoutes: project,
    onlineRoutes: online,
    routesPresentInBoth: matched,
    projectOnlyNotYetOnline: projectOnly,
    onlineOnlyNotInProject: onlineOnly,
    projectDocs,
    onlineDocs,
    unmappedProjectDocs,
    unmappedOnlineDocs,
    nonComponentPagesIgnored: nonComponentPages,
    packageVerification,
    limitations: [
      '线上路由清单只读取首页 HTML 中的 VitePress __VP_HASH_MAP__；没有逐个请求、猜测或探测组件/待发布/指南路由。',
      '指南页和首页不参与组件文档路由与组件包导出的对应检查。',
      '项目有而线上没有的组件文档路由视为尚未上线/待分步发布，不作为线上范围错误。',
      '组件包对应关系只有在提供确切已发布 registry tarball 证据时才会验证；源码导出清单或工作区包不证明已发布。',
      '路由及导出集合相符不证明线上渲染内容与本地 Markdown 源码逐字节一致。',
    ],
  }
}




