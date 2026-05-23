import type { z } from 'zod'

import type {
  serviceCategorySchema,
  serviceErrorSchema,
  servicePayloadSchema,
  serviceSchema,
} from './service.schemas'

export type ServiceCategory = z.infer<typeof serviceCategorySchema>
export type ServiceError = z.infer<typeof serviceErrorSchema>
export type ServiceFieldErrors = Partial<Record<keyof ServicePayload, string>>
export type ServiceItem = z.infer<typeof serviceSchema>
export type ServicePayload = z.infer<typeof servicePayloadSchema>
