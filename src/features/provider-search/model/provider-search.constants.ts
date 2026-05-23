import { serviceCategoryOptions } from '#/entities/service'

import type { ProviderSearchSort } from './provider-search.types'

export const defaultProviderSearchQuery = {
  category: '',
  city: '',
  owner_id: '',
  page: 1,
  page_size: 10,
  search: '',
  sort: 'relevance' as ProviderSearchSort,
}

export const providerSortOptions: Array<{ label: string; value: ProviderSearchSort }> = [
  { label: 'Najtrafniejsze', value: 'relevance' },
  { label: 'Najlepiej oceniane', value: 'rating_desc' },
  { label: 'Cena rosnąco', value: 'price_asc' },
  { label: 'Cena malejąco', value: 'price_desc' },
]

export const shortcutCategories = serviceCategoryOptions.map((option) => option.value)
