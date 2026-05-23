# Owner Profile Design

## Summary

Owner profile composes public owner data, opinion summary, and service preview for discovery. It also provides an owner-only edit flow for company details. The first implementation should keep public profile viewing and owner editing in the same feature slice, while service CRUD stays in `service-management`.

## Ownership

- Route/page: public owner profile route binds owner id, loading, not-found, and profile layout. Owner settings route binds edit form and save state.
- Feature slice: `src/features/owner-profile` owns profile read/edit UI, owner profile schemas, and update action.
- Entities: `user` should eventually own `PublicOwner` and `OwnerProfile` types when reused by search, booking, and service management.
- Mock API/MSW: owner profile handlers read owner users and update owner-only profile fields.
- Shared UI: avatar/placeholder, form field, badges, and section layout only move to shared UI after reuse exists.

## Data Model

Owner profile uses owner-shaped user records:

- `id`
- `type: owner`
- `first_name`
- `last_name`
- `company_name`
- `description`
- `photo_url`
- `email`
- `city`
- `address`
- `working_hours_range`
- `working_days`

Derived public profile data:

- opinion average and count
- service preview count and highlighted services

## Mock Endpoint Contract

Suggested endpoints:

- `GET /owners/:owner_id`
- `PATCH /owners/:owner_id/profile`

`GET /owners/:owner_id` should return public owner data, opinion summary, and service preview. `PATCH` should accept only editable owner profile fields and reject non-owner session behavior in the mock flow.

## Flow

1. Visitor opens owner profile from search results.
2. Page loads owner profile from MSW.
3. UI displays owner identity, location, hours, working days, description, rating, and services preview.
4. Signed-in owner opens edit profile.
5. Form validates and sends patch request to MSW.
6. Updated profile is reflected in owner settings and public profile data.

## Role Behavior

- Normal user: can view public profile and continue toward booking.
- Owner: can view public profiles and edit only own owner profile.
- Unauthenticated: can view public profile but cannot edit.

## UI States

- Loading: profile skeleton with stable section heights.
- Empty: no services and no opinions use separate empty states.
- Error: profile load or save failure includes retry/recovery.
- Disabled: save button disabled during pending save.
- Success: compact success feedback after profile save.

## Verification

- Typecheck: run `npm run build`.
- Tests: validate owner profile schema and mock update behavior when test setup exists.
- Manual browser checks: public profile, missing photo, no services, no opinions, owner edit save, invalid form.
- MSW/mock API checks: unknown owner, normal user edit attempt, owner self-edit.

