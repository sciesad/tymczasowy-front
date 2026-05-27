# Graph Report - tymczasowy-front  (2026-05-27)

## Corpus Check
- 128 files · ~47,743 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 405 nodes · 454 edges · 18 communities detected
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 61 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 22|Community 22]]

## God Nodes (most connected - your core abstractions)
1. `readMockJson()` - 26 edges
2. `writeMockJson()` - 11 edges
3. `Booksy Clone Product` - 11 edges
4. `ensureApiReady()` - 9 edges
5. `buildAvailability()` - 8 edges
6. `ensureMockWorker()` - 8 edges
7. `Seed Design System` - 8 edges
8. `MSW Mock API` - 8 edges
9. `Frontend Tech Stack` - 6 edges
10. `handleRequest()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Mocked Data Should Feel Real` --semantically_similar_to--> `MSW Mock API`  [INFERRED] [semantically similar]
  PRODUCT.md → TECH.md
- `setUsers()` --calls--> `writeMockJson()`  [INFERRED]
  src\features\owner-profile\api\owner-profile.handlers.ts → src\shared\api\mock\storage.ts
- `getServices()` --calls--> `readMockJson()`  [INFERRED]
  src\features\provider-search\api\provider-search.handlers.ts → src\shared\api\mock\storage.ts
- `getOpinions()` --calls--> `readMockJson()`  [INFERRED]
  src\features\provider-search\api\provider-search.handlers.ts → src\shared\api\mock\storage.ts
- `getServices()` --calls--> `readMockJson()`  [INFERRED]
  src\features\service-management\api\service-management.handlers.ts → src\shared\api\mock\storage.ts

## Hyperedges (group relationships)
- **Booking MVP Flow** — service_discovery_filters, calendar_availability_endpoint, reservation_status_lifecycle, normal_user_role [EXTRACTED 1.00]
- **Owner Management Flow** — owner_role, core_models, crudl_contracts, mock_auth_roles [EXTRACTED 1.00]

## Communities

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (34): getSessions(), getUsers(), setSessions(), setUsers(), currentUser(), getReservations(), getServices(), getSessions() (+26 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (36): Repo Agent Rules, Ask Programmer Before Broad Decisions, Atomic Design Direction, Baseline Accessibility Standard, Booking Blue Accent, Booking First Principle, Booksy Inspiration Boundary, Calendar Availability Endpoint (+28 more)

### Community 2 - "Community 2"
Cohesion: 0.12
Nodes (19): ensureApiReady(), getOwnerProfile(), getSessionId(), normalizeOwnerProfileError(), normalizeOwnerProfileResponse(), requestJson(), updateOwnerProfile(), cleanParams() (+11 more)

### Community 3 - "Community 3"
Cohesion: 0.16
Nodes (16): buildAvailability(), computeEndTime(), daysInMonth(), formatMinutes(), isoDate(), minutesToTime(), nowMinutes(), pad() (+8 more)

### Community 4 - "Community 4"
Cohesion: 0.17
Nodes (13): clearSessionId(), getCurrentSession(), getSessionId(), login(), logout(), normalizeAuthError(), normalizeAuthSuccess(), normalizePublicUser() (+5 more)

### Community 5 - "Community 5"
Cohesion: 0.18
Nodes (8): getOpinions(), getServices(), getUsers(), normalize(), ownerSearchText(), publicOwners(), toResult(), buildOpinionSummary()

### Community 6 - "Community 6"
Cohesion: 0.26
Nodes (9): currentUser(), getOpinions(), getServices(), getSessions(), getUsers(), profileError(), requireOwner(), setUsers() (+1 more)

### Community 7 - "Community 7"
Cohesion: 0.27
Nodes (8): createReservation(), fetchBookingContext(), getSessionId(), normalizeBookingError(), normalizeOwner(), normalizeReservation(), normalizeService(), requestJson()

### Community 8 - "Community 8"
Cohesion: 0.33
Nodes (10): createOpinion(), getOwnerOpinions(), getSessionId(), normalizeOpinionError(), normalizeOpinionItem(), normalizeOpinionMutationResponse(), normalizeOwnerOpinionsResponse(), normalizeViewer() (+2 more)

### Community 9 - "Community 9"
Cohesion: 0.33
Nodes (6): createService(), getSessionId(), normalizeService(), normalizeServiceError(), requestJson(), updateService()

### Community 10 - "Community 10"
Cohesion: 0.33
Nodes (7): currentUser(), getServices(), getSessions(), getUsers(), requireOwner(), serviceError(), setServices()

### Community 11 - "Community 11"
Cohesion: 0.62
Nodes (6): getResponse(), handleRequest(), resolveMainClient(), respondWithMock(), sendToClient(), serializeRequest()

### Community 13 - "Community 13"
Cohesion: 0.38
Nodes (4): getReservationManagementMessage(), isReservationManagementError(), handleStatusChange(), loadReservations()

### Community 17 - "Community 17"
Cohesion: 0.83
Nodes (3): getAuthFieldErrors(), getAuthMessage(), isAuthError()

### Community 18 - "Community 18"
Cohesion: 0.83
Nodes (3): getBookingErrorCode(), getBookingMessage(), isReservationError()

### Community 19 - "Community 19"
Cohesion: 0.83
Nodes (3): getOpinionFieldErrors(), getOpinionMessage(), isOpinionError()

### Community 20 - "Community 20"
Cohesion: 0.83
Nodes (3): getOwnerProfileFieldErrors(), getOwnerProfileMessage(), isOwnerProfileError()

### Community 22 - "Community 22"
Cohesion: 0.83
Nodes (3): getServiceFieldErrors(), getServiceMessage(), isServiceError()

## Knowledge Gaps
- **8 isolated node(s):** `Warm Sans Typography`, `State-only Motion`, `Flat-by-default Elevation`, `TanStack Start Routing`, `Atomic Design Direction` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `readMockJson()` connect `Community 0` to `Community 10`, `Community 5`, `Community 6`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Why does `ensureApiReady()` connect `Community 2` to `Community 8`, `Community 9`, `Community 4`, `Community 7`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Why does `requestJson()` connect `Community 4` to `Community 2`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Are the 24 inferred relationships involving `readMockJson()` (e.g. with `getUsers()` and `getSessions()`) actually correct?**
  _`readMockJson()` has 24 INFERRED edges - model-reasoned connections that need verification._
- **Are the 9 inferred relationships involving `writeMockJson()` (e.g. with `setUsers()` and `setSessions()`) actually correct?**
  _`writeMockJson()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 8 inferred relationships involving `ensureApiReady()` (e.g. with `requestJson()` and `requestJson()`) actually correct?**
  _`ensureApiReady()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Warm Sans Typography`, `State-only Motion`, `Flat-by-default Elevation` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._