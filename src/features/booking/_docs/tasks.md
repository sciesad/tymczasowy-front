# Booking Tasks

## Foundation

- [ ] T001 Define booking schemas for calendar query, availability entry, and reservation create payload.
- [ ] T002 Add reservation fixture model if not already present.
- [ ] T003 Add availability helper that derives free slots from owner working days/hours, service duration, and existing reservations.
- [ ] T004 Decide default new reservation status: `to-accept` or `accepted`.
- [ ] T005 Decide unauthenticated booking behavior.

## US1: View Service Availability

- [ ] T010 Add booking route/page for selected service.
- [ ] T011 Implement `GET /calendar/:month_number` MSW handler.
- [ ] T012 Render service/provider summary.
- [ ] T013 Render available slots grouped by day or calendar grid.
- [ ] T014 Add month navigation.
- [ ] T015 Add no-availability, invalid month, loading, and error states.

## US2: Create Reservation

- [ ] T020 Add slot selection state.
- [ ] T021 Add confirmation action with Polish summary.
- [ ] T022 Implement `POST /reservations` MSW handler.
- [ ] T023 Validate current user is normal user.
- [ ] T024 Validate selected slot is still available.
- [ ] T025 Show success confirmation and next action to reservations.

## Polish

- [ ] T900 Check mobile slot selection ergonomics.
- [ ] T901 Check keyboard navigation through month controls and slots.
- [ ] T902 Check visible focus and selected states.
- [ ] T903 Check date/time/duration labels.
- [ ] T904 Run `npm run lint`.
- [ ] T905 Run `npm run build`.
- [ ] T906 Run `graphify update .` after implementation changes.

