import { createFileRoute, useNavigate } from '@tanstack/react-router'

import {
  ProviderSearchPage,
  defaultProviderSearchQuery,
  providerSearchQuerySchema,
} from '#/features/provider-search'
import type { ProviderSearchQuery } from '#/features/provider-search'

export const Route = createFileRoute('/')({
  validateSearch: (search) => providerSearchQuerySchema.parse(search),
  component: Home,
})

function Home() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  function cleanSearchParams(nextSearch: ProviderSearchQuery) {
    const cleanSearch: Partial<ProviderSearchQuery> = {}

    if (nextSearch.category) {
      cleanSearch.category = nextSearch.category
    }

    if (nextSearch.city) {
      cleanSearch.city = nextSearch.city
    }

    if (nextSearch.owner_id) {
      cleanSearch.owner_id = nextSearch.owner_id
    }

    if (nextSearch.search) {
      cleanSearch.search = nextSearch.search
    }

    if (nextSearch.sort !== defaultProviderSearchQuery.sort) {
      cleanSearch.sort = nextSearch.sort
    }

    if (nextSearch.page > 1) {
      cleanSearch.page = nextSearch.page
    }

    return cleanSearch
  }

  function handleSearchChange(partial: Partial<ProviderSearchQuery>, resetPage = true) {
    const nextSearch: ProviderSearchQuery = {
      ...defaultProviderSearchQuery,
      ...search,
      ...partial,
      page: resetPage ? 1 : (partial.page ?? search.page),
      page_size: 10,
    }

    void navigate({
      to: '/',
      search: cleanSearchParams(nextSearch),
    })
  }

  return <ProviderSearchPage search={search} onSearchChange={handleSearchChange} />
}
