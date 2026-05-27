# Opinions Spec

## Purpose

Opinions let normal users rate and comment on owners after at least one completed appointment. They provide trust signals for provider search and owner profiles.

## Users

- Normal user: creates or edits an opinion for an owner after a completed appointment.
- Owner: views opinions on public profile and management surfaces, but cannot rate self.
- Unauthenticated: views public opinions but cannot create one.

## User Stories

### US1: View Owner Opinions

Priority: P1

As a visitor, I want to read owner opinions, so that I can decide whether to book.

Independent test: open owner profile with opinion fixtures and verify rating summary and comments render.

Acceptance:

- GIVEN an owner has opinions, WHEN public opinions render, THEN rate, comment, and author context are shown.
- GIVEN an owner has no opinions, WHEN public opinions render, THEN a neutral Polish empty state appears.
- GIVEN opinions exist, WHEN rating summary renders, THEN average rating and count are shown.

### US2: Create Opinion After Completed Appointment

Priority: P1

As a normal user, I want to leave an opinion after a completed visit, so that I can share feedback about the owner.

Independent test: log in as normal user with a `done` reservation for owner, submit rating/comment, and verify opinion appears.

Acceptance:

- GIVEN normal user has at least one `done` reservation with the owner, WHEN they submit valid rate and comment, THEN MSW creates an opinion.
- GIVEN normal user has no completed appointment with the owner, WHEN they try to submit, THEN the UI/API rejects opinion creation.
- GIVEN rating is outside 1-5, WHEN submitted, THEN validation rejects it.

### US3: Edit Own Opinion

Priority: P2

As a normal user, I want to edit my opinion, so that I can correct my feedback.

Independent test: update own opinion comment/rate and verify owner summary recalculates.

Acceptance:

- GIVEN an opinion belongs to the current normal user, WHEN edited with valid data, THEN MSW updates it.
- GIVEN an opinion belongs to another user, WHEN edit is attempted, THEN the mock API rejects it.
- GIVEN edit succeeds, WHEN owner opinions render, THEN updated rating/comment appear.

## Requirements

- FR-001: Opinion model must include `rate`, `user_id` targeting owner user, and `comment`.
- FR-002: Opinion creation must require at least one completed appointment with the owner.
- FR-003: `rate` must be 1-5.
- FR-004: Opinions must be exposed through MSW-backed CRUDL behavior.
- FR-005: Owner rating summary must update from opinion fixtures/mock state.
- FR-006: UI must use Polish labels and validation messages.
- FR-007: Owners and unauthenticated users must not create opinions.

## Edge Cases

- Owner has no opinions.
- Normal user has reservation with owner but status is not `done`.
- Normal user has completed appointment but already created an opinion.
- Rating below 1 or above 5.
- Empty comment.
- Opinion id not found.
- User tries to edit another user's opinion.
- Owner tries to create opinion for self.

## Out Of Scope

- Moderation.
- Reporting opinions.
- Owner replies.
- Anonymous opinions.
- Multi-photo reviews.
- Real abuse prevention.

## Open Questions

- [x] Can a normal user create multiple opinions for the same owner if they had multiple completed appointments, or only one opinion per owner?
  - Decision: one opinion per owner. Later completed appointments let the user edit the existing opinion.
- [x] Should comment be required, or is rating-only allowed?
  - Decision: comment is required.
