# Graph Report - booksy-clone  (2026-05-23)

## Corpus Check
- 56 files · ~28,460 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 176 nodes · 181 edges · 8 communities detected
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]

## God Nodes (most connected - your core abstractions)
1. `Booksy Clone Product` - 11 edges
2. `readMockJson()` - 9 edges
3. `Seed Design System` - 8 edges
4. `MSW Mock API` - 8 edges
5. `Frontend Tech Stack` - 6 edges
6. `handleRequest()` - 5 edges
7. `getResponse()` - 5 edges
8. `writeMockJson()` - 5 edges
9. `logout()` - 4 edges
10. `currentUser()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Mocked Data Should Feel Real` --semantically_similar_to--> `MSW Mock API`  [INFERRED] [semantically similar]
  PRODUCT.md → TECH.md
- `getServices()` --calls--> `readMockJson()`  [INFERRED]
  src\features\provider-search\api\provider-search.handlers.ts → src\shared\api\mock\storage.ts
- `Booking First Principle` --semantically_similar_to--> `Praktyczny Terminarz North Star`  [INFERRED] [semantically similar]
  PRODUCT.md → DESIGN.md
- `requestJson()` --calls--> `ensureMockWorker()`  [INFERRED]
  src\features\auth\api\auth.api.ts → src\shared\api\mock\browser.ts
- `getUsers()` --calls--> `readMockJson()`  [INFERRED]
  src\features\auth\api\auth.handlers.ts → src\shared\api\mock\storage.ts

## Hyperedges (group relationships)
- **Booking MVP Flow** — service_discovery_filters, calendar_availability_endpoint, reservation_status_lifecycle, normal_user_role [EXTRACTED 1.00]
- **Owner Management Flow** — owner_role, core_models, crudl_contracts, mock_auth_roles [EXTRACTED 1.00]

## Communities

### Community 0 - "Community 0"
Cohesion: 0.08
Nodes (36): Repo Agent Rules, Ask Programmer Before Broad Decisions, Atomic Design Direction, Baseline Accessibility Standard, Booking Blue Accent, Booking First Principle, Booksy Inspiration Boundary, Calendar Availability Endpoint (+28 more)

### Community 1 - "Community 1"
Cohesion: 0.15
Nodes (14): getSessions(), getUsers(), setSessions(), setUsers(), currentUser(), getServices(), getSessions(), getUsers() (+6 more)

### Community 2 - "Community 2"
Cohesion: 0.14
Nodes (10): clearSessionId(), getCurrentSession(), getSessionId(), login(), logout(), register(), requestJson(), setSessionId() (+2 more)

### Community 3 - "Community 3"
Cohesion: 0.2
Nodes (5): cleanParams(), searchProviders(), getSessionId(), requestJson(), ensureMockWorker()

### Community 4 - "Community 4"
Cohesion: 0.24
Nodes (7): getServices(), getUsers(), normalize(), opinionSummary(), ownerSearchText(), publicOwners(), toResult()

### Community 5 - "Community 5"
Cohesion: 0.62
Nodes (6): getResponse(), handleRequest(), resolveMainClient(), respondWithMock(), sendToClient(), serializeRequest()

### Community 8 - "Community 8"
Cohesion: 0.83
Nodes (3): getAuthFieldErrors(), getAuthMessage(), isAuthError()

### Community 9 - "Community 9"
Cohesion: 0.83
Nodes (3): getServiceFieldErrors(), getServiceMessage(), isServiceError()

## Knowledge Gaps
- **8 isolated node(s):** `Warm Sans Typography`, `State-only Motion`, `Flat-by-default Elevation`, `TanStack Start Routing`, `Atomic Design Direction` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `readMockJson()` connect `Community 1` to `Community 4`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Why does `ensureMockWorker()` connect `Community 3` to `Community 2`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `readMockJson()` (e.g. with `getUsers()` and `getSessions()`) actually correct?**
  _`readMockJson()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Warm Sans Typography`, `State-only Motion`, `Flat-by-default Elevation` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.14 - nodes in this community are weakly interconnected._