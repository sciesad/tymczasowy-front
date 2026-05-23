# Opinions Tasks

## Foundation

- [ ] T001 Define opinion schemas in `src/features/opinions/model/opinion.schemas.ts` or `src/entities/opinion` if shared immediately.
- [ ] T002 Add opinion fixtures tied to owner users and normal-user authors.
- [ ] T003 Add eligibility helper for completed appointment with owner.
- [ ] T004 Decide whether one opinion per owner or multiple opinions per completed appointment are allowed.
- [ ] T005 Decide whether comment is required.

## US1: View Owner Opinions

- [ ] T010 Implement `GET /owners/:owner_id/opinions` MSW handler.
- [ ] T011 Render opinion summary with average rating and count.
- [ ] T012 Render opinion list with rate, comment, and author context.
- [ ] T013 Add no-opinions, loading, and error states.

## US2: Create Opinion After Completed Appointment

- [ ] T020 Add opinion form entry point for eligible normal users.
- [ ] T021 Add rating input and comment field with Polish labels.
- [ ] T022 Implement `POST /opinions` MSW handler.
- [ ] T023 Enforce completed-appointment eligibility.
- [ ] T024 Verify ineligible user sees clear rejection.

## US3: Edit Own Opinion

- [ ] T030 Add edit opinion action for own opinions.
- [ ] T031 Implement `PATCH /opinions/:opinion_id` MSW handler.
- [ ] T032 Recalculate owner summary after update.
- [ ] T033 Verify edit rejection for another user's opinion.

## CRUDL Completion

- [ ] T100 Decide whether delete opinion is needed for CRUDL completeness in the school requirements.
- [ ] T101 If needed, implement `DELETE /opinions/:opinion_id` with own-opinion-only mock behavior.

## Polish

- [ ] T900 Check rating input keyboard behavior.
- [ ] T901 Check focus states and validation copy.
- [ ] T902 Check owner profile embedding on mobile.
- [ ] T903 Run `npm run lint`.
- [ ] T904 Run `npm run build`.
- [ ] T905 Run `graphify update .` after implementation changes.

