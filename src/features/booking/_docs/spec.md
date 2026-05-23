# Booking Spec

## Purpose

Booking lets a normal user select a provider service, inspect available calendar slots, and create a reservation. It is the core conversion path from provider discovery into the user's reservation list.

## Users

- Normal user: books a selected service for an available date and time.
- Owner: does not book own service in this feature; owners later manage incoming reservations.
- Unauthenticated: can inspect public provider/service details, but booking submission should require login or redirect to auth according to implementation choice.

## User Stories

### US1: View Service Availability

Priority: P1

As a user, I want to see available appointment slots for a service and month, so that I can choose a time that is free.

Independent test: open booking flow for a service and request a month with available slots.

Acceptance:

- GIVEN a service and owner exist, WHEN the booking flow loads a month, THEN available entries are shown.
- GIVEN busy slots exist, WHEN the calendar response is returned, THEN busy slots are omitted rather than shown as blocked entries.
- GIVEN a month has no availability, WHEN the calendar renders, THEN an empty state explains no available times.
- GIVEN an invalid month is requested, WHEN the handler validates it, THEN an error or safe fallback is returned.

### US2: Create Reservation

Priority: P1

As a normal user, I want to reserve an available slot, so that I can schedule a visit.

Independent test: select an available slot and submit reservation, then verify a `to-accept` or accepted reservation appears in mocked state.

Acceptance:

- GIVEN a normal user is signed in, WHEN they select an available slot and confirm, THEN MSW creates a reservation for that service and user.
- GIVEN the user is unauthenticated, WHEN they try to confirm booking, THEN the UI routes to login/register or shows an auth-required state.
- GIVEN the selected slot becomes unavailable before submit, WHEN create reservation runs, THEN the mock API rejects it.
- GIVEN reservation succeeds, WHEN the user sees confirmation, THEN service, provider, date, time, and status are visible.

## Requirements

- FR-001: Booking must use selected `service_id`, date, current normal-user `user_id`, and reservation status.
- FR-002: Calendar availability must be read through a mocked `GET /calendar/:month_number` contract or equivalent helper.
- FR-003: Busy slots must be omitted from availability responses.
- FR-004: Reservation creation must be MSW-backed, not component-only state.
- FR-005: New reservation status must follow the project status enum: `accepted`, `to-accept`, or `done`.
- FR-006: Booking confirmation must show Polish labels for provider, service, date, time, duration, and status.
- FR-007: Owner and unauthenticated states must not silently create reservations.

## Edge Cases

- Invalid service id.
- Invalid owner id.
- Month outside 1-12.
- No available slots.
- User is unauthenticated.
- Current user is owner.
- Slot is already busy.
- Service duration crosses owner working hours.
- Owner has no working days.
- Mock create fails.

## Out Of Scope

- Payment.
- Real concurrency guarantees.
- Recurring reservations.
- Owner acceptance UI.
- Reservation modification/canceling after creation.
- Complex timezone handling beyond local project dates.

## Open Questions

- [ ] Should new reservations start as `to-accept` or `accepted` in MVP?
- [ ] Should unauthenticated booking redirect to login immediately or preserve selected slot through auth?
- [ ] What slot granularity should calendar entries use: always 30 minutes or service-duration-sized starts?

