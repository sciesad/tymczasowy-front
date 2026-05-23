# Booking Design

## Summary

Booking owns the user action of creating a reservation from a selected service and available calendar slot. It consumes owner/service data but does not own service management, owner profile editing, or later reservation management.

## Ownership

- Route/page: booking route binds service id, month selection, availability loading, selected slot, and confirmation.
- Feature slice: `src/features/booking` owns availability UI, slot selection, reservation create action, and booking validation.
- Entities: `service`, `reservation`, and `user` types should be extracted when shared across booking, reservation management, and service management.
- Mock API/MSW: calendar and reservation-create handlers own availability and reservation writes.
- Shared UI: calendar slot, button, badge, and form field components move to shared only after reuse exists.

## Data Model

Booking reads:

- service: `id`, `user_id`, `time_span`, `title`, `description`, `category`
- owner: company/profile fields and working days/hours
- current user: normal user session

Booking writes reservation:

- `id`
- `service_id`
- `date`
- `user_id`
- `status`

Availability entry:

- `service_id`
- `owner_id`
- `date`
- `start_time`
- `end_time`
- optional display label

## Mock Endpoint Contract

Suggested endpoints:

- `GET /calendar/:month_number?service_id=:service_id&owner_id=:owner_id`
- `POST /reservations`

Calendar response should include only available entries. Busy slots are omitted. Reservation create should verify that requested slot exists in current availability before writing.

## Flow

1. User opens booking from provider profile or service result.
2. Page loads service/owner context and current month availability.
3. User changes month if needed.
4. User selects an available date/time slot.
5. User confirms reservation.
6. MSW validates session, service, and availability.
7. Reservation is created and confirmation is shown.

## Role Behavior

- Normal user: can create reservation.
- Owner: cannot create a booking through this flow in MVP.
- Unauthenticated: can view public service context but must authenticate before confirming.

## UI States

- Loading: service context and calendar availability skeletons.
- Empty: month has no available slots.
- Error: invalid service, invalid month, load failure, or slot conflict.
- Disabled: confirm disabled until a slot is selected and user is eligible.
- Success: confirmation summary with next action to reservations.

## Calendar Notes

Keep the first calendar practical. A compact list grouped by day is acceptable if it is easier to scan and implement than a full month grid. Use a full calendar grid only if it stays readable on mobile.

## Verification

- Typecheck: run `npm run build`.
- Tests: availability filtering and reservation creation validation when test setup exists.
- Manual browser checks: available month, empty month, unauthenticated confirm, normal-user success, slot conflict.
- MSW/mock API checks: invalid month, invalid service, owner current user, busy slot omitted.

