# Mock API Capability

Use for MSW handlers, fixtures, mocked auth/session behavior, endpoint contracts, mock API clients, validation at the mock boundary, and frontend-only data behavior.

## Required Context

Before editing mock API behavior:

1. Read `PRODUCT.md`, `TECH.md`, and `FEATURES.md` if present.
2. Read `DESIGN.md` when the mocked data affects visible UI states.
3. If `graphify-out/GRAPH_REPORT.md` exists, read it before broad multi-file changes.

## Mock API Brief

Define:

- Endpoint or helper entry points.
- Fixture records involved.
- Actor and role behavior: normal user, owner, or unauthenticated.
- CRUDL operations supported.
- Validation rules and expected error shape.
- Loading, empty, success, and error states the UI must demonstrate.
- Whether data should reset on refresh or persist in localStorage/session storage.

## MSW Defaults

- MSW owns mocked backend behavior for this frontend-only project.
- Handlers should act like API boundaries, not direct component state.
- Core models should have mocked CRUDL behavior: `user`, `opinion`, `reservation`, and `service`.
- Mock auth should support registration, login, logout, current user, normal user accounts, and owner accounts.
- Fixtures should stay small, realistic, and readable. Do not simulate production scale.
- Zod should validate important request payloads where it prevents form and handler drift.

## Booking Rules To Preserve

- `user.type` is either `normal` or `owner`.
- Owner-only fields include `company_name`, `city`, `address`, `working_hours_range`, and `working_days`.
- Services belong to owner users.
- Service duration uses `time_span` as multiples of 30 minutes.
- Reservation status is one of `accepted`, `to-accept`, or `done`.
- Opinions target owner users.
- A normal user can create an opinion only after at least one completed appointment with that owner.
- Calendar availability omits busy slots instead of returning blocked entries.

## Product Decisions To Ask

Ask before implementing when relevant:

- Whether mocked data should persist in localStorage.
- Whether service price is part of the MVP model.
- Exact service category enum values.
- Whether owner reservation acceptance is a required MVP flow or only represented by status changes.
- Whether auth forms use Formik immediately or local state until they become complex.

## Verification

Run the closest typecheck/test command. For mock API work, verify at least one happy path and one error or empty state through a UI flow or targeted handler test when available.
