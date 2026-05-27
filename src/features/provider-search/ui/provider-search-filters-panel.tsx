import { FilterX } from 'lucide-react'
import type { FormEvent } from 'react'

import { Button } from '#/components/ui/button'
import { FilterChip } from '#/components/filter'
import { SearchField, SelectField } from '#/components/field'
import { Panel } from '#/components/layout'

import {
  defaultProviderSearchQuery,
  providerSortOptions,
  shortcutCategories,
} from '../model/provider-search.constants'
import type {
  ProviderSearchQuery,
  ProviderSearchResponse,
} from '../model/provider-search.types'

type ProviderSearchFiltersPanelProps = {
  activeFilterCount: number
  data: ProviderSearchResponse | null
  draftSearch: string
  filtersHint?: string
  filtersReady: boolean
  onDraftSearchChange: (value: string) => void
  onResetFilters: () => void
  onSearchChange: (
    partial: Partial<ProviderSearchQuery>,
    resetPage?: boolean,
  ) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  search: ProviderSearchQuery
}

export function ProviderSearchFiltersPanel({
  activeFilterCount,
  data,
  draftSearch,
  filtersHint,
  filtersReady,
  onDraftSearchChange,
  onResetFilters,
  onSearchChange,
  onSubmit,
  search,
}: ProviderSearchFiltersPanelProps) {
  return (
    <Panel>
      <h1 className="text-2xl font-extrabold tracking-normal text-balance">
        Znajdź usługę
      </h1>

      <div className="mt-4">
        <SearchField
          id="provider-search-input"
          label="Szukaj usług i salonów"
          placeholder="Usługa, salon, kategoria"
          value={draftSearch}
          onChange={onDraftSearchChange}
          onSubmit={onSubmit}
        />
      </div>

      <div className="mt-5 grid gap-3">
        <h2 className="text-sm font-bold">Kategorie</h2>
        <div className="flex flex-wrap gap-2">
          {shortcutCategories.map((category) => (
            <FilterChip
              active={search.category === category}
              key={category}
              label={category}
              onClick={() =>
                onSearchChange(
                  { category: search.category === category ? '' : category },
                  true,
                )
              }
            />
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        <SelectField
          disabled={!filtersReady}
          hint={filtersHint}
          id="provider-city"
          label="Miasto"
          onChange={(event) =>
            onSearchChange({ city: event.target.value }, true)
          }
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
          disabled={!filtersReady}
          hint={filtersHint}
          id="provider-owner"
          label="Salon"
          onChange={(event) =>
            onSearchChange({ owner_id: event.target.value }, true)
          }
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
          onChange={(event) =>
            onSearchChange(
              { sort: event.target.value as ProviderSearchQuery['sort'] },
              true,
            )
          }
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
        <Button
          disabled={
            activeFilterCount === 0 &&
            search.sort === defaultProviderSearchQuery.sort
          }
          variant="secondary"
          onClick={onResetFilters}
        >
          <FilterX aria-hidden="true" className="size-4" />
          {activeFilterCount
            ? `Wyczyść filtry (${activeFilterCount})`
            : 'Wyczyść filtry'}
        </Button>
      </div>
    </Panel>
  )
}
