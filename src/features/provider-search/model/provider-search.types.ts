import type { z } from 'zod'

import type {
  opinionSummarySchema,
  providerSearchQuerySchema,
  providerSearchResponseSchema,
  providerSearchResultSchema,
  providerSearchSortSchema,
} from './provider-search.schemas'

export type OpinionSummary = z.infer<typeof opinionSummarySchema>
export type ProviderSearchQuery = z.infer<typeof providerSearchQuerySchema>
export type ProviderSearchResponse = z.infer<typeof providerSearchResponseSchema>
export type ProviderSearchResult = z.infer<typeof providerSearchResultSchema>
export type ProviderSearchSort = z.infer<typeof providerSearchSortSchema>
