import { z } from 'zod'

import { opinionSummarySchema } from '#/entities/opinion'

export const opinionCommentSchema = z
  .string()
  .trim()
  .min(3, 'Wpisz komentarz, minimum 3 znaki.')
  .max(500, 'Komentarz może mieć maksymalnie 500 znaków.')

export const opinionRatingSchema = z.coerce
  .number({ error: 'Wybierz ocenę od 1 do 5.' })
  .int('Ocena musi być pełną liczbą gwiazdek.')
  .min(1, 'Wybierz ocenę od 1 do 5.')
  .max(5, 'Wybierz ocenę od 1 do 5.')

export const opinionFormSchema = z.object({
  comment: opinionCommentSchema,
  rate: opinionRatingSchema,
})

export const opinionCreatePayloadSchema = opinionFormSchema.extend({
  owner_user_id: z.string().min(1, 'Brak identyfikatora salonu.'),
})

export const opinionUpdatePayloadSchema = opinionFormSchema

export const opinionAuthorSchema = z.object({
  first_name: z.string(),
  id: z.string(),
  last_name: z.string(),
})

export const opinionListItemSchema = z.object({
  author: opinionAuthorSchema,
  comment: z.string(),
  created_at: z.string(),
  id: z.string(),
  is_own: z.boolean(),
  owner_user_id: z.string(),
  rate: z.number().int().min(1).max(5),
  updated_at: z.string().optional(),
})

export const opinionViewerSchema = z.object({
  can_create: z.boolean(),
  ineligible_reason: z.string().optional(),
  own_opinion_id: z.string().optional(),
})

export const ownerOpinionsResponseSchema = z.object({
  items: z.array(opinionListItemSchema),
  owner_user_id: z.string(),
  summary: opinionSummarySchema,
  viewer: opinionViewerSchema,
})

export const opinionMutationResponseSchema = z.object({
  item: opinionListItemSchema,
  summary: opinionSummarySchema,
  viewer: opinionViewerSchema,
})

export const opinionErrorSchema = z.object({
  code: z.string().optional(),
  fieldErrors: z.record(z.string(), z.string()).optional(),
  message: z.string(),
})
