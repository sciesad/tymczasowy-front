import type { z } from 'zod'

import type {
  availabilityEntrySchema,
  calendarQuerySchema,
  calendarResponseSchema,
} from './booking.schemas'

export type AvailabilityEntry = z.infer<typeof availabilityEntrySchema>
export type CalendarQuery = z.infer<typeof calendarQuerySchema>
export type CalendarResponse = z.infer<typeof calendarResponseSchema>
