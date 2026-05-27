import type { z } from 'zod'

import type {
  opinionCreatePayloadSchema,
  opinionErrorSchema,
  opinionFormSchema,
  opinionListItemSchema,
  opinionMutationResponseSchema,
  opinionUpdatePayloadSchema,
  opinionViewerSchema,
  ownerOpinionsResponseSchema,
} from './opinion.schemas'

export type OpinionCreatePayload = z.infer<typeof opinionCreatePayloadSchema>
export type OpinionError = z.infer<typeof opinionErrorSchema>
export type OpinionFormValues = z.infer<typeof opinionFormSchema>
export type OpinionListItem = z.infer<typeof opinionListItemSchema>
export type OpinionMutationResponse = z.infer<
  typeof opinionMutationResponseSchema
>
export type OpinionUpdatePayload = z.infer<typeof opinionUpdatePayloadSchema>
export type OpinionViewer = z.infer<typeof opinionViewerSchema>
export type OwnerOpinionsResponse = z.infer<typeof ownerOpinionsResponseSchema>

export type OpinionFieldErrors = Partial<
  Record<'comment' | 'owner_user_id' | 'rate', string>
>
