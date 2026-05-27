# AGENTS

## Project Context

This project is a simple Booksy-style booking clone for a school project. The React frontend talks to the Spring backend over HTTP (`VITE_API_URL`, default `http://localhost:8080`).

The product supports two user types:

- Normal users who search service providers, browse services, book appointments, manage reservations, and leave opinions after completed visits.
- Owners who manage their profile, company details, working days and hours, services, and reservations.

The UI copy should be Polish by default. The product should feel clean and practical. It may be functionally inspired by Booksy, but it must not copy Booksy branding, assets, or visual identity directly.

Prefer browser-side `fetch` to the backend base URL. Do not reintroduce MSW unless the programmer explicitly asks for offline mocks again.

When a task is broad, unclear, or asks to solve an unknown product/design/architecture problem, ask the programmer for clarification before making large decisions. This is especially important for feature boundaries, shared code limits, product behavior, and UI direction.

## Learning Loop

When the user corrects a repeated mistake or clarifies a stable preference:

1. Classify the correction as one of:
   - personal preference
   - repo rule
   - folder-specific rule
   - reusable workflow/skill
   - one-off task detail

2. Persist it in the right place:
   - personal preference -> update the nearest `AGENTS.md`
   - repo rule -> update the nearest `AGENTS.md`
   - folder-specific rule -> update or create an `AGENTS.md` in that folder
   - reusable workflow/skill -> create or update a skill
   - one-off task detail -> keep it only in the current task docs or plan

3. Briefly state what was learned and where it was saved.

4. Before finishing, verify the new instruction is reflected in future work.

## Important Files

### PRODUCT.md

Strategic product context.

Read this before making product, UX, design, or feature decisions. It defines:

- Product register: `product`.
- Primary users: normal users and owners.
- Product purpose.
- Brand personality.
- Anti-references.
- Design principles.
- Accessibility expectations.

### DESIGN.md

Starter design-system direction.

Read this before building or changing UI. It defines:

- Color direction.
- Typography direction.
- Motion direction: responsive feedback without theatrical animation.
- Visual references and anti-references.

This file is currently a seed. Re-run `impeccable document` after real UI exists to extract actual tokens and components.

### FEATURES.md

Functional product scope. Keep this file strategic and compact. Do not add detailed implementation plans, per-feature DSLs, task breakdowns, or long resolved-decision logs here.

Read this before implementing product behavior. It defines:

- Roles: normal user and owner.
- Core data models: user, opinion, reservation, service.
- MVP feature set.
- Later features.
- Normal user and owner UX requirements.
- Open product decisions.

### Feature-local docs

Detailed feature specs, implementation plans, and ADRs should usually live beside the owning slice, for example `src/features/<feature-name>/_docs/`, `src/widgets/<surface>/_docs/`, or near the route/page that owns the flow.

Use global `docs/features/` only when the programmer explicitly asks for a central planning artifact or ownership is not known yet. Treat central docs as temporary and move the essential context beside the owning slice once implementation starts.

### TECH.md

Technical architecture and stack.

Read this before implementation or architecture changes. It defines:

- Stack: TypeScript, React, TanStack Start, Vite, Tailwind CSS, shadcn/ui, Formik, Zod, Graphify.
- Feature-sliced architecture direction.
- Atomic Design and design-system API rules.
- Mock auth and role-flow expectations.
- Form and validation choices.
- Quality gates.

### graphify-out/

Knowledge graph output for the project, when present.

Before answering architecture or codebase questions:

- Read `graphify-out/GRAPH_REPORT.md` for god nodes and community structure.
- If `graphify-out/wiki/index.md` exists, navigate it instead of reading raw files first.
- For multiple-file review or investigation tasks, use Graphify first to identify relevant files and relationships before raw file reads or grep.
- For cross-module questions like "how does X relate to Y", prefer `graphify query "<question>"`, `graphify path "<A>" "<B>"`, or `graphify explain "<concept>"` over grep.
- After modifying code files in a session, run `graphify update .` to keep the graph current.

If `graphify-out/` does not exist yet, continue with normal code search and mention that graph context was unavailable.

