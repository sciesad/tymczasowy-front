import { Link, useNavigate } from '@tanstack/react-router'
import {
  CalendarDays,
  FilterX,
  LogOut,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  Store,
  UserRound,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { useAuth } from '#/features/auth'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { EmptyState, ErrorState, SkeletonResultCard } from '#/components/feedback'
import { FilterChip } from '#/components/filter'
import { SelectField } from '#/components/field'
import { AppHeader, PageShell, Panel } from '#/components/layout'
import { NavLink, Pagination } from '#/components/navigation'

import { searchProviders } from '../api/provider-search.api'
import {
  defaultProviderSearchQuery,
  providerSortOptions,
  shortcutCategories,
} from '../model/provider-search.constants'
import type { ProviderSearchQuery, ProviderSearchResponse, ProviderSearchResult } from '../model/provider-search.types'
import { formatDuration, formatOpinionSummary, formatPrice, initials } from '../lib/provider-search-format'

type ProviderSearchPageProps = {
  onSearchChange: (partial: Partial<ProviderSearchQuery>, resetPage?: boolean) => void
  search: ProviderSearchQuery
}

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'

export function ProviderSearchPage({ onSearchChange, search }: ProviderSearchPageProps) {
  const [data, setData] = useState<ProviderSearchResponse | null>(null)
  const [draftSearch, setDraftSearch] = useState(search.search)
  const [errorMessage, setErrorMessage] = useState('')
  const [status, setStatus] = useState<LoadStatus>('idle')

  useEffect(() => {
    setDraftSearch(search.search)
  }, [search.search])

  useEffect(() => {
    let ignore = false

    setStatus('loading')
    setErrorMessage('')

    searchProviders(search)
      .then((result) => {
        if (ignore) {
          return
        }

        setData(result)
        setStatus('ready')
      })
      .catch(() => {
        if (ignore) {
          return
        }

        setErrorMessage('Nie udało się pobrać wyników. Sprawdź połączenie i spróbuj ponownie.')
        setStatus('error')
      })

    return () => {
      ignore = true
    }
  }, [search])

  const activeFilterCount = useMemo(
    () => [search.category, search.city, search.owner_id, search.search].filter(Boolean).length,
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

  return (
    <PageShell header={<ProviderSearchHeader />}>
        <section className="grid gap-5 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
          <aside className="grid gap-4 lg:sticky lg:top-5">
            <SearchPanel
              activeFilterCount={activeFilterCount}
              data={data}
              draftSearch={draftSearch}
              onDraftSearchChange={setDraftSearch}
              onResetFilters={resetFilters}
              onSearchChange={onSearchChange}
              onSubmit={handleSubmit}
              search={search}
            />
          </aside>

          <section className="grid gap-4" id="results">
            <ResultToolbar data={data} onSearchChange={onSearchChange} search={search} status={status} />

            {status === 'loading' ? (
              <ResultSkeleton />
            ) : status === 'error' ? (
              <ErrorState
                message={errorMessage}
                title="Nie można pobrać wyników"
                onRetry={() => onSearchChange({}, false)}
              />
            ) : data && data.items.length === 0 ? (
              <EmptyState
                action={
                  <Button variant="secondary" onClick={resetFilters}>
                    <FilterX aria-hidden="true" className="size-4" />
                    Wyczyść filtry
                  </Button>
                }
                description="Zmień frazę, miasto albo kategorię. W projekcie szkolnym dane są małe, więc czasem wystarczy wyczyścić filtry."
                icon={<UserRound aria-hidden="true" className="size-6" />}
                title="Nie znaleziono salonów"
              />
            ) : data ? (
              <>
                <div className="grid gap-3">
                  {data.items.map((result) => (
                    <ProviderResultCard key={result.owner.id} result={result} />
                  ))}
                </div>
                <Pagination
                  ariaLabel="Strony wyników"
                  page={data.page}
                  totalPages={data.total_pages}
                  onNext={() => onSearchChange({ page: data.page + 1 }, false)}
                  onPrevious={() => onSearchChange({ page: data.page - 1 }, false)}
                />
              </>
            ) : null}
          </section>
        </section>
    </PageShell>
  )
}

function ProviderSearchHeader() {
  const { logout, status, user } = useAuth()
  const navigate = useNavigate()
  const signedIn = status === 'authenticated' && user

  async function handleLogout() {
    await logout()
    await navigate({ to: '/' })
  }

  return (
    <AppHeader
      navigation={
        signedIn ? (
          <>
            {user.type === 'owner' ? (
              <>
                <NavLink hiddenBelowSm to="/owner/reservations">
                  Rezerwacje
                </NavLink>
                <NavLink hiddenBelowSm to="/owner/profile">
                  Profil firmy
                </NavLink>
                <NavLink hiddenBelowSm to="/owner/services">
                  Moje usługi
                </NavLink>
              </>
            ) : (
              <NavLink hiddenBelowSm to="/reservations">
                Moje rezerwacje
              </NavLink>
            )}
            <Badge tone="primary">{user.type === 'owner' ? 'Właściciel' : 'Klient'}</Badge>
            <Button size="sm" variant="ghost" onClick={handleLogout}>
              <LogOut aria-hidden="true" className="size-4" />
              Wyloguj
            </Button>
          </>
        ) : (
          <>
            <NavLink to="/login" variant="inline">
              Zaloguj
            </NavLink>
            <NavLink hiddenBelowSm to="/register" variant="primary">
              Utwórz konto
            </NavLink>
          </>
        )
      }
      title="Szukaj usług"
    />
  )
}

function SearchPanel({
  activeFilterCount,
  data,
  draftSearch,
  onDraftSearchChange,
  onResetFilters,
  onSearchChange,
  onSubmit,
  search,
}: {
  activeFilterCount: number
  data: ProviderSearchResponse | null
  draftSearch: string
  onDraftSearchChange: (value: string) => void
  onResetFilters: () => void
  onSearchChange: (partial: Partial<ProviderSearchQuery>, resetPage?: boolean) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  search: ProviderSearchQuery
}) {
  return (
    <Panel>
      <Badge tone="primary">Odkrywanie</Badge>
      <h1 className="mt-3 text-3xl font-extrabold tracking-normal text-balance">Znajdź usługę blisko siebie</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Wybierz kategorię, miasto albo salon. Wyniki działają bez logowania.
      </p>

      <form className="mt-5 grid gap-3" onSubmit={onSubmit}>
        <label className="text-sm font-semibold text-foreground" htmlFor="provider-search-input">
          Szukaj
        </label>
        <div className="flex h-12 items-center gap-2 rounded-md border border-input bg-card px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
          <Search aria-hidden="true" className="size-5 text-primary" />
          <input
            className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            id="provider-search-input"
            onChange={(event) => onDraftSearchChange(event.target.value)}
            placeholder="Usługa, salon, kategoria"
            value={draftSearch}
          />
        </div>
        <Button size="lg" type="submit">
          <Search aria-hidden="true" className="size-4" />
          Szukaj
        </Button>
      </form>

      <div className="mt-5 grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Kategorie</h2>
          {activeFilterCount ? <Badge tone="neutral">{activeFilterCount} aktywne</Badge> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {shortcutCategories.map((category) => (
            <FilterChip
              active={search.category === category}
              key={category}
              label={category}
              onClick={() => onSearchChange({ category: search.category === category ? '' : category }, true)}
            />
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        <SelectField
          id="provider-city"
          label="Miasto"
          onChange={(event) => onSearchChange({ city: event.target.value }, true)}
          value={search.city}
        >
          <option value="">Wszystkie miasta</option>
          {(data?.filters.cities ?? []).map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="provider-owner"
          label="Salon"
          onChange={(event) => onSearchChange({ owner_id: event.target.value }, true)}
          value={search.owner_id}
        >
          <option value="">Wszystkie salony</option>
          {(data?.filters.owners ?? []).map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.label}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="provider-sort"
          label="Sortowanie"
          onChange={(event) => onSearchChange({ sort: event.target.value as ProviderSearchQuery['sort'] }, true)}
          value={search.sort}
        >
          {providerSortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="mt-5 grid">
        <Button disabled={activeFilterCount === 0 && search.sort === defaultProviderSearchQuery.sort} variant="secondary" onClick={onResetFilters}>
          <FilterX aria-hidden="true" className="size-4" />
          Wyczyść filtry
        </Button>
      </div>
    </Panel>
  )
}

function ResultToolbar({
  data,
  onSearchChange,
  search,
  status,
}: {
  data: ProviderSearchResponse | null
  onSearchChange: (partial: Partial<ProviderSearchQuery>, resetPage?: boolean) => void
  search: ProviderSearchQuery
  status: LoadStatus
}) {
  return (
    <Panel padding="sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            Wyniki wyszukiwania
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {status === 'loading'
              ? 'Szukamy pasujących salonów...'
              : data
                ? `${data.total_items} wyników, strona ${data.page} z ${data.total_pages}`
                : 'Wybierz filtry, aby zawęzić wyniki.'}
          </p>
        </div>
        {search.page > 1 ? (
          <Button size="sm" variant="secondary" onClick={() => onSearchChange({ page: 1 }, false)}>
            Wróć na początek
          </Button>
        ) : null}
      </div>
    </Panel>
  )
}

function ProviderResultCard({ result }: { result: ProviderSearchResult }) {
  const primaryService = result.services[0]

  return (
    <Panel element="article" padding="sm">
      <div className="flex items-start gap-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-md bg-secondary text-sm font-extrabold text-primary">
          {initials(result.owner.first_name, result.owner.last_name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{primaryService.category}</Badge>
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground">
              <Star aria-hidden="true" className="size-3.5 fill-[oklch(0.72_0.14_72)] text-[oklch(0.72_0.14_72)]" />
              {formatOpinionSummary(result.opinion_summary)}
            </span>
          </div>
          <h2 className="mt-2 text-xl font-extrabold tracking-normal text-balance">{result.owner.company_name}</h2>
          <p className="mt-1 flex items-start gap-1.5 text-sm leading-6 text-muted-foreground">
            <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
            <span>
              {result.owner.city}, {result.owner.address}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2">
        {result.services.slice(0, 3).map((service) => (
          <div className="rounded-md bg-secondary p-3" key={service.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold">{service.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{service.description}</p>
              </div>
              <div className="shrink-0 text-right text-sm font-extrabold text-secondary-foreground">
                {formatPrice(service.price)}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-muted-foreground">
              <span>{formatDuration(service.time_span)}</span>
              <span>{service.category}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          params={{ serviceId: primaryService.id }}
          to="/book/$serviceId"
        >
          <CalendarDays aria-hidden="true" className="size-4" />
          Zarezerwuj
        </Link>
        <Link
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-secondary px-4 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          params={{ ownerId: result.owner.id }}
          to="/owners/$ownerId"
        >
          <Store aria-hidden="true" className="size-4" />
          Profil salonu
        </Link>
      </div>
    </Panel>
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
