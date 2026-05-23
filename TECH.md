# Tech

## Stack

The application should be built with:

- **TypeScript** as the primary language.
- **React** for UI.
- **TanStack Start** as the application framework and router.
- **Vite** as the build and development toolchain used through the frontend stack.
- **Tailwind CSS** for styling.
- **shadcn/ui** for accessible, composable UI primitives.
- **Formik** for complex form state.
- **Zod** for schema validation.
- **MSW** for mocked API endpoints and frontend-only development.
- **Graphify** for dependency graph analysis and AI-assisted navigation once code exists.

This project is frontend-only for now. It does not use a real backend as a required deployment target.

Package manager: **npm**, selected by the official TanStack generator.

## Architecture

The project should use a frontend-first React architecture with TanStack Start and mocked backend behavior through MSW.

The app should move toward a pragmatic feature-sliced structure. Product capabilities should be grouped around booking features and domain concepts rather than scattered only by technical type. Shared primitives, design-system components, route constants, mock API helpers, schemas, and generic utilities can live in shared layers.

High-level shape:

- `app` owns TanStack Start routing, providers, route shells, and app-level integration.
- UI components are built from shadcn/ui primitives and local product-specific components.
- Styling uses Tailwind tokens aligned with `DESIGN.md`.
- API behavior is mocked with MSW handlers and realistic fixtures.
- Authentication is mocked on the frontend for normal user and owner flows.
- Shared validation schemas use Zod where practical.
- Complex create/edit flows use Formik with Zod-backed validation.
- All core models should have mocked CRUDL behavior.

## Product Domains

Core mocked domains:

- `user`
- `opinion`
- `reservation`
- `service`

User roles:

- `normal`: searches providers, books visits, manages reservations, and leaves opinions after completed visits.
- `owner`: manages company profile, working days, working hours, services, and reservation handling.

The frontend should make role boundaries clear even though authorization is mocked.

## Frontend

### React

React should be used for all interactive product surfaces:

- Public service-provider discovery.
- Search and filter results.
- Owner profile pages.
- Service browsing.
- Calendar availability.
- Reservation create/edit/cancel flows.
- Opinion and rating flows.
- Normal user profile and reservation history.
- Owner service management.
- Owner reservation management.

### TanStack Start

TanStack Start should own routing, app structure, page-level loading patterns, and route-level data loading where useful.

Expected route groups:

- Public routes for search, provider profiles, service browsing, login, and registration.
- Normal user routes for profile, reservations, and opinions.
- Owner routes for company profile, services, working hours, and reservation management.

The route structure should keep normal user booking flows simple while owner screens can expose more management detail.

### Vite

Vite is the expected local development and bundling toolchain. Keep the project optimized for fast local iteration and hot reload.

No Vercel-specific deployment assumptions should be embedded in the architecture unless the programmer explicitly adds that requirement later.

## UI System

### Tailwind CSS

Tailwind should be the main styling layer. Tokens should be derived from `DESIGN.md` once implementation starts.

Use Tailwind for:

- Layout.
- Spacing.
- Responsive behavior.
- Typography.
- State styles.
- Color tokens.

Avoid hard-coded one-off values unless the component is intentionally bespoke.

### shadcn/ui

shadcn/ui provides the base accessible primitives for:

- Buttons.
- Inputs.
- Selects.
- Dialogs when truly needed.
- Tabs.
- Tables.
- Dropdowns.
- Popovers.
- Forms.
- Toasts.
- Cards where cards are the right affordance.

Use a single UI home under `src/components/`:

| Area | Path | Role |
| --- | --- | --- |
| **Primitives** | `src/components/ui/` | shadcn CLI output plus product tweaks (`isLoading`, `tone`, touch targets). |
| **Composed UI** | `src/components/{layout,field,feedback,filter,navigation}/` | Reusable product molecules and small organisms built on top of `ui/`. |

Rules:

- Feature, page, widget, and entity code import from `#/components/*`, not from scattered duplicate folders.
- Add new shadcn primitives with `npx shadcn@latest add <component>` into `src/components/ui/`.
- Put cross-feature composed UI next to `ui/` under `src/components/` when it is reused across features.
- Keep feature-specific UI local to the owning feature until reuse justifies extraction.

### Component Direction

The design system should follow Atomic Design:

