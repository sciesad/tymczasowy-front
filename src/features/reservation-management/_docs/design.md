# Reservation Management Design

## Summary

Reservation management owns role-aware reservation lists and lifecycle actions after a booking exists. It consumes reservation, service, owner, and user data and writes reservation changes through MSW.

## Ownership

- Route/page: normal reservation page and owner reservation page bind role state, list filters, and layout.
- Feature slice: `src/features/reservation-management` owns reservation list UI, action controls, lifecycle validation, and API helpers.
- Entities: `reservation` should hold status enum, reservation type, and status display helpers once reused by booking and opinions.
- Mock API/MSW: reservation handlers own list filtering, update, cancel, and status changes.
- Shared UI: status badge, empty state, confirmation, and table/list primitives extract only after reuse exists.

## Data Model

Reservation:

- `id`
- `service_id`
- `date`
- `user_id` normal user id
- `status`: `accepted`, `to-accept`, or `done`

Reservation list item should be denormalized:

- reservation fields
- service title/category/duration
- owner/company summary
- customer summary for owner view

## Mock Endpoint Contract

Suggested endpoints:

- `GET /reservations`
- `PATCH /reservations/:reservation_id`
- `DELETE /reservations/:reservation_id` or `PATCH` cancellation behavior

Query behavior:

- normal user session returns own reservations
- owner session returns reservations for services owned by that owner

Update behavior:

- normal user can modify/cancel upcoming own reservations
- owner can accept or mark done for own service reservations

## Flow

1. Signed-in user opens reservation management.
2. Feature loads reservations based on current role.
3. UI renders list grouped or sorted by date/status.
4. User chooses an allowed action.
5. Confirmation or edit flow validates the action.
6. MSW updates mocked reservation state.
7. UI refreshes list and shows feedback.

## Role Behavior

- Normal user: own reservations only, cancel/modify upcoming only.
- Owner: reservations for own services only, accept/mark done where allowed.
- Unauthenticated: redirected or shown auth-required state.

## UI States

- Loading: reservation list skeleton.
- Empty: role-specific empty copy.
- Error: load or update failure with retry.
- Disabled: unavailable lifecycle actions hidden or disabled with clear reason.
- Success: compact feedback after status/date change.

## Verification

- Typecheck: run `npm run build`.
- Tests: status transition helper, list filtering, and MSW update behavior when test setup exists.
- Manual browser checks: normal list, owner list, empty state, cancel, modify, accept, mark done.
- MSW/mock API checks: cross-user and cross-owner attempts, done reservation actions, unavailable modification slot.

