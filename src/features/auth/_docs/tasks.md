# Auth Tasks

## Foundation

- [ ] T001 Create `src/features/auth/model/auth.schemas.ts` with Zod schemas for register, login, session, and public user payloads.
- [ ] T002 Create `src/features/auth/model/auth.types.ts` or derive types from Zod schemas.
- [ ] T003 Create initial auth fixtures for one normal user and one owner in the chosen mock data location.
- [ ] T004 Decide and document session persistence: `localStorage`, `sessionStorage`, or in-memory reset on refresh.
- [ ] T005 Decide whether login/register use Formik immediately or local state for the first implementation.

## US1: Register As Normal User

- [ ] T010 Add normal-user registration form route/page with Polish labels and validation messages.
- [ ] T011 Implement `POST /auth/register` MSW behavior for `type: normal`.
- [ ] T012 Connect registration form submit to the auth API helper and session update.
- [ ] T013 Verify duplicate email and invalid payload errors.

## US2: Register As Owner

- [ ] T020 Extend registration UI with a clear role choice between normal user and owner.
- [ ] T021 Add owner-only fields: company name, city, address, working hours range, and working days.
- [ ] T022 Implement owner-specific validation in shared auth schemas.
- [ ] T023 Verify owner registration creates an owner session and normal registration does not require owner-only fields.

## US3: Login And Restore Session

- [ ] T030 Add login form route/page with Polish labels and generic invalid-login error.
- [ ] T031 Implement `POST /auth/login` MSW behavior.
- [ ] T032 Implement `GET /auth/me` MSW behavior.
- [ ] T033 Add client-side session state or provider integration for current user.
- [ ] T034 Verify normal and owner fixture accounts produce different role-aware UI states.

## US4: Logout

- [ ] T040 Implement `POST /auth/logout` MSW behavior.
- [ ] T041 Add logout action to the authenticated navigation surface.
- [ ] T042 Clear current session and return the UI to unauthenticated navigation.
- [ ] T043 Verify logout from normal and owner session states.

## Route And Role Behavior

- [ ] T100 Add lightweight route guard behavior for role-only routes once those routes exist.
- [ ] T101 Ensure unauthenticated users can still access public discovery routes.
- [ ] T102 Ensure signed-in users opening login/register get a sensible redirect or already-signed-in state.

## Polish

- [ ] T900 Check keyboard navigation through login and registration forms.
- [ ] T901 Check visible focus states for fields, role selector, submit, and logout controls.
- [ ] T902 Check mobile layout for normal-user registration and owner registration with extra fields.
- [ ] T903 Run `npm run lint`.
- [ ] T904 Run `npm run build`.
- [ ] T905 Run `graphify update .` after implementation changes.

