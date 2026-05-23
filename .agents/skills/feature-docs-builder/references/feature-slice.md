# Feature Slice

Use for complete product capabilities such as provider search, service browsing, booking, reservation management, opinion management, profile management, owner working-hours management, or owner service management.

## Slice Brief

Define:

- Actor: normal user, owner, or unauthenticated user.
- Capability: the verb phrase the user completes.
- Data owned: records created, read, updated, deleted, or derived.
- Role behavior: who can do what in the mocked frontend flow.
- UI surfaces: list, detail, create/edit form, review, stats, confirmation.
- State lifecycle: draft, saved, requested, accepted, done, canceled, edited, deleted.
- Open decisions: anything called out in `FEATURES.md`, `TECH.md`, or `AGENTS.md`.

## Vertical Slice Order

Prefer this implementation order when building a new full-stack feature:

1. Domain model and validation shape.
2. MSW fixtures, handlers, mock API helpers, and endpoint contract.
3. Route/page structure and loading/error/empty states.
4. Forms and interaction flow.
5. Reusable UI extraction only where justified.
6. Feature-local docs from `spec-driven-docs.md` only when the feature has enough complexity or decisions to preserve.
7. Tests, typecheck, browser verification, and graph update.

For narrower UI-only work, skip mock API steps only after confirming the data already exists or the task intentionally uses static local data.

## Architecture Placement

Use `feature-sliced-architecture` for ambiguous boundaries.

Defaults:

- Route-level composition belongs near the route/page.
- User actions belong in `features/<verb-noun>` when reusable or complex.
- Core concepts belong in `entities/<entity>` when multiple pages/features need the same model.
- Large composed sections belong in `widgets/<surface>`.
- Generic design-system primitives belong in `shared/ui`.
- Generic non-UI helpers belong in focused `shared/lib/<purpose>` modules.

Avoid creating many slices at once for an early single-use feature. The first version may stay local if that keeps ownership clear.

## Feature Documentation

Use `spec-driven-docs.md` when a feature is more than a tiny UI tweak and durable context will prevent future drift. Prefer a small doc pack beside the owning slice:

```text
src/features/<feature-name>/
├── _docs/
│   ├── spec.md
│   ├── design.md
│   ├── tasks.md
│   └── adr/
└── ...
```

Create only the files that earn their keep. A simple feature may need no docs; a technical or product-sensitive feature may need `spec.md`, `design.md`, or one ADR. Do not default to `docs/features/` unless the programmer asks for a central planning artifact.

## Data and Security

- Role behavior is mocked and demonstrates intended UX, not real security.
- Normal users manage their own profile, reservations, and opinions.
- Owners manage their company profile, services, working days, working hours, and incoming reservations.
- Opinions require at least one completed appointment with the owner.
- Zod should describe user-facing validation where practical; MSW handlers should validate important mocked endpoint inputs so forms and mocks do not drift.

## UX Expectations

- Normal-user feature: reduce steps from discovery to booking, keep filters understandable, and confirm reservation changes clearly.
- Owner feature: support repeated service and reservation management with filters, readable statuses, and direct edit actions.
- Public feature: make service/provider discovery useful without requiring unnecessary authentication.

## Verification

Run the relevant typecheck/test/lint command. Manually verify the main happy path plus at least one empty/error or permission-sensitive state when possible.
