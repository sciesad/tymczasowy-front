import { POLISH_MONTH_NAMES } from '#/entities/reservation'

export function formatMonthLabel(month: number, year: number) {
  return `${POLISH_MONTH_NAMES[month - 1]} ${year}`
}

export function isoDateOf(year: number, month: number, day: number) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${year}-${pad(month)}-${pad(day)}`
}

/**
 * Convert JS getDay() (Sunday = 0) into a Monday-first column index 0–6.
 */
export function mondayFirstWeekday(date: Date) {
  const day = date.getDay()
  return day === 0 ? 6 : day - 1
}
