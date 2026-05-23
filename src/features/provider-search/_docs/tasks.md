# Provider Search Tasks

## Foundation

- [x] T001 Define provider search query schema in `src/features/provider-search/model/provider-search.schemas.ts`.
- [x] T002 Define provider search result types or derive them from schemas.
- [x] T003 Decide service category enum values and document them in the owning model.
- [x] T004 Decide whether `service.price` is part of MVP before enabling price sorting.
- [x] T005 Decide whether search state is URL-backed from the first implementation.
- [x] T006 Create realistic owner, service, and opinion fixtures in the chosen mock data location.

## US1: Search Providers And Services

- [x] T010 Add public provider search route/page.
- [x] T011 Add search input with Polish label and accessible submit/update behavior.
- [x] T012 Implement provider search API helper.
- [x] T013 Implement MSW search matching across provider and service fields.
- [x] T014 Render result list with provider/company name, city, rating summary, and service highlights.
- [x] T015 Verify query match and no-results empty state.

## US2: Filter Results

- [x] T020 Add category filter control.
- [x] T021 Add city filter control.
- [x] T022 Add owner filter control.
- [x] T023 Show active filters and reset action.
- [x] T024 Implement combined filter logic in MSW handler.
- [x] T025 Verify combined filters and filter reset.

## US3: Sort Results

- [x] T030 Add rating/opinion sort option.
- [x] T031 Implement rating/opinion sort in MSW handler.
- [x] T032 Add price sort only if `service.price` is confirmed for MVP.
- [x] T033 Hide or disable price sorting if `service.price` is not part of MVP.
- [x] T034 Verify stable sort output for owners with and without opinions.

## US4: Paginate Results

- [x] T040 Add pagination metadata to search response.
- [x] T041 Add pagination UI with accessible previous/next controls.
- [x] T042 Reset page to 1 when query or filters change.
- [x] T043 Clamp invalid page numbers in the mock handler.
- [x] T044 Verify first, middle, last, and out-of-range page states.

## Integration

- [x] T100 Link result items to the future provider profile route placeholder or planned route path.
- [x] T101 Keep booking actions as navigation intent only; do not implement booking in this feature.
- [x] T102 Ensure unauthenticated users can use search.
- [x] T103 Ensure owner users do not see management controls in public search results.

## Polish

- [x] T900 Check mobile layout for search input, filters, result list, and pagination.
- [x] T901 Check keyboard navigation through search, filters, sort, result links, and pagination.
- [x] T902 Check visible focus states.
- [x] T903 Check loading, empty, error, disabled, and success states.
- [x] T904 Run `npm run lint`.
- [x] T905 Run `npm run build`.
- [x] T906 Run `graphify update .` after implementation changes.
