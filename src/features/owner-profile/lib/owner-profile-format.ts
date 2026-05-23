import type { WorkingDay } from '#/features/auth/model/auth.types'
import { workingDayOptions } from '#/features/auth/model/auth.constants'

const workingDayLabelByValue = Object.fromEntries(
  workingDayOptions.map((option) => [option.value, option.label]),
) as Record<WorkingDay, string>

export function formatWorkingDays(days: WorkingDay[]) {
  const order = workingDayOptions.map((option) => option.value)
  const sorted = [...days].sort((a, b) => order.indexOf(a) - order.indexOf(b))

  return sorted.map((day) => workingDayLabelByValue[day]).join(', ')
}

export function formatWorkingHoursRange(range: string) {
  const [start, end] = range.split('-')

  if (!start || !end) {
    return range
  }

  return `${start.trim()} - ${end.trim()}`
}

export function ownerDisplayName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`
}