- **Atoms:** primitive controls and display pieces such as button, input, label, badge, avatar, icon button, separator, spinner, typography, and field message.
- **Molecules:** small composed patterns such as search field, filter chip group, service metadata row, rating display, reservation status badge, calendar slot, and form field.
- **Organisms:** larger reusable product sections such as provider result list, provider profile header, service list, reservation form, calendar availability picker, opinion list, owner service editor, and owner reservation table.
- **Templates:** reusable page structures for search results, provider profile, booking flow, normal user account, and owner management screens.
- **Pages:** route-level implementations that bind templates to mocked data, loading, empty, and error states.

Design-system components must be driven by variants, tokens, and typed configuration props. They should not accept raw `className` escape hatches as part of their public API.

Allowed design-system customization patterns:

- Variant props such as `variant`, `size`, `tone`, `density`, `intent`, and `state`.
- Token-backed props where the value is constrained to known design tokens.
- Boolean configuration props for defined behavior.
- Render props when the component needs to expose state while preserving structure.
- `children` for composition where content ownership belongs to the caller.
- Compound or composable component APIs when the relationship between parts is intentional and documented.

Disallowed for core design-system components:

- Public `className` props.
- Arbitrary Tailwind class passthrough.
- Ad hoc style props.
- One-off visual overrides that bypass variants or tokens.
- Feature-specific data assumptions inside primitive components.

Not every component belongs in the design system. Domain and feature-specific components are allowed and expected. These components can be less restrictive when they are tied to a specific workflow, data shape, or route.

Expected product components:

- Provider card or provider row.
- Provider profile header.
- Service card or service row.
- Category filter.
- City filter.
- Owner filter.
- Search field.
- Rating summary.
- Opinion list.
- Reservation status badge.
- Calendar availability picker.
- Reservation form.
- Owner service editor.
- Owner working-hours editor.
- Owner reservation table.

## Mock API and Data

### MSW

MSW should own mocked backend behavior during development.

Use MSW for:

- Mocking CRUDL endpoints for every core model.
- Mocking login, registration, logout, and current-user behavior.
- Mocking filtered and paginated service-provider search.
- Mocking service lists and owner profiles.
- Mocking reservation creation, modification, cancellation, acceptance, and completion.
- Mocking opinion creation rules.
- Mocking calendar availability for booking.

Mock handlers should behave like an API boundary, not like direct component state. Components should call service/query helpers that can later be replaced with real API calls.

### Endpoint Contracts

Every core model should expose mocked CRUDL behavior:

- `user`
- `opinion`
- `reservation`
- `service`

Suggested custom endpoint contract:

- `GET /calendar/:month_number`

The calendar endpoint returns available booking entries for a selected month. Busy slots are omitted from the response rather than returned as blocked entries.

Filtering for service discovery should support:

- Category.
- City.
- Owner.
- Text search.
- Pagination.

Sorting should support:

- Opinions or rating.
- Price, if price is added to the service model.

If the frontend needs service price sorting, the service model must include a price field or the sorting option should remain disabled in the UI.

### Fixtures

Fixtures should be realistic enough to demonstrate the school-project requirements:

- Multiple cities.
- Multiple owners.
- Multiple service categories.
- Services with different durations.
- Reservations across different statuses.
- Opinions for owners with completed appointments.
- Empty states for no results, no reservations, and no services.

Keep fixtures small and readable. Do not simulate production scale.

## Authentication

Authentication is mocked on the frontend for now.

Auth needs to support:

- Registration.
- Login.
- Logout.
- Current user session state.
- Normal user accounts.
- Owner accounts.
- Role-aware route access in the UI.

Role checks are mocked and are only meant to demonstrate product behavior. Do not imply real security until a real backend exists.

Expected auth behavior:

- Normal users can search, book, manage their own reservations, and leave opinions after at least one completed appointment.
- Owners can manage their profile, services, working days, working hours, and incoming reservations.
- Users should not see controls for actions their role cannot perform.

## Forms and Validation

### Formik

Formik should be used for complex forms such as:

- Registration.
- Login if validation becomes more than a small local form.
- Profile edit.
- Owner company profile edit.
- Service create/edit.
- Working hours edit.
- Reservation create/edit.
- Opinion create/edit.

