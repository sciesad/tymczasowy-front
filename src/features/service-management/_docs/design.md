# Service Management Design

## Summary

Service management is an owner-only feature slice for CRUDL service workflows. It owns service management forms and actions, while the `service` entity should emerge when service types and schemas are reused by search, owner profile, booking, and reservations.

## Ownership

- Route/page: owner service management route binds list state, form state, and owner-only access behavior.
- Feature slice: `src/features/service-management` owns service list, create/edit/delete flows, and validation schemas while they are specific to management.
- Entities: `service` should hold stable `Service`, category enum, duration helpers, and public service summary once reused.
- Mock API/MSW: service handlers own CRUDL behavior and owner filtering.
- Shared UI: form fields, select, dialog/confirmation, table/list, and status badges move to shared only after reuse exists.

## Data Model

Service:

- `id`
- `user_id` owner id
- `time_span` as number of 30-minute units
- `description`
- `title`
- `category`
- `price` as a simple PLN display field for the school MVP
- `future_reservations_count` in mock state to demonstrate blocked delete behavior

Derived display:

- duration label, for example `30 min`, `60 min`, `90 min`
- owner/company label where public surfaces need it

## Mock Endpoint Contract

Suggested endpoints:

- `GET /services?owner_id=:owner_id`
- `POST /services`
- `GET /services/:service_id`
- `PATCH /services/:service_id`
- `DELETE /services/:service_id`

Handlers should derive current owner from mock session for management operations. Public list/read may allow unauthenticated reads where used by search/profile.

## Flow

1. Owner opens service management.
2. Feature loads current owner's services.
3. Owner creates or edits a service through a validated form.
4. MSW validates ownership and payload.
5. Fixture/mock state updates.
6. Owner sees updated list, and public surfaces can read updated services.
7. Delete is blocked when the mock service has future reservations.

## Role Behavior

- Normal user: cannot access management controls.
- Owner: can manage own services only.
- Unauthenticated: can view public service summaries through discovery, not management.

## UI States

- Loading: service tile skeleton or compact pending state.
- Empty: owner has no services, with primary create action.
- Error: load/save/delete failure with retry or safe recovery.
- Disabled: submit/delete controls disabled while pending.
- Success: service created/updated/deleted feedback.
- Blocked delete: inline or page-level message, `Nie można usunąć usługi z przyszłymi rezerwacjami.`

## Verification

- Typecheck: run `npm run build`.
- Tests: schema validation, duration helper, and MSW ownership behavior when test setup exists.
- Manual browser checks: empty list, create, edit, delete/cancel, invalid fields, owner-only access.
- MSW/mock API checks: owner filtering, not found, edit another owner's service.
