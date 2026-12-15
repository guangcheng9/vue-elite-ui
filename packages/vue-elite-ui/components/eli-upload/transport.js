// Native multipart transport. A signed OSS form can use the same transport as
// the backend. A signed PUT sends the file itself, without a multipart wrapper.
export function sendFile(config, { file, signal, onProgress }) {
  return new Promise((resolve, reject) => {
    if (!config?.url) throw new Error('请配置上传地址或上传函数')
    const xhr = new XMLHttpRequest()
    const method = (config.method || 'POST').toUpperCase()
    xhr.open(method, config.url)
    xhr.withCredentials = !!config.withCredentials
    for (const [key, value] of Object.entries(config.headers || {})) xhr.setRequestHeader(key, value)
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(e.loaded / e.total * 100) }
    const abort = () => xhr.abort()
    xhr.onloadend = () => signal.removeEventListener('abort', abort)
    xhr.onerror = () => reject(new Error('网络错误'))
    xhr.onabort = () => reject(new Error('上传已取消'))
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(`上传失败 (${xhr.status})`))
      let body = xhr.responseText
      try { body = JSON.parse(body) } catch { /* OSS may return text or an empty body. */ }
      resolve(config.result ?? body)
    }
    if (signal.aborted) return reject(new Error('上传已取消'))
    signal.addEventListener('abort', abort, { once: true })
    if (method === 'PUT') return xhr.send(file)
    const form = new FormData()
    for (const [key, value] of Object.entries(config.params || {})) form.append(key, value)
    form.append(config.name || 'file', file)
    xhr.send(form)
  })
}

export function accepts(file, accept) {
  if (!accept) return true
  const mime = file.type.toLowerCase()
  return accept.toLowerCase().split(',').some(part => {
    const rule = part.trim()
    if (!rule) return false
    if (rule[0] === '.') return file.name.toLowerCase().endsWith(rule)
    return rule === '*/*' || (rule.endsWith('/*') ? mime.startsWith(rule.slice(0, -1)) : mime === rule)
  })
}

export function fileInfo(raw, fields = {}, file) {
  const url = typeof raw === 'string' ? raw : raw?.[fields.url || 'url'] ?? raw?.url ?? raw?.relUrl
  if (typeof url !== 'string' || !url.trim()) throw new Error('上传结果中缺少文件地址')
  return {
    url, name: raw?.[fields.name || 'name'] || raw?.name || file?.name || url.split('/').pop(),
    type: raw?.[fields.type || 'type'] || raw?.type || file?.type || '',
    size: raw?.[fields.size || 'size'] ?? raw?.size ?? file?.size,
  }
}

export function previewUrl(path, prefix) {
  if (/^(?:https?:|blob:|data:(?:image|video)\/|\/\/)/i.test(path)) return path
  // eslint-disable-next-line no-control-regex -- reject ASCII control characters in preview URLs
  if (/^[a-z][\w+.-]*:/i.test(path.trim()) || /[\u0000-\u001f]/.test(path)) return ''
  return prefix ? `${prefix.replace(/\/$/, '')}/${path.replace(/^\//, '')}` : path
}
