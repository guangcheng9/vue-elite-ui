let current, currentClose
export function activateSwipeCell(id, close) {
  if (current && current !== id) currentClose?.()
  current = id
  currentClose = close
}
export function deactivateSwipeCell(id) {
  if (current === id) { current = undefined; currentClose = undefined }
}
