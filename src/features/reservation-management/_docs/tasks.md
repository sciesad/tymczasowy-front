# Reservation Management Tasks

## Foundation

- [ ] T001 Define reservation status enum and display labels.
- [ ] T002 Define reservation list item type and action schemas.
- [ ] T003 Add reservation fixtures across statuses, users, owners, and services.
- [ ] T004 Decide cancellation representation.
- [ ] T005 Decide owner acceptance MVP behavior.

## US1: Normal User Views Own Reservations

- [ ] T010 Add normal user reservations route/page.
- [ ] T011 Implement `GET /reservations` role-aware MSW behavior.
- [ ] T012 Render reservation list with service, owner, date, duration, and status.
- [ ] T013 Add no-reservations, loading, and error states.

## US2: Normal User Cancels Reservation

- [ ] T020 Add cancellation action and confirmation.
- [ ] T021 Implement cancel behavior in MSW.
- [ ] T022 Disable or hide cancel for `done` reservations.
- [ ] T023 Verify cancel and cancel-confirmation-dismiss paths.

## US3: Normal User Modifies Reservation

- [ ] T030 Add modify action for upcoming reservations.
- [ ] T031 Reuse booking availability behavior for selecting a new slot.
- [ ] T032 Implement reservation date update in MSW.
- [ ] T033 Verify unavailable slot rejection.

## US4: Owner Handles Incoming Reservations

- [ ] T040 Add owner reservations route/page.
- [ ] T041 Add owner status actions for `to-accept` and `accepted` reservations.
- [ ] T042 Implement owner status update in MSW.
- [ ] T043 Verify owner sees only reservations for own services.

## Polish

- [ ] T900 Check mobile and desktop reservation list layout.
- [ ] T901 Check keyboard navigation through actions.
- [ ] T902 Check Polish status labels and date/time labels.
- [ ] T903 Run `npm run lint`.
- [ ] T904 Run `npm run build`.
- [ ] T905 Run `graphify update .` after implementation changes.

