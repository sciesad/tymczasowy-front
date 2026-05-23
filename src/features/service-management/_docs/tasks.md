# Service Management Tasks

## Foundation

- [x] T001 Define service schema in `src/features/service-management/model/service-management.schemas.ts` or `src/entities/service` if shared immediately.
- [x] T002 Define service category enum after programmer confirms values.
- [x] T003 Add service fixtures for multiple owners and categories.
- [x] T004 Add duration helper for `time_span` multiples of 30 minutes.
- [x] T005 Decide whether `price` is part of MVP.

## US1: List Own Services

- [x] T010 Add owner service management route/page.
- [x] T011 Implement `GET /services?owner_id=:owner_id` or current-owner equivalent.
- [x] T012 Render service list with title, category, duration, and description.
- [x] T013 Add empty, loading, and error states.

## US2: Create Service

- [x] T020 Add create service form with Polish labels.
- [x] T021 Implement `POST /services` MSW handler.
- [x] T022 Validate title, category, description, and `time_span`.
- [x] T023 Verify created service appears in owner list and public reads.

## US3: Edit Service

- [x] T030 Add edit service form/state.
- [x] T031 Implement `PATCH /services/:service_id` MSW handler.
- [x] T032 Verify owner can edit own service.
- [x] T033 Verify owner cannot edit another owner's service in mock behavior.

## US4: Delete Service

- [x] T040 Add delete confirmation flow.
- [x] T041 Implement `DELETE /services/:service_id` MSW handler.
- [x] T042 Decide and implement behavior for deleting services with existing reservations.
- [x] T043 Verify cancel and confirm paths.

## Polish

- [x] T900 Check mobile and desktop management layout.
- [x] T901 Check keyboard navigation through list actions and forms.
- [x] T902 Check focus states and destructive action copy.
- [x] T903 Run `npm run lint`.
- [x] T904 Run `npm run build`.
- [x] T905 Run `graphify update .` after implementation changes.
