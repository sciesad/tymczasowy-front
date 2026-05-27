import { z } from 'zod'

export const opinionSummarySchema = z.object({
  average_rate: z.number().nullable(),
  count: z.number().int().min(0),
})
