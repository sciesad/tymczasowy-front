import { z } from 'zod'

import { serviceCategorySchema } from '#/entities/service'

export const providerSearchCategorySchema = serviceCategorySchema

export const providerSearchSortSchema = z.enum(['relevance', 'rating_desc', 'price_asc', 'price_desc'])

export const providerSearchQuerySchema = z.object({
  category: z.string().catch(''),
  city: z.string().catch(''),
  owner_id: z.string().catch(''),
  page: z.coerce.number().int().min(1).catch(1),
  page_size: z.coerce.number().int().min(1).max(50).catch(10),
  search: z.string().catch(''),
  sort: providerSearchSortSchema.catch('relevance'),
})

export const opinionSummarySchema = z.object({
  average_rate: z.number().nullable(),
  count: z.number().int().min(0),
})

export const publicServiceSummarySchema = z.object({
  category: providerSearchCategorySchema,
  description: z.string(),
  id: z.string(),
  price: z.number(),
  time_span: z.number(),
  title: z.string(),
})

export const publicOwnerSchema = z.object({
  address: z.string(),
  city: z.string(),
  company_name: z.string(),
  description: z.string().optional(),
  first_name: z.string(),
  id: z.string(),
  last_name: z.string(),
  photo_url: z.string().optional(),
})

export const providerSearchResultSchema = z.object({
  opinion_summary: opinionSummarySchema,
  owner: publicOwnerSchema,
  services: z.array(publicServiceSummarySchema),
})

export const providerSearchResponseSchema = z.object({
  filters: z.object({
    categories: z.array(z.string()),
    cities: z.array(z.string()),
    owners: z.array(z.object({ id: z.string(), label: z.string() })),
  }),
  items: z.array(providerSearchResultSchema),
  page: z.number(),
  page_size: z.number(),
  total_items: z.number(),
  total_pages: z.number(),
})
