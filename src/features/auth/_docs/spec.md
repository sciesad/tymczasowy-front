# Auth Spec

## Purpose

Auth lets reviewers and users enter the app as either a normal user or an owner in a frontend-only, MSW-backed flow. The feature demonstrates registration, login, logout, current-session state, and role-aware UI access without implying real backend security.

## Users

- Normal user: creates an account, logs in, manages own booking-facing session, and reaches normal-user routes.
- Owner: creates an owner account, logs in, and reaches owner management routes.
- Unauthenticated: can browse public search/profile surfaces, register, and log in.

## User Stories

### US1: Register As Normal User

Priority: P1

As an unauthenticated visitor, I want to register as a normal user, so that I can book visits and manage my reservations.

Independent test: submit the registration form with `type: normal`, then observe the current user session and normal-user navigation state.

Acceptance:

- GIVEN a visitor is on registration, WHEN they submit valid normal-user fields, THEN the mock API creates a normal user and starts a session.
- GIVEN required fields are missing or invalid, WHEN the visitor submits, THEN Polish validation messages explain what to fix.
- GIVEN an email already exists in fixtures/session state, WHEN the visitor submits, THEN the form shows an email conflict error.

### US2: Register As Owner

Priority: P1

As an unauthenticated visitor, I want to register as an owner, so that I can manage my company profile and services.

Independent test: submit the registration form with `type: owner`, owner-only fields, and verify owner navigation state.

Acceptance:

- GIVEN a visitor selects owner registration, WHEN they submit valid owner and company fields, THEN the mock API creates an owner account and starts an owner session.
- GIVEN owner-only required fields are missing, WHEN the visitor submits, THEN the form shows Polish validation messages for company name, city, address, working days, and working hours.
- GIVEN a normal user is registering, WHEN the form is shown, THEN owner-only fields are not required.

### US3: Login And Restore Session

Priority: P1

As a registered user, I want to log in and keep my current role in the frontend session, so that route access and navigation match my account type.

Independent test: log in with normal and owner fixture accounts and refresh the page if session persistence is enabled.

Acceptance:

- GIVEN valid credentials, WHEN the user logs in, THEN the mock API returns the current user and the app stores the session.
- GIVEN invalid credentials, WHEN the user logs in, THEN the form shows a generic Polish login error.
- GIVEN the app asks for current session, WHEN a session exists, THEN the mock API returns the current user.
- GIVEN the app asks for current session, WHEN no session exists, THEN the mock API returns an unauthenticated state.

### US4: Logout

Priority: P1

As a signed-in user, I want to log out, so that the app returns to unauthenticated navigation.

Independent test: log in, trigger logout, then verify owner/normal-only controls disappear.

Acceptance:

- GIVEN a signed-in user, WHEN they log out, THEN the mock session is cleared.
- GIVEN logout succeeds, WHEN the current session is requested, THEN it returns unauthenticated.
- GIVEN the user was on a role-only route, WHEN logout completes, THEN the app navigates to a public route or shows a public-safe state.

## Requirements

- FR-001: The system must support `normal` and `owner` user types.
- FR-002: The system must expose mocked auth behavior through MSW, not direct component-only state.
- FR-003: The system must provide registration, login, logout, and current-user/session behavior.
- FR-004: The system must validate auth payloads with Zod or an equivalent shared schema before accepting mock API writes.
- FR-005: The system must show Polish form labels, button text, helper text, and validation messages.
- FR-006: The system must use role-aware UI behavior: normal users and owners should not see controls for actions their role cannot perform.
- FR-007: The system must keep real-security claims out of the UI and code comments; this is mock auth for a frontend-only school project.

## Edge Cases

- Duplicate email during registration.
- Invalid email format.
- Password below minimum length.
- Owner registration without company fields.
- Session is missing, expired, or manually cleared.
- Logged-in user opens login/register route.
- Unauthenticated user opens a role-only route.
- Mock fixture contains malformed user role.

## Out Of Scope

- Real backend authentication.
- Password hashing, password reset, email verification, OAuth, MFA, CSRF, or production session security.
- Admin role.
- User avatar upload.
- Persistent auth across devices.

## Open Questions

- [ ] Should mock session persist in `localStorage`, `sessionStorage`, or reset on refresh?
- [ ] Should login/register forms use Formik from the first implementation, or start with local state until forms become more complex?
- [ ] What exact minimum password rule should the school-project UI enforce?

