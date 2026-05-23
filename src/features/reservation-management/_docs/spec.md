# Reservation Management Spec

## Purpose

Reservation management lets normal users review, modify, and cancel their reservations, and lets owners review and handle incoming reservations. It demonstrates role-aware reservation lifecycle behavior in the mocked frontend.

## Users

- Normal user: sees own reservations, cancels or modifies upcoming reservations.
- Owner: sees reservations for own services and updates their status where MVP allows.
- Unauthenticated: cannot access reservation management.

## User Stories

### US1: Normal User Views Own Reservations

Priority: P1

As a normal user, I want to see my reservations, so that I know what visits I have planned or completed.

Independent test: log in as normal user and verify only their reservations appear.

Acceptance:

- GIVEN a normal user has reservations, WHEN they open reservations, THEN own reservations are listed with service, owner, date, and status.
- GIVEN a normal user has no reservations, WHEN they open reservations, THEN an empty state points back to provider search.
- GIVEN another user's reservation exists, WHEN the list renders, THEN it is not shown.

### US2: Normal User Cancels Reservation

Priority: P1

As a normal user, I want to cancel an upcoming reservation, so that I can remove visits I no longer need.

Independent test: cancel an upcoming reservation and verify it disappears or changes state according to implementation choice.

Acceptance:

- GIVEN an upcoming reservation belongs to the user, WHEN cancellation is confirmed, THEN MSW updates/removes it.
- GIVEN cancellation is canceled, WHEN the user returns to the list, THEN reservation remains unchanged.
- GIVEN reservation is `done`, WHEN actions render, THEN cancellation is disabled or hidden.

### US3: Normal User Modifies Reservation

Priority: P2

As a normal user, I want to modify an upcoming reservation, so that I can choose a different available time.

Independent test: select another available slot for the same service and verify reservation date changes.

Acceptance:

- GIVEN an upcoming reservation belongs to the user, WHEN they choose a new available slot, THEN MSW updates the reservation date.
- GIVEN the new slot is unavailable, WHEN update is submitted, THEN the mock API rejects it.
- GIVEN reservation is `done`, WHEN actions render, THEN modification is disabled or hidden.

### US4: Owner Handles Incoming Reservations

Priority: P1

As an owner, I want to see and handle reservations for my services, so that I can manage customer appointments.

Independent test: log in as owner and update a `to-accept` reservation status.

Acceptance:

- GIVEN reservations exist for owner services, WHEN owner opens reservation management, THEN only those reservations appear.
- GIVEN a reservation is `to-accept`, WHEN owner accepts it, THEN status changes to `accepted`.
- GIVEN a reservation is complete, WHEN owner marks it done, THEN status changes to `done`.

## Requirements

- FR-001: Reservation list must be role-aware: normal users see own reservations, owners see reservations for own services.
- FR-002: Reservation statuses must use `accepted`, `to-accept`, and `done`.
- FR-003: Normal users must be able to cancel upcoming reservations.
- FR-004: Normal users should be able to modify upcoming reservations if MVP scope includes modification.
- FR-005: Owners must be able to handle incoming reservations if owner acceptance is confirmed for MVP.
- FR-006: Reservation actions must be MSW-backed.
- FR-007: UI must show service, owner/customer context, date, time, duration, and status with Polish labels.

## Edge Cases

- No reservations.
- Reservation id not found.
- Normal user tries to update another user's reservation.
- Owner tries to update reservation for another owner's service.
- Reservation is `done`.
- Selected modification slot is unavailable.
- Service attached to reservation was deleted.
- Mock update fails.

## Out Of Scope

- Payment refunds.
- Notifications.
- Calendar integrations.
- Real concurrency guarantees.
- Recurring reservations.

## Open Questions

- [ ] Should canceled reservations be deleted, hidden, or represented with a new status? Current status enum does not include `canceled`.
- [ ] Is owner acceptance required in MVP or should new reservations start as `accepted`?
- [ ] Should modification be limited to the same service only?

