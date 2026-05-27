import { useQuery } from '@tanstack/react-query'
import { FilterX, UserRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { useAuth } from '#/features/auth'
import { Button } from '#/components/ui/button'
import {
  EmptyState,
  ErrorState,
  ListSummary,
  SkeletonResultCard,
} from '#/components/feedback'
import { PageShell } from '#/components/layout'
import { Pagination } from '#/components/navigation'

import { searchProviders } from '../api/provider-search.api'
import { defaultProviderSearchQuery } from '../model/provider-search.constants'
import type { ProviderSearchQuery } from '../model/provider-search.types'
import { ProviderResultCard } from './provider-result-card'
import { ProviderSearchFiltersPanel } from './provider-search-filters-panel'
import { ProviderSearchHeader } from './provider-search-header'

type ProviderSearchPageProps = {
  onSearchChange: (
    partial: Partial<ProviderSearchQuery>,
    resetPage?: boolean,
  ) => void
  search: ProviderSearchQuery
}

type LoadStatus = 'loading' | 'ready' | 'error'

export function ProviderSearchPage({
  onSearchChange,
  search,
}: ProviderSearchPageProps) {
  const [draftSearch, setDraftSearch] = useState(search.search)
  const { status: authStatus, user } = useAuth()
  const providerQuery = useQuery({
    queryFn: () => searchProviders(search),
    queryKey: ['provider-search', search],
    placeholderData: (previousData) => previousData,
  })
  const filtersReady = Boolean(providerQuery.data)
  const filtersLoading = providerQuery.isLoading && !filtersReady
  const viewerIsOwner =
    authStatus === 'authenticated' && user?.type === 'owner'
  const data = providerQuery.data ?? null
  const status: LoadStatus = providerQuery.isLoading
    ? 'loading'
    : providerQuery.isError
      ? 'error'
      : 'ready'

  useEffect(() => {
    setDraftSearch(search.search)
  }, [search.search])

  const activeFilterCount = useMemo(
    () =>
      [search.category, search.city, search.owner_id, search.search].filter(
        Boolean,
      ).length,
    [search.category, search.city, search.owner_id, search.search],
  )

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchChange({ search: draftSearch.trim() }, true)
  }

  function resetFilters() {
    setDraftSearch('')
    onSearchChange(
      {
        category: '',
        city: '',
        owner_id: '',
        page: 1,
        search: '',
        sort: 'relevance',
      },
      false,
    )
  }

  const resultSummary =
    status === 'loading'
      ? 'Szukamy salonów...'
      : data
        ? `${data.total_items} wyników · strona ${data.page} z ${data.total_pages}`
        : null

  return (
    <PageShell header={<ProviderSearchHeader />}>
      <section className="grid gap-5 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <aside className="grid gap-4 lg:sticky lg:top-5">
          <ProviderSearchFiltersPanel
            activeFilterCount={activeFilterCount}
            data={data}
            draftSearch={draftSearch}
            filtersHint={
              filtersLoading
                ? 'Ładowanie list filtrów...'
                : !filtersReady
                  ? 'Filtry pojawią się po wczytaniu wyników.'
                  : undefined
            }
            filtersReady={filtersReady}
            onDraftSearchChange={setDraftSearch}
            onResetFilters={resetFilters}
            onSearchChange={onSearchChange}
            onSubmit={handleSubmit}
            search={search}
          />
        </aside>

        <section className="grid gap-4" id="results">
          <ListSummary
            showResetPage={search.page > 1}
            summary={resultSummary}
            onResetPage={() => onSearchChange({ page: 1 }, false)}
          />

          {status === 'loading' ? (
            <ResultSkeleton />
          ) : status === 'error' ? (
            <ErrorState
              message="Nie udało się pobrać wyników. Sprawdź połączenie i spróbuj ponownie."
              title="Nie można pobrać wyników"
              onRetry={() => void providerQuery.refetch()}
            />
          ) : data && data.items.length === 0 ? (
            <EmptyState
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  <FilterX aria-hidden="true" className="size-4" />
                  Wyczyść filtry
                </Button>
              }
              description="Zmień frazę lub wyczyść filtry."
              icon={<UserRound aria-hidden="true" className="size-6" />}
              title="Nie znaleziono salonów"
            />
          ) : data ? (
            <>
              <div className="grid gap-3">
                {data.items.map((result) => (
                  <ProviderResultCard
                    key={result.owner.id}
                    result={result}
                    viewerIsOwner={viewerIsOwner}
                  />
                ))}
              </div>
              <Pagination
                ariaLabel="Strony wyników"
                page={data.page}
                totalPages={data.total_pages}
                onNext={() => onSearchChange({ page: data.page + 1 }, false)}
                onPrevious={() =>
                  onSearchChange({ page: data.page - 1 }, false)
                }
              />
            </>
          ) : null}
        </section>
      </section>
    </PageShell>
  )
}

function ResultSkeleton() {
  return (
    <div className="grid gap-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <SkeletonResultCard key={index} />
      ))}
    </div>
  )
}
