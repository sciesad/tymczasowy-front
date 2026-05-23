# Definition Of Done

Use before final response for any feature, page, or mock API change.

## Product

- The feature matches `PRODUCT.md`, `FEATURES.md`, and known open decisions.
- Feature-local docs exist when the implementation introduced durable product behavior, non-obvious architecture, or AI-relevant context.
- Normal-user booking flows are mobile-first and clear from discovery to reservation.
- Owner management flows are scannable, dense only where useful, and avoid dashboard noise.
- Labels, units, empty states, error states, and success states are present where relevant.

## Architecture

- Code follows existing repo patterns and keeps first implementations close to ownership.
- Feature-sliced boundaries are intentional; ambiguous moves into `shared`, `entities`, `features`, or `widgets` were confirmed with the programmer.
- Design-system components do not expose public `className` escape hatches.
- Domain components use design-system primitives but may own product-specific props and behavior.

## Mock API

- MSW handlers cover expected mocked endpoint behavior.
- Mocked role behavior matches normal user and owner expectations.
- Fixture changes are small, readable, and compatible with existing flows.
- Validation exists at the appropriate UI and mock API boundaries.

## UI

- Loading, empty, error, disabled, focus, and responsive states exist where needed.
- Mobile and desktop layouts do not overlap or resize unpredictably.
- Dates, times, durations, prices when present, ratings, and statuses include clear labels and context.
- Visual direction stays clean, practical, booking-focused, and does not copy Booksy branding directly.

## Verification

Run the smallest meaningful set:

- TypeScript/typecheck for code changes.
- Relevant tests when behavior changes.
- MSW handler or mock-flow checks for API-like behavior changes.
- Browser inspection for UI changes.
- `graphify update .` after modifying code files when Graphify is available.

If a check cannot run, state that clearly in the final response with the reason.
