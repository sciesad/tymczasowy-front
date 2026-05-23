import { z } from 'zod'

export const calendarMonthSchema = z.coerce
  .number({ error: 'Wybierz miesiąc od 1 do 12.' })
  .int('Numer miesiąca musi być liczbą całkowitą.')
  .min(1, 'Miesiąc musi być od 1 do 12.')
  .max(12, 'Miesiąc musi być od 1 do 12.')

export const calendarYearSchema = z.coerce
  .number()
  .int()
  .min(2000, 'Rok jest niepoprawny.')
  .max(2100, 'Rok jest niepoprawny.')
  .optional()

export const calendarQuerySchema = z.object({
  service_id: z.string().min(1, 'Brak identyfikatora usługi.'),
  owner_id: z.string().optional(),
  year: calendarYearSchema,
})

export const availabilityEntrySchema = z.object({
  service_id: z.string(),
  owner_id: z.string(),
  date: z.string(),
  start_time: z.string(),
  end_time: z.string(),
})

export const calendarResponseSchema = z.object({
  month: z.number(),
  year: z.number(),
  entries: z.array(availabilityEntrySchema),
})
