import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'

function tarString(block, start, length) {
  const end = block.indexOf(0, start)
  return block.subarray(start, end >= start && end < start + length ? end : start + length).toString('utf8')
}

export function readNpmTarball(buffer) {
  const tar = gunzipSync(buffer)
  const entries = new Map()
  let offset = 0
  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512)
    if (header.every(byte => byte === 0)) break
    const name = tarString(header, 0, 100)
    const prefix = tarString(header, 345, 155)
    const path = prefix ? `${prefix}/${name}` : name
    const sizeText = tarString(header, 124, 12).trim().replace(/\0/g, '')
    const size = Number.parseInt(sizeText || '0', 8)
    const type = String.fromCharCode(header[156] || 48)
    if (!Number.isSafeInteger(size) || size < 0 || offset + 512 + size > tar.length) throw new Error(`tar entry 大小无效：${path}`)
    const dataStart = offset + 512
    if (type === '0' || type === '\0') entries.set(path, tar.subarray(dataStart, dataStart + size))
    offset = dataStart + Math.ceil(size / 512) * 512
  }
  return entries
}

export function parsePublishedComponentExports(esmSource) {
  const exports = new Set()
  for (const match of esmSource.matchAll(/\bexport\s*\{([^}]+)\}/g)) {
    for (const specifier of match[1].split(',')) {
      const parts = specifier.trim().split(/\s+as\s+/)
      const exportedName = (parts[1] || parts[0]).trim()
      if (/^Eli[A-Z]/.test(exportedName)) exports.add(exportedName)
    }
  }
  if (!exports.size) throw new Error('已发布 ESM bundle 中未找到 Eli* 具名导出')
  return [...exports].sort()
}

export function createPublishedPackageEvidence({ tarball, registryMetadata, registry, verifiedBy, verifiedAt = new Date().toISOString() }) {
  const dist = registryMetadata?.dist || registryMetadata
  const manifestEntry = readNpmTarball(tarball)
  const packageJsonEntry = manifestEntry.get('package/package.json')
  const esmEntry = manifestEntry.get('package/dist/vue-elite-ui.es.js')
  if (!packageJsonEntry || !esmEntry) throw new Error('registry tarball 缺少 package/package.json 或 dist/vue-elite-ui.es.js')
  const manifest = JSON.parse(packageJsonEntry.toString('utf8'))
  if (typeof manifest.name !== 'string' || typeof manifest.version !== 'string') throw new Error('tarball package.json 缺少 name/version')
  if (registryMetadata.name !== manifest.name || registryMetadata.version !== manifest.version) {
    throw new Error('registry metadata 的 name/version 与 tarball package.json 不匹配；请使用同一精确版本查询和下载')
  }

  const integrity = dist?.integrity
  if (typeof integrity !== 'string' || !/^sha512-[A-Za-z0-9+/]+=*$/.test(integrity)) {
    throw new Error('registry metadata 缺少 sha512 dist.integrity')
  }
  const computedIntegrity = `sha512-${createHash('sha512').update(tarball).digest('base64')}`
  if (computedIntegrity !== integrity) throw new Error('tarball SHA-512 integrity 与 registry metadata 不匹配')
  if (typeof verifiedBy !== 'string' || !verifiedBy.trim()) throw new Error('必须记录 registry 包核验人 --by')

  return {
    schemaVersion: 1,
    source: 'registry-tarball',
    registry: new URL(registry).href,
    name: manifest.name,
    version: manifest.version,
    tarballUrl: dist.tarball || null,
    integrity,
    tarballSha256: createHash('sha256').update(tarball).digest('hex'),
    components: parsePublishedComponentExports(esmEntry.toString('utf8')),
    verifiedBy: verifiedBy.trim(),
    verifiedAt,
  }
}

