import type { WorkingDay } from '#/features/auth/model/auth.types'

export const SLOT_STEP_MINUTES = 30

export const WORKING_DAY_BY_WEEKDAY: Record<number, WorkingDay> = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday',
}

export const SHORT_WEEKDAY_LABELS = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd'] as const
