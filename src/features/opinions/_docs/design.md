# Opinions Design

## Summary

Opinions owns opinion creation/editing rules and opinion display support where the behavior is tied to completed reservations. Public display can be embedded in owner profile, while create/edit actions remain in the opinions feature.

## Ownership

- Route/page: owner profile or reservation history can host opinion entry points.
- Feature slice: `src/features/opinions` owns create/edit opinion UI, opinion schemas, and eligibility checks.
- Entities: `opinion` should hold opinion type, rating helpers, and summary helpers when reused by search and owner profile.
- Mock API/MSW: opinion handlers own CRUDL behavior and completed-appointment eligibility.
- Shared UI: rating display/input can move to shared UI after reuse exists across owner profile, search, and opinion form.

## Data Model

Opinion:

- `id`
- `rate`: 1-5
- `user_id`: owner user id being reviewed, matching the existing model note
- `author_user_id`: normal user id who wrote it, recommended for mock behavior even if not in the initial shorthand model
- `comment`

Eligibility data:

- current normal user id
- owner id
- reservations where `status: done`
- services owned by that owner

The original model lists `user_id` as the owner target. Implementation should add a separate author id in mock data to enforce ownership of edits.

## Mock Endpoint Contract

Suggested endpoints:

- `GET /owners/:owner_id/opinions`
- `POST /opinions`
- `PATCH /opinions/:opinion_id`
- `DELETE /opinions/:opinion_id` if CRUDL completeness requires deletion

Create payload:

```ts
type CreateOpinionPayload = {
  owner_user_id: string
  rate: number
  comment: string
}
```

Handler must verify current user is normal and has at least one `done` reservation with a service owned by `owner_user_id`.

## Flow

1. User views owner profile or completed reservation.
2. UI checks whether current normal user is eligible to review.
3. Eligible user opens opinion form.
4. Form validates rating/comment.
5. MSW verifies completed-appointment rule and writes opinion.
6. Owner opinion list and summary update.

## Role Behavior

- Normal user: can create/edit own opinions if eligibility passes.
- Owner: can view opinions but cannot create self-opinions.
- Unauthenticated: can view public opinions but cannot create/edit.

## UI States

- Loading: opinion list or eligibility check pending.
- Empty: no opinions yet.
- Error: failed load/save or eligibility rejection.
- Disabled: submit disabled while pending or when user is ineligible.
- Success: opinion saved/updated feedback.

## Verification

- Typecheck: run `npm run build`.
- Tests: rating schema, eligibility helper, and MSW handler behavior when test setup exists.
- Manual browser checks: owner with opinions, no opinions, eligible create, ineligible create, edit own opinion.
- MSW/mock API checks: no done reservation, wrong owner, owner current user, edit another user's opinion.

