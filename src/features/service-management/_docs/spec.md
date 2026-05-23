# Service Management Spec

## Purpose

Service management lets owners create, list, edit, and delete services offered by their company. It supplies the service data used by provider search, public owner profiles, and booking.

## Users

- Normal user: sees public services indirectly through provider search/profile and cannot manage them.
- Owner: manages own services.
- Unauthenticated: can view public services through discovery surfaces but cannot manage them.

## User Stories

### US1: List Own Services

Priority: P1

As an owner, I want to see my services, so that I can manage what customers can book.

Independent test: log in as owner and verify only that owner's services appear in the management list.

Acceptance:

- GIVEN an owner has services, WHEN they open service management, THEN their services are listed with title, category, duration, and description.
- GIVEN an owner has no services, WHEN they open service management, THEN an empty state offers creating the first service.
- GIVEN a normal user opens the owner service management route, THEN management controls are not available.

### US2: Create Service

Priority: P1

As an owner, I want to create a service, so that customers can discover and book it.

Independent test: create a service with valid fields and verify it appears in owner service list and public surfaces.

Acceptance:

- GIVEN valid service data, WHEN the owner submits, THEN MSW creates a service owned by the current owner.
- GIVEN required fields are missing, WHEN the owner submits, THEN Polish validation messages appear.
- GIVEN `time_span` is not a valid 30-minute multiple, WHEN submitted, THEN validation rejects it.

### US3: Edit Service

Priority: P1

As an owner, I want to edit my service details, so that customers see accurate information.

Independent test: update service title/category/duration/description and verify the list reflects the change.

Acceptance:

- GIVEN the service belongs to the current owner, WHEN edited with valid data, THEN MSW updates it.
- GIVEN the service belongs to another owner, WHEN update is attempted, THEN the mock API returns an error or forbidden state.
- GIVEN invalid fields, WHEN submitted, THEN Polish validation messages appear.

### US4: Delete Service

Priority: P2

As an owner, I want to delete a service, so that unavailable services are not shown to customers.

Independent test: delete a service and verify it disappears from management and discovery responses.

Acceptance:

- GIVEN the service belongs to the owner, WHEN deletion is confirmed, THEN MSW removes it or marks it unavailable according to implementation choice.
- GIVEN delete is canceled, WHEN the owner returns to the list, THEN the service remains unchanged.
- GIVEN the service has existing reservations, WHEN deletion is attempted, THEN the UI follows the chosen MVP rule.

## Requirements

- FR-001: Owners must be able to list, create, edit, and delete their own services through mocked CRUDL behavior.
- FR-002: Service fields must include `user_id`, `time_span`, `description`, `title`, `category`, and `price`.
- FR-003: `time_span` must represent multiples of 30 minutes.
- FR-004: `category` uses the MVP enum: `Fryzjer`, `Barber`, `Kosmetyka`, `Paznokcie`, `Masaż`, `Brwi i rzęsy`.
- FR-005: Management UI must be owner-only in the mocked role flow.
- FR-006: Service changes must feed public search/profile fixtures or shared mock state.
- FR-007: All forms must use Polish labels and validation messages.
- FR-008: `price` is included as a simple PLN display field for the school MVP, without payments, discounts, or pricing logic.

## Edge Cases

- Owner has no services.
- Service id not found.
- Owner tries to edit another owner's service.
- Empty title or description.
- Unknown category.
- Invalid `time_span`.
- Delete service with existing future reservations: block deletion and explain why.
- Mock save failure.

## Out Of Scope

- Real authorization.
- Uploaded service photos or videos.
- Booking slot generation.
- Real pricing functionality beyond a simple PLN display field.
- Advanced availability per service.

## Open Questions

- [x] What exact category enum values should be used? Resolved: `Fryzjer`, `Barber`, `Kosmetyka`, `Paznokcie`, `Masaż`, `Brwi i rzęsy`.
- [x] Is `price` part of the service MVP? Resolved: yes, as a simple `zł` display field only.
- [x] When a service has existing reservations, should delete be blocked, soft-deleted, or allowed in the mock flow? Resolved: block delete when future reservations exist.
