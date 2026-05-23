# Auth Design

## Summary

Auth is a feature slice that owns registration, login, logout, and current-session behavior for the frontend-only app. MSW provides API-like behavior and fixtures. React components should consume a small auth API/client or hook rather than reading fixtures directly.

## Ownership

- Route/page: login and registration routes live in the route tree and bind forms to the auth feature.
- Feature slice: `src/features/auth` owns auth forms, session actions, auth schemas, and public API for auth UI/actions.
- Entities: `user` may become `src/entities/user` once user types/schemas are reused by provider search, profile, reservations, and opinions.
- Mock API/MSW: auth handlers own `/auth/register`, `/auth/login`, `/auth/logout`, and `/auth/me` or equivalent route names.
- Shared UI: form controls, buttons, field messages, layout primitives, and status feedback come from `src/components/*` when reused across features.

## Data Model

### User

Auth uses the project user model:

- `id`
- `type`: `normal` or `owner`
- `first_name`
- `last_name`
- `email`
- `description`
- `photo_url`
- `company_name` for owner
- `city` for owner
- `address` for owner
- `working_hours_range` for owner
- `working_days` for owner

### Auth Payloads

- Register normal user: `type`, `first_name`, `last_name`, `email`, `password`.
- Register owner: normal-user fields plus `company_name`, `city`, `address`, `working_hours_range`, `working_days`.
- Login: `email`, `password`.
- Session: current user or unauthenticated state.

Passwords exist only in mock fixtures or handler-local test data. Do not expose password values through returned user objects.

## Mock Endpoint Contract

Suggested endpoint names:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

Response shape should be simple and consistent:

```ts
type AuthSuccess = {
  user: PublicUser
}

type AuthError = {
  message: string
  fieldErrors?: Record<string, string>
}
```

The implementation may choose exact file names later, but handlers and client helpers should keep this contract clear.

## Flow

1. Visitor opens login or registration route.
2. Form validates required fields and submits to the auth feature action.
3. Auth action calls the mock API helper.
4. MSW validates payload and reads/writes fixture/session state.
5. App receives current user and updates session state.
6. Navigation and route guards react to `normal`, `owner`, or unauthenticated state.

## Role Behavior

- Normal user: can access normal account and reservation views after login.
- Owner: can access owner profile, services, working-hours, and reservation management after login.
- Unauthenticated: can access public discovery surfaces and auth pages.

The frontend can demonstrate role checks, but docs and UI must not claim real authorization.

## UI States

- Loading: submit buttons show pending state; auth route can show a lightweight current-session check.
- Empty: unauthenticated session is a valid empty state.
- Error: invalid credentials, duplicate email, invalid owner fields, and network/mock failure show Polish messages.
- Disabled: submit disabled while pending or when required fields are incomplete if the form pattern supports it.
- Success: user lands on the appropriate next route or sees role-aware navigation update.

## Placement Notes

Start with `src/features/auth` because auth is a reusable user action across routes. Avoid creating `entities/user` until another feature needs the shared user model. When provider search, owner profile, or reservations need the same user type, extract the stable `PublicUser` type and user helpers to `src/entities/user`.

Keep first route-level layouts close to routes. Extract auth page templates only if login and register share enough structure to justify it.

## Verification

- Typecheck: run `npm run build` or a dedicated typecheck once available.
- Tests: cover schema validation and mock handler happy/error paths when test setup exists.
- Manual browser checks: register normal user, register owner, login, logout, invalid login.
- MSW/mock API checks: verify duplicate email, current session, and role-specific returned user shapes.

