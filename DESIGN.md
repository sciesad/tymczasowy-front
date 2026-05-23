---
name: Booksy Clone
description: Design direction for a clean, practical, Polish booking UI.
version: 1
source: product-and-feature-docs
colors:
  background: "oklch(0.985 0.006 255)"
  foreground: "oklch(0.21 0.018 255)"
  card: "oklch(1 0.002 255)"
  primary: "oklch(0.58 0.19 252)"
  primaryForeground: "oklch(0.985 0.004 255)"
  secondary: "oklch(0.94 0.018 252)"
  secondaryForeground: "oklch(0.28 0.04 252)"
  muted: "oklch(0.95 0.012 255)"
  mutedForeground: "oklch(0.48 0.02 255)"
  accent: "oklch(0.92 0.04 252)"
  border: "oklch(0.88 0.014 255)"
  destructive: "oklch(0.57 0.22 27)"
typography:
  fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
  body: "16px / 1.6"
  label: "14px / 1.4, 600"
  title: "18-24px / 1.25, 700"
  pageTitle: "28-40px / 1.15, 800"
radii:
  base: "10px"
  small: "6px"
  medium: "8px"
  large: "10px"
motion:
  duration: "160ms"
  easing: "ease"
---

# Design System: Booksy Clone

## 1. Overview

**Creative North Star: "Praktyczny terminarz"**

The product is a simple school-project booking app inspired by familiar Booksy workflows, not by Booksy branding. The UI should feel like a practical Polish appointment tool: clean, obvious, and quick to scan. A reviewer should immediately understand how to search for a provider, inspect services, pick a time, manage reservations, and see the owner-side management flow.

This document is intentionally design-led. It should guide future implementation instead of merely documenting the generated starter screen.

### Product Mood

- Clean, practical, and familiar.
- Polish UI copy by default.
- Booking-first: search, compare, reserve, manage.
- Normal-user flows are mobile-first and simple.
- Owner flows can be denser, but must remain readable and form-first.
- No marketing landing-page feel, decorative dashboards, or production-scale SaaS language.

### Core UI Principle

Use a restrained **60-30-10** balance:

- **60% App Canvas:** light, calm page background.
- **30% Service Surface:** white or lightly blue-tinted grouped areas, cards, tables, forms.
- **10% Booking Blue:** actions, selected filters, focus, active state, availability, and important status emphasis.

## 2. Colors

The palette should feel adjacent to the booking category through blue action language, but it must not copy Booksy exact brand colors, assets, icons, or layouts.

### Main Tokens

| Token | Value | Use |
| --- | --- | --- |
| `background` | `oklch(0.985 0.006 255)` | Page canvas, calm 60% base. |
| `foreground` | `oklch(0.21 0.018 255)` | Main text, labels, headings. |
| `card` | `oklch(1 0.002 255)` | Cards, forms, profile blocks, list rows. |
| `primary` | `oklch(0.58 0.19 252)` | Main actions, selected state, links, focus, available slots. |
| `primaryForeground` | `oklch(0.985 0.004 255)` | Text/icons on primary. |
| `secondary` | `oklch(0.94 0.018 252)` | Quiet grouped surfaces and neutral hover states. |
| `secondaryForeground` | `oklch(0.28 0.04 252)` | Text on secondary surfaces. |
| `muted` | `oklch(0.95 0.012 255)` | Empty states, metadata backgrounds, disabled surfaces. |
| `mutedForeground` | `oklch(0.48 0.02 255)` | Helper text, metadata, secondary labels. |
| `accent` | `oklch(0.92 0.04 252)` | Active chips, low-emphasis selected state. |
| `border` | `oklch(0.88 0.014 255)` | Inputs, rows, cards, tables, separators. |
| `destructive` | `oklch(0.57 0.22 27)` | Delete, cancel, validation errors. |

### Semantic Color Rules

- **Primary blue:** reserve for clear action or selected state. Do not wash whole sections in blue.
- **Status colors:** use label + shape + color, not color alone.
- **Availability:** available calendar slots can use primary/blue accents; busy slots are omitted by data and should not be designed as blocked cells unless a feature later needs that.
- **Opinions:** ratings may use a warm amber accent sparingly, but rating summaries must stay readable and not become decorative.
- **Owner management:** use neutral structure, not intense colors, so tables and forms stay calm.

## 3. Typography

Use **Manrope** across the product. It is warm enough for consumer booking flows and precise enough for owner management screens.

### Type Scale

| Role | Size / Weight | Use |
| --- | --- | --- |
| Page title | `28-40px`, `800` | Search page, owner profile name, management page titles. |
| Section heading | `20-24px`, `700` | Profile sections, service groups, reservation lists. |
| Item title | `16-18px`, `700` | Provider names, service titles, reservation rows. |
| Body | `16px`, `400-500` | Descriptions, helper text, normal content. |
| Label | `14px`, `600` | Form labels, filters, statuses, metadata. |
| Small metadata | `12-13px`, `500-600` | Dates, durations, secondary tags. |