Simple inline controls can use local React state when Formik would add unnecessary overhead.

### Zod

Zod should define validation schemas for:

- User registration and login payloads.
- User profile payloads.
- Owner profile payloads.
- Service payloads.
- Reservation payloads.
- Opinion payloads.
- Search and filter query params.

Use shared schemas where practical so form validation and mock endpoint validation do not drift.

## Data Rules

Important product rules to model in the frontend and mocks:

- `user.type` is either `normal` or `owner`.
- `company_name`, `city`, `address`, `working_hours_range`, and `working_days` apply to owners.
- Opinions target an owner user.
- A normal user can create an opinion only after at least one completed appointment with that owner.
- Reservation status is one of `accepted`, `to-accept`, or `done`.
- Service duration is modeled as `time_span`, using multiples of 30 minutes.
- Service category should be a global enum.
- Calendar availability omits busy slots from available entries.

Do not hide these rules only inside components. Put them in shared schemas, mock handlers, or feature-level helpers where possible.

## Media

User and owner photos are represented through `photo_url`.

For MVP:

- Use remote placeholder URLs or local static placeholders.
- Do not build upload infrastructure unless explicitly requested.
- Missing photos should render a stable avatar or placeholder.

## Deployment

No deployment target is required right now.

The project should support:

- Local development.
- Local preview builds.
- Optional static or hosted deployment later if the school project requires it.

Do not add Vercel-specific configuration, environment assumptions, or platform APIs unless the programmer explicitly asks for Vercel later.

## Graphify

Graphify should be used to generate and inspect dependency graphs after code exists.

Suggested usage:

- Run Graphify after the first implementation pass.
- Re-run after major feature additions.
- Use graph output to keep routes, features, entities, shared UI, mocks, and schemas from becoming overly coupled.

If `graphify-out/` does not exist yet, continue with normal code search and mention that graph context was unavailable.

## Code Organization

Initial organization should separate concerns clearly while moving toward feature-sliced boundaries:

- App routes and route-level data loading.
- shadcn primitives in `src/components/ui/`.
- Design-system atoms in `src/components/ui/`.
- Reusable composed UI in `src/components/{layout,field,feedback,filter,navigation}/`.
- Product-specific components.
- Form schemas and validation.
- MSW handlers and fixtures.
- Mock API client helpers.
- Auth/session mock helpers.
- Shared types.

Preferred direction:

- `app` for routes, providers, route shells, and TanStack Start integration.
- `shared` for generic utilities, shared types, route constants, shared validation helpers, and cross-feature non-UI helpers.
- `components/ui` for shadcn primitives and product atom tweaks.
- `components/*` for reusable composed UI shared across features.
- `entities` for core domain concepts such as user, opinion, reservation, and service.
- `features` for user-facing capabilities such as login, registration, profile management, provider search, reservation booking, reservation management, opinion management, and service management.
- `widgets` for larger composed sections such as search result panels, provider profile sections, booking calendar, reservation lists, and owner management panels.
- `mocks` or `shared/api/mock` for MSW handlers, fixtures, and mocked endpoint utilities. Choose the exact location once the app structure exists and keep it consistent.

Avoid mixing owner-only logic into normal-user booking components. Shared booking concepts should live in shared modules or entities; role-specific workflows should stay separate.

## Quality Gates

Before a feature is considered done:

- TypeScript passes.
- Relevant forms have Zod validation.
- MSW handlers cover the expected mocked API behavior.
- Loading, empty, error, disabled, and success states exist where needed.
- Normal-user booking flow works on mobile.
- Owner management views remain scannable.
- Polish UI copy is used by default.
- Labels, units, statuses, and validation messages are clear.
- Accessibility basics are covered: labels, keyboard navigation, contrast, focus states.
- Components follow the `DESIGN.md` direction and avoid copying Booksy branding directly.

## Technical Open Decisions

- Exact TanStack Start project structure.
- Exact location for MSW handlers and fixtures.
- Whether mocked data should persist in localStorage during a session.
- Whether service price is part of the MVP model, since sorting by price requires it.
- Exact service category enum values.
- Exact Tailwind token names once colors and typography are implemented.
- Whether login/register forms use Formik from the start or local state until they become complex.
- Whether owner reservation acceptance is a required MVP flow or only represented by status changes.
