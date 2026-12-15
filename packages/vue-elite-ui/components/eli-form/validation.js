export const formKey = Symbol('eli-form')

function isEmpty(value) {
  return value == null || (typeof value === 'string' && !value.trim()) || (Array.isArray(value) && !value.length)
}

export async function validateField(field, model) {
  const { name, label, error, required, rules } = field
  if (error) return error
  const value = model[name]
  const empty = isEmpty(value)
  if (required && empty) return rules.find(rule => rule.required)?.message || `${label || name}不能为空`
  for (const rule of rules) {
    const message = rule.message || `${label || name}格式有误`
    // A fresh expression keeps global and sticky patterns independent across submissions.
    if (!empty && rule.pattern && !new RegExp(rule.pattern).test(String(value))) return message
    if (rule.validator) {
      try {
        const result = await rule.validator(value, model)
        if (result === false) return message
        if (typeof result === 'string' && result) return result
      } catch (reason) {
        return rule.message || reason?.message || message
      }
    }
  }
  return ''
}
