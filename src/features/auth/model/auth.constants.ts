import type { WorkingDay } from './auth.types'
export { authSessionStorageKey } from '#/shared/api/session'

export const workingDayOptions: Array<{ label: string; value: WorkingDay }> = [
  { label: 'Pon', value: 'monday' },
  { label: 'Wt', value: 'tuesday' },
  { label: 'Sr', value: 'wednesday' },
  { label: 'Czw', value: 'thursday' },
  { label: 'Pt', value: 'friday' },
  { label: 'Sob', value: 'saturday' },
  { label: 'Nd', value: 'sunday' },
]