### Copy Rules

- UI copy is Polish-first: short labels, clear verbs, no marketing fluff.
- Buttons should say the action: `Zarezerwuj`, `Zapisz`, `Anuluj`, `Edytuj`, `Dodaj usługę`.
- Error text should explain the fix: `Podaj poprawny adres e-mail`, `Wybierz termin wizyty`.
- Empty states should point to the next practical action, not describe the product.

## 4. Elevation

The interface is flat by default. Structure comes from spacing, borders, subtle surface shifts, and clear typography.

### Elevation Rules

- Cards, list rows, forms, and tables use borders and background, not heavy shadows.
- Shadows are allowed for dropdowns, popovers, dialogs, and floating menus.
- Avoid nested cards. A page section is a layout area, not a card inside another card.
- Corners are soft but practical: usually `6-10px`, never pill-like unless it is a chip.

## 5. Components

The app should use shadcn/ui primitives as the accessible base, then compose domain components around booking features. Core design-system components should use typed variants and tokens, not public `className` escape hatches.

### Atoms

- **Button:** variants `primary`, `secondary`, `ghost`, `destructive`; sizes `sm`, `md`, `lg`; icon support through lucide.
- **Input / Textarea / Select:** visible label, placeholder, helper/error text, focus ring using `primary`.
- **Badge:** statuses and metadata, always understandable without color alone.
- **Avatar:** owner/user photo from `photo_url`; stable initials fallback.
- **Rating:** compact average and count display; stars can be used, but avoid large decorative rating blocks.
- **Spinner / Skeleton:** simple loading states for mock API delay.

### Molecules

- **Search field:** text input with search icon, clear action, loading state.
- **Filter chip group:** category, city, owner, active filters, reset action.
- **Service metadata row:** category, duration in 30-minute multiples, provider/city context.
- **Reservation status badge:** `Do akceptacji`, `Zaakceptowana`, `Zakończona`.
- **Calendar slot:** stable size, touch-friendly, selected/available/disabled states.
- **Form field:** label, control, helper, error, disabled state.

### Organisms

- **Provider result list:** scannable provider/service cards or rows with city, category, rating, sample services, and a direct profile/booking action.
- **Owner profile header:** company name, owner name, photo/avatar, city, address, working days/hours, rating summary.
- **Service list:** public service browsing and owner service management should share service display language, but not management controls.
- **Booking availability picker:** month context, available dates/times, selected slot summary, confirmation action.
- **Reservation list/table:** normal users see own reservations; owners see incoming service reservations.
- **Opinion list:** rating summary, comments, empty state, create/edit opinion entry point when allowed.
- **Owner service editor:** Formik/Zod-backed form for title, description, category, duration, and future price if confirmed.

### Templates

- **Public search template:** search bar, filters, sorting, paginated results, empty/error/loading states.
- **Owner profile template:** profile header, service preview/list, opinions, booking CTA.
- **Booking template:** service summary, calendar availability, selected slot, confirmation.
- **Normal user account template:** reservations first, profile secondary.
- **Owner management template:** left/top navigation, dense but calm lists/forms for profile, services, reservations.

### Feature-Specific Design Notes

- **Auth:** split normal and owner registration clearly. Owner-only fields appear only after selecting owner account type. Avoid implying real security.
- **Provider search:** search and filters are the first visual priority. Result cards need enough data to decide, not every possible detail.
- **Owner profile:** public profile should feel trustworthy and booking-oriented. Services and opinions should be visible without deep navigation.
- **Booking:** selected slot and confirmation summary must be very clear on mobile.
- **Reservation management:** status and next action are the row anchors. Completed visits enable opinions; upcoming visits enable cancel/modify where allowed.
- **Service management:** owner forms should be compact and practical. Use tables/lists over decorative grids when managing multiple services.
- **Opinions:** creation is gated by completed reservations; UI should explain lack of eligibility plainly.

## 6. Do's and Don'ts

### Do

- Use Polish UI copy by default.
- Make search, filters, owner profile, service browsing, and reservation the clearest path.
- Keep normal-user booking mobile-first and owner tools scannable.
- Use blue only where it communicates action, selection, focus, or important state.
- Include loading, empty, error, disabled, hover, focus, selected, and success states.
- Use labels, units, dates, statuses, and validation messages that a school-project reviewer can verify quickly.
- Keep mocked data realistic enough to demonstrate CRUDL, search, booking, and opinions.

### Don't

- Do not copy Booksy branding, exact colors, icons, images, layout, or marketing identity.
- Do not build a decorative landing page before the actual app experience.
- Do not add fancy page animations, gradient text, glassmorphism, or ornamental dashboards.
- Do not hide core booking actions behind clever navigation.
- Do not overbuild for production scale, payment, notifications, real auth, or backend infrastructure.
- Do not use charts or metrics unless they directly help the booking or owner-management workflow.
