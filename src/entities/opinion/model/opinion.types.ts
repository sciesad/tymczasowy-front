import type { z } from 'zod'

import type { opinionSummarySchema } from './opinion.schemas'

export type OpinionSummary = z.infer<typeof opinionSummarySchema>
