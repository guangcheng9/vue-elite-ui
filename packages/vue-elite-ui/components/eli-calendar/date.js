import { dataProps } from '../shared/data.js'

export const calendarProps = {
  ...dataProps, minDate: String, maxDate: String, disabledDate: Function,
  disabled: { type: Boolean, default: undefined },
  customStyle: [String, Object],
}
export const pad = n => String(n).padStart(2, '0')
export function today() {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
export function daysInMonth(month) {
  const [year, number] = month.split('-').map(Number)
  return new Date(Date.UTC(year, number, 0)).getUTCDate()
}
/** @returns {day is string} */
export function isDay(day) {
  return typeof day === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(day)
    && Number(day.slice(8)) <= daysInMonth(day.slice(0, 7))
}
export function moveMonth(month, delta) {
  const [year, number] = month.split('-').map(Number)
  const date = new Date(Date.UTC(year, number - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`
}
export function dayDisabled(day, options, item) {
  return !isDay(day) || !!(options.disabled || item?.disabled ||
    (options.minDate && day < options.minDate.slice(0, 10)) ||
    (options.maxDate && day > options.maxDate.slice(0, 10)) || options.disabledDate?.(day, item?.raw))
}
export function validTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}
/** @param {{ minDate?: string, maxDate?: string }} bounds */
export function clampTime(day, time, bounds) {
  const { minDate, maxDate } = bounds
  if (day === minDate?.slice(0, 10) && time < minDate.slice(11)) return minDate.slice(11)
  if (day === maxDate?.slice(0, 10) && maxDate.length > 10 && time > maxDate.slice(11)) return maxDate.slice(11)
  return time
}
