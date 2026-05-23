# Owner Profile Tasks

## Foundation

- [ ] T001 Define owner profile schema in `src/features/owner-profile/model/owner-profile.schemas.ts`.
- [ ] T002 Define public owner profile response type.
- [ ] T003 Add owner profile fixture coverage: complete owner, owner without photo, owner without opinions, owner without services.
- [ ] T004 Decide `working_hours_range` form shape.
- [ ] T005 Decide `working_days` enum/storage shape.

## US1: View Public Owner Profile

- [ ] T010 Add public owner profile route.
- [ ] T011 Implement `GET /owners/:owner_id` MSW handler.
- [ ] T012 Render profile header with company name, owner name, photo/placeholder, city, and address.
- [ ] T013 Render description, working hours, working days, rating summary, and services preview.
- [ ] T014 Add no-opinions, no-services, not-found, loading, and error states.

## US2: Edit Own Owner Profile

- [ ] T020 Add owner profile edit route/page.
- [ ] T021 Add owner profile edit form with Polish labels.
- [ ] T022 Implement `PATCH /owners/:owner_id/profile` MSW handler.
- [ ] T023 Connect save action and success/error feedback.
- [ ] T024 Hide owner edit controls for normal and unauthenticated users.
- [ ] T025 Verify invalid owner fields show Polish validation messages.

## Polish

- [ ] T900 Check mobile profile layout.
- [ ] T901 Check keyboard navigation through edit form.
- [ ] T902 Check visible focus states.
- [ ] T903 Run `npm run lint`.
- [ ] T904 Run `npm run build`.
- [ ] T905 Run `graphify update .` after implementation changes.

