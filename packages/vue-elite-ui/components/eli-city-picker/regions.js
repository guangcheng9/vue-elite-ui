import regions from './regions.json'

// Offline snapshot from trade-store's vk-uview-ui 1.5.0 libs/address tables.
// Build the public tree only when a picker actually uses the fallback.
let tree
export function defaultRegions() {
  function expand([value, label, children]) {
    const node = { value, label }
    if (children) node.children = Object.freeze(children.map(expand))
    return Object.freeze(node)
  }
  return tree ??= Object.freeze(regions.map(expand))
}

export function normalize(rows, fields, levels) {
  const { value = 'value', label = 'label', children = 'children', disabled = 'disabled' } = fields || {}
  function visit(list, index) {
    if (index >= levels || !Array.isArray(list)) return []
    return list.filter(item => item?.[value] != null && item[value] !== '').map(raw => ({
      value: raw[value], label: String(raw[label] ?? raw[value]), raw,
      disabled: Boolean(raw[disabled]) || raw.show === false,
      children: visit(raw[children], index + 1),
    }))
  }
  return visit(rows, 0)
}

export function resolvePath(nodes, values, levels, allLevels) {
  const columns = []
  const path = []
  for (let index = 0; index < levels; index++) {
    const all = allLevels.includes(index + 1)
    const items = all ? [{ label: '全部', value: '', raw: null }, ...nodes] : nodes
    columns.push(items)
    const match = items.find(node => node.value === values[index] && !node.disabled)
    if (!match) break
    path.push(match)
    if (match.value === '') break
    nodes = match.children
  }
  const complete = path.length === levels || path.at(-1)?.value === ''
  return { path, columns, complete }
}

export function searchPaths(nodes, keyword, levels) {
  const matches = []
  function visit(list, prefix) {
    for (const node of list) {
      if (node.disabled) continue
      const path = [...prefix, node]
      if (path.length === levels || !node.children.length) {
        if (!keyword || path.map(item => item.label).join('').includes(keyword)) matches.push(path)
      } else visit(node.children, path)
    }
  }
  visit(nodes, [])
  return matches
}
