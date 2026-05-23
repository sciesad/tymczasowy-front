# Provider Search Design

## Summary

Provider search is a public feature slice that reads MSW-backed fixtures for owners, services, and opinions. It owns search/filter form state, result-list behavior, pagination, and result presentation rules. It should be the first public path toward provider profile and booking, but it should not own booking itself.

## Ownership

- Route/page: the search route binds URL/search state, result loading, empty/error states, and page layout.
- Feature slice: `src/features/provider-search` owns search controls, result list behavior, search schemas, and API helper calls.
- Entities: `user`, `service`, and `opinion` should become entity slices when shared by provider profile, booking, service management, and opinions.
- Mock API/MSW: search handler owns filtering, sorting, pagination, and response metadata.
- Shared UI: only extract generic controls such as button, input, select, chip, pagination, and field message after reuse is real.

## Data Model

Provider search composes three core model areas:

### Owner User

- `id`
- `type: owner`
- `first_name`
- `last_name`
- `company_name`
- `description`
- `photo_url`
- `email`
- `city`
- `address`
- `working_hours_range`
- `working_days`

### Service

- `id`
- `user_id` owner id
- `time_span` as multiples of 30 minutes
- `description`
- `title`
- `category`
- `price` as simple PLN display data for the school MVP

### Opinion Summary

- owner id
- average rating
- opinion count

The search response should return denormalized result items so the UI does not manually join every fixture in components.

## Mock Endpoint Contract

Suggested endpoint:

- `GET /providers`

Suggested query params:

- `search`
- `category`
- `city`
- `owner_id`
- `sort`
- `page`
- `page_size`

Suggested response:

```ts
type ProviderSearchResponse = {
  items: ProviderSearchResult[]
  page: number
  page_size: number
  total_items: number
  total_pages: number
  filters: {
    categories: string[]
    cities: string[]
    owners: Array<{ id: string; label: string }>
  }
}

type ProviderSearchResult = {
  owner: PublicOwner
  services: PublicServiceSummary[]
  opinion_summary: {
    average_rate: number | null
    count: number
  }
}
```

Unknown or invalid query params should not crash the handler. Prefer safe defaults and an empty result only when filters are valid but no data matches.

## Flow

1. Visitor opens the provider search route.
2. Page reads current search params or default search state.
3. Feature calls the provider search API helper.
4. MSW handler filters owners/services/opinions and returns paginated results.
5. UI renders filter controls, active filters, result count, result list, and pagination.
6. Selecting a result later routes to provider profile or booking entry points.

## Role Behavior

- Normal user: can use search and continue toward booking.
- Owner: can use public search, but owner-specific editing controls do not appear here.
- Unauthenticated: can use search and inspect public results; booking may later require login depending on booking feature rules.

## UI States

- Loading: skeleton rows or compact pending state where results appear.
- Empty: no-results message with clear filter reset action.
- Error: Polish message and retry action.
- Disabled: pagination boundary buttons and unavailable sort options are disabled.
- Success: result count, active filters, cards/rows, and pagination are visible.

## Search State

URL search params are required from the first implementation because search/filter/pagination state benefits from browser back/forward and shareable URLs.

## Result Presentation

Each result should prioritize scanning:

- provider/company name
- city and address summary
- rating and opinion count
- service categories or highlighted services
- example service duration
- primary action to inspect or book
- placeholder avatar or initials block for owner media until real provider photos are explicitly added

Do not overbuild result cards with decorative metrics. Keep the page practical and booking-first.

## Verification

- Typecheck: run `npm run build` or a dedicated typecheck once available.
- Tests: cover search schema and handler filtering/sorting/pagination when test setup exists.
- Manual browser checks: query match, no results, category filter, city filter, owner filter, sort, pagination reset.
- MSW/mock API checks: invalid params, empty fixtures, owner with no opinions, owner with no services.