## Local Skills

Local project skills live in `.agents/skills`.

### feature-docs-builder

Use when creating or updating feature-local specs, design notes, task plans, ADRs, implementation contracts, or AI-ready handoff documents.

Important rules:

- Read `PRODUCT.md`, `DESIGN.md`, `FEATURES.md`, and `TECH.md` before product, UX, design, or architecture decisions.
- Use this skill for docs and planning contracts; use implementation skills for code changes.
- Load the relevant reference in `.agents/skills/feature-docs-builder/references/` for page flows, feature slices, mock API capabilities, artifact contracts, and definition of done.
- For non-trivial features, keep lightweight docs near the owning slice, usually `src/features/<feature-name>/_docs/` with `spec.md`, optional `design.md`, `tasks.md`, and ADRs only for durable decisions.
- Do not default to `/docs` or `docs/features/`; use those only when the programmer explicitly asks for a central planning artifact.
- Ask the programmer before resolving open product decisions or ambiguous architecture boundaries.

### impeccable

Use for frontend design, UX shaping, visual critique, polishing, design documentation, and UI implementation guidance.

Important commands:

- `impeccable teach`: creates or refreshes product context.
- `impeccable document`: creates or refreshes design-system documentation.
- `impeccable shape`: shapes UX/UI before implementation.
- `impeccable craft`: shape then build a feature end-to-end.

### atomic-design-system

Use when creating, reviewing, or refactoring React UI components into Atomic Design.

Important rules:

- Design-system components must not expose public `className`.
- Use variants, tokens, typed props, render props, children, and compound/composable APIs.
- Keep component files small by splitting types, variants, constants, utils, tests, and exports.
- Not every component belongs in the design system. Feature/domain components may be less restrictive.

### feature-sliced-architecture

Use when placing code in `app`, `pages`, `widgets`, `features`, `entities`, or `shared`.

Important rules:

- Use Feature-Sliced Design pragmatically, not rigidly.
- Start from pages and user flows.
- Extract shared code only when reuse, ownership, or complexity justifies it.
- Ask the programmer before deciding ambiguous slice boundaries, sharing limits, or import strictness.

### connect-backend-endpoint

Use when replacing an existing MSW-backed frontend endpoint with a real Spring backend endpoint.

Important rules:

- Work one endpoint family at a time.
- Keep changes in the owning feature API slice unless reuse or architecture pressure is clear.
- Prefer browser-side `fetch` to `VITE_API_URL ?? 'http://localhost:8080'`; do not add TanStack API routes or SSR proxy routes unless explicitly requested.
- Do not add MSW handlers when migrating additional endpoints.
- Normalize backend numeric IDs to frontend string IDs in feature API adapters.
- Add narrow backend CORS and contract fixes only for the migrated endpoint family.
- Verify with frontend build/lint, Docker backend rebuild, HTTP smoke tests, and `graphify update .`.

## Architecture Defaults

Prefer this direction:

- `app`: routing, providers, app shell, TanStack Start integration.
- `pages`: route-level pages.
- `widgets`: larger composed page sections.
- `features`: user actions and product capabilities.
- `entities`: core domain concepts.
- `shared`: design-system UI, generic utilities, config, route constants, and reusable low-level helpers.
  Do not over-slice early. Single-use code can stay local until reuse or complexity makes extraction worthwhile.

## UI Defaults

- Treat `DESIGN.md` as the source of truth for UI visual direction unless the programmer explicitly overrides it.
- Build normal-user booking flows mobile-first and simple.
- Build owner management flows with more detail, but keep them scannable.
- Use shadcn/ui as the default accessible primitive base for product UI. CLI output lives in `src/components/ui/`; reusable composed UI lives in `src/components/{layout,field,feedback,filter,navigation}/`. Feature code imports from `#/components/*`. See `TECH.md` → shadcn/ui.
- Use Tailwind through tokens and variants, not arbitrary visual escape hatches in design-system APIs.
- Avoid overloaded dashboards.
- Avoid decorative charts and metrics without context.
- Labels, units, empty states, error states, and focus states matter.
