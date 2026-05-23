# Owner Profile Spec

## Purpose

Owner profile lets providers present their company details publicly and lets signed-in owners manage the profile fields needed for discovery and booking. It connects provider search with service browsing and future booking without owning service CRUD itself.

## Users

- Normal user: views owner profile before choosing a service or booking.
- Owner: edits own company profile, description, photo URL, city, address, working days, and working hours.
- Unauthenticated: views public owner profile details.

## User Stories

### US1: View Public Owner Profile

Priority: P1

As a visitor, I want to inspect an owner profile, so that I can decide whether to book a service.

Independent test: open an owner profile route from fixture data and verify visible company information, description, rating summary, working time, and services preview.

Acceptance:

- GIVEN an owner exists, WHEN the profile route loads, THEN public company and booking-relevant details are shown.
- GIVEN the owner has no opinions, WHEN the profile renders, THEN a neutral no-opinions state appears.
- GIVEN the owner has no services, WHEN the profile renders, THEN the services area explains that no services are available.
- GIVEN the owner id is unknown, WHEN the route loads, THEN a Polish not-found or empty state appears.

### US2: Edit Own Owner Profile

Priority: P1

As an owner, I want to edit my company profile, so that customers see accurate booking information.

Independent test: log in as owner, edit company fields, save, and verify public profile data updates in mocked state.

Acceptance:

- GIVEN an owner is signed in, WHEN they open profile settings, THEN current owner data is loaded into editable fields.
- GIVEN valid owner fields, WHEN the owner saves, THEN the mock API updates the owner record and shows success feedback.
- GIVEN invalid fields, WHEN the owner saves, THEN Polish validation messages explain what to fix.
- GIVEN a normal user is signed in, WHEN they try to access owner profile edit, THEN owner-only edit controls are not shown.

## Requirements

- FR-001: Public owner profile must show `company_name`, owner name, `description`, `photo_url` or placeholder, `city`, `address`, `working_hours_range`, and `working_days`.
- FR-002: Public owner profile must show rating/opinion summary when available.
- FR-003: Public owner profile may show a service preview but must not own service CRUD.
- FR-004: Owner profile edit must use MSW-backed update behavior.
- FR-005: Owner profile edit must validate owner-only fields with Zod or equivalent shared schema.
- FR-006: Normal users and unauthenticated users must not see owner edit controls.
- FR-007: All visible copy must be Polish.

## Edge Cases

- Unknown owner id.
- Owner has no services.
- Owner has no opinions.
- Missing `photo_url`.
- Empty description.
- Invalid working hours range.
- No working days selected.
- Normal user tries to open owner edit route.
- Mock update fails.

## Out Of Scope

- Service create/edit/delete.
- Calendar slot generation.
- Uploaded media.
- Real authorization.
- Public SEO or rich metadata beyond basic page title.

## Open Questions

- [ ] What exact format should `working_hours_range` use in forms: one text field like `09:00 - 17:00` or separate start/end controls?
- [ ] Should `working_days` be stored as localized Polish labels or stable enum values?

