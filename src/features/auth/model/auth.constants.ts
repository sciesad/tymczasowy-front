import type { WorkingDay } from './auth.types'
import { mockAuthSessionStorageKey } from '#/shared/api/mock/constants'

export const authSessionStorageKey = mockAuthSessionStorageKey

export const workingDayOptions: Array<{ label: string; value: WorkingDay }> = [
  { label: 'Pon', value: 'monday' },
  { label: 'Wt', value: 'tuesday' },
  { label: 'Sr', value: 'wednesday' },
  { label: 'Czw', value: 'thursday' },
  { label: 'Pt', value: 'friday' },
  { label: 'Sob', value: 'saturday' },
  { label: 'Nd', value: 'sunday' },
]
