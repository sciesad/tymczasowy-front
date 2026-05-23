# Provider Search Spec

## Purpose

Provider search lets unauthenticated and signed-in users discover service providers by category, city, owner, text query, sorting, and pagination. It is the main public entry point into the booking flow and should demonstrate realistic MSW-backed service discovery without requiring a real backend.

## Users

- Normal user: searches providers and services before booking a visit.
- Owner: may browse public listings, but owner management stays outside this feature.
- Unauthenticated: can search and inspect public provider/service results before logging in or booking.

## User Stories

### US1: Search Providers And Services

Priority: P1

As a visitor, I want to search by text, so that I can quickly find a matching provider, service, or category.

Independent test: enter a query that matches provider name, service title, service description, or category and verify the result list updates.

Acceptance:

- GIVEN the search page has fixtures, WHEN the user types a text query, THEN matching providers/services are returned.
- GIVEN no item matches the query, WHEN the search completes, THEN a Polish empty state explains that no providers were found.
- GIVEN the query is cleared, WHEN search refreshes, THEN the default paginated result set returns.

### US2: Filter Results

Priority: P1

As a visitor, I want to filter providers by category, city, and owner, so that I can narrow the result list to relevant services.

Independent test: apply each filter independently and in combination, then verify returned results and active filter UI.

Acceptance:

- GIVEN category options exist, WHEN the user selects a category, THEN only providers/services in that category are shown.
- GIVEN city options exist, WHEN the user selects a city, THEN only owners from that city are shown.
- GIVEN owner options exist, WHEN the user selects an owner, THEN only that owner's services are shown.
- GIVEN multiple filters are active, WHEN search runs, THEN all filters are applied together.
- GIVEN filters are active, WHEN the user clears filters, THEN the default result set returns.

### US3: Sort Results

Priority: P2

As a visitor, I want to sort results by opinions/rating and price when available, so that I can compare options more easily.

Independent test: select each supported sorting mode and verify stable result ordering.

Acceptance:

- GIVEN owners have opinions/ratings, WHEN the user sorts by opinions/rating, THEN higher-rated or better-reviewed providers appear first.
- GIVEN service price exists in the model, WHEN the user sorts by price, THEN results are ordered by price.
- GIVEN service price is not part of the MVP model, WHEN the UI renders, THEN price sorting is hidden or disabled with no broken behavior.

### US4: Paginate Results

Priority: P1

As a visitor, I want paginated results, so that the list stays readable and the mock API demonstrates expected backend behavior.

Independent test: navigate between pages and verify result count, page metadata, and disabled boundary controls.

Acceptance:

- GIVEN there are more results than one page, WHEN the user moves to the next page, THEN the next result set is shown.
- GIVEN the user is on the first page, WHEN pagination renders, THEN previous-page controls are disabled or hidden.
- GIVEN the user changes filters or search query, WHEN the result set refreshes, THEN pagination resets to the first page.

## Requirements

- FR-001: The system must support text search over provider owner fields and service fields.
- FR-002: The system must support filters for category, city, owner, and pagination.
- FR-003: The system must support sorting by opinions/rating.
- FR-004: The system must support price sorting because service `price` is part of the school MVP display model.
- FR-005: The system must expose search through an MSW-backed endpoint or API helper, not hard-coded component filtering only.
- FR-006: The system must keep search usable without authentication.
- FR-007: The system must show loading, empty, error, populated, and filter-active states.
- FR-008: The system must use Polish labels and helper text.
- FR-009: The result card/row must show enough context to decide whether to inspect a provider: name, city, service category, sample services, rating/opinion summary when present, and next action.
- FR-010: Search state must be reflected in URL search params from the first implementation.
- FR-011: The default page size is 10 results per page.

## Edge Cases

- No results for query.
- No results after applying multiple filters.
- Unknown category, city, owner, or sort query param.
- Page number is below 1 or beyond total pages.
- Owner has no opinions yet.
- Owner has services in multiple categories.
- Service price sorting requested when service price is unavailable.
- Fixtures include owner users without services.
- Slow mock response or simulated network error.

## Out Of Scope

- Booking a calendar slot.
- Owner service CRUD.
- Full provider profile editing.
- Real geolocation or distance sorting.
- Production search indexing.
- Autocomplete unless explicitly added later.

## Open Questions

- [x] What exact service category enum values should the MVP use? Resolved: `Fryzjer`, `Barber`, `Kosmetyka`, `Paznokcie`, `Masaż`, `Brwi i rzęsy`.
- [x] Is service price part of the MVP model? Resolved: yes, as simple PLN display data without payment functionality.
- [x] Should search state be reflected in URL search params from the first implementation? Resolved: yes.
- [x] What page size should the mock endpoint use by default? Resolved: 10.
