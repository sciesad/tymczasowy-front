# Opinions Tasks

## Foundation

- [x] T001 Define opinion schemas in `src/features/opinions/model/opinion.schemas.ts` or `src/entities/opinion` if shared immediately.
- [x] T002 Add opinion fixtures tied to owner users and normal-user authors.
- [x] T003 Add eligibility helper for completed appointment with owner.
- [x] T004 Decide whether one opinion per owner or multiple opinions per completed appointment are allowed.
- [x] T005 Decide whether comment is required.

## US1: View Owner Opinions

- [x] T010 Implement `GET /owners/:owner_id/opinions` MSW handler.
- [x] T011 Render opinion summary with average rating and count.
- [x] T012 Render opinion list with rate, comment, and author context.
- [x] T013 Add no-opinions, loading, and error states.

## US2: Create Opinion After Completed Appointment

- [x] T020 Add opinion form entry point for eligible normal users.
- [x] T021 Add rating input and comment field with Polish labels.
- [x] T022 Implement `POST /opinions` MSW handler.
- [x] T023 Enforce completed-appointment eligibility.
- [x] T024 Verify ineligible user sees clear rejection.

## US3: Edit Own Opinion

- [x] T030 Add edit opinion action for own opinions.
- [x] T031 Implement `PATCH /opinions/:opinion_id` MSW handler.
- [x] T032 Recalculate owner summary after update.
- [x] T033 Verify edit rejection for another user's opinion.

## CRUDL Completion

- [ ] T100 Decide whether delete opinion is needed for CRUDL completeness in the school requirements.
- [ ] T101 If needed, implement `DELETE /opinions/:opinion_id` with own-opinion-only mock behavior.

## Polish

- [x] T900 Check rating input keyboard behavior.
- [x] T901 Check focus states and validation copy.
- [x] T902 Check owner profile embedding on mobile.
- [x] T903 Run `npm run lint`.
- [x] T904 Run `npm run build`.
- [x] T905 Run `graphify update .` after implementation changes.
