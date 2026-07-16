# Design Decisions — Ticket Management System

> Key technical and product decisions made during development, including AI-suggested vs human-approved choices.

---

## DD-01: Monorepo Layout

**Decision:** Separate `client/` and `server/` packages in one repository.

**Rationale:**
- Clear boundary between frontend and backend
- Independent `package.json` and dependency trees
- Assessment evaluates both stacks in one submission

**Alternatives considered:** Single package (rejected — mixed concerns).

**Status:** Implemented

---

## DD-02: Backend Layered Architecture

**Decision:** Controller → Service → Repository pattern.

**Rationale:**
- Business logic isolated in services (testable)
- Data access isolated in repositories
- Controllers remain thin HTTP adapters
- Aligns with assessment criteria (AC-10)

**AI role:** Scaffolded initial structure; human enforced "no logic in routes."

**Status:** Implemented

---

## DD-03: Demo Header Authentication (`x-user-id`)

**Decision:** Use `x-user-id` header with MongoDB User ObjectId for development auth.

**Rationale:**
- Fast to implement for assessment scope
- No password hashing or JWT infrastructure required
- Frontend can switch users via demo picker
- JWT explicitly deferred to backlog

**Trade-offs:**
- Not production-secure (trivial impersonation)
- `auth.validator` validates password but User model has no password field

**AI role:** Implemented middleware and AuthContext; human accepted demo scope.

**Status:** Implemented (JWT planned)

---

## DD-04: Ticket Status State Machine (Server-Enforced)

**Decision:** Centralize transitions in `statusTransitions.js`; enforce in service layer only.

**Rationale:**
- Single source of truth for allowed transitions
- Unit testable without HTTP
- 409 responses with human-readable allowed transitions
- Status cannot be changed via PUT (only PATCH /status)

**AI role:** Generated transition map and tests from spec table.

**Status:** Implemented

---

## DD-05: Joi + Mongoose Dual Validation

**Decision:** Validate at API boundary (Joi) and persist layer (Mongoose).

**Rationale:**
- Joi: request shape, query params, strip unknown fields
- Mongoose: schema integrity even if data inserted elsewhere
- Consistent error format from global handler

**Status:** Implemented

---

## DD-06: In-Memory MongoDB Fallback (Development)

**Decision:** If Atlas/local MongoDB fails in `NODE_ENV=development`, start `mongodb-memory-server`.

**Rationale:**
- Evaluators can run app without Atlas setup
- Demo users seeded with fixed ObjectIds
- Production still fails hard on DB error

**AI role:** Debugging session identified need; implemented in `db.js`.

**Status:** Implemented

---

## DD-07: Frontend Data Layer Pattern

**Decision:** Pages → Hooks → Services → API (Axios).

**Rationale:**
- Pages stay presentational
- `useApi` / `useTickets` encapsulate loading/error/retry
- Services map to REST endpoints
- No raw `fetch` in components

**Status:** Implemented

---

## DD-08: Optimistic Auth Ready (Post-Debug)

**Decision:** Set `isAuthReady = true` immediately; validate session in background.

**Rationale:** Blocking UI on `/auth/me` caused 60+ second loaders when server slow or retrying.

**Change:**
- 8s timeout on auth validation
- `skipRetry` on auth and read endpoints
- Dashboard loader only when authenticated + fetching tickets

**AI role:** Root-cause analysis + fix after user reported infinite loader.

**Status:** Implemented

---

## DD-09: Client-Side Dashboard Statistics

**Decision:** Dashboard fetches `GET /api/tickets?limit=100` and aggregates stats in browser.

**Rationale:**
- `GET /api/dashboard/stats` stub returns 501
- Sufficient for assessment demo volume
- Avoids scope creep implementing stats API

**Trade-off:** Inaccurate if ticket count > 100; not suitable for production scale.

**Status:** Implemented (stats API planned)

---

## DD-10: MUI + Jira-Inspired Theme

**Decision:** Material UI 6 with custom theme (primary `#0052CC`, Atlassian-like palette).

**Rationale:**
- Rapid professional UI
- Responsive breakpoints built-in
- Assessment mentions Jira-style UX goal

**AI role:** Theme and component styling generated from UI improvement prompt.

**Status:** Implemented

---

## DD-11: Fixed AppBar for Mobile Navigation

**Decision:** Change Navbar from `position: sticky` to `position: fixed` with z-index above drawer modal.

**Rationale:** Hamburger menu was unclickable — backdrop covered sticky AppBar.

**AI role:** Diagnosed z-index and flex layout issue; minimal Navbar + AppLayout fix.

**Status:** Implemented

---

## DD-12: API Retry with Selective Skip

**Decision:** Axios retry interceptor (3 attempts, exponential backoff) with `skipRetry` on GET reads and auth calls.

**Rationale:**
- Improves resilience for transient 5xx
- Read retries caused long waits on permanent failures
- Auth retries delayed `isAuthReady`

**Status:** Implemented

---

## DD-13: Stub Endpoints for Future Features

**Decision:** Expose register, login, agents, dashboard stats routes returning **501 Not implemented**.

**Rationale:**
- Documents planned API surface
- Frontend can reference routes without half-implementation
- Clear separation from working ticket flows

**Status:** Implemented as stubs

---

## DD-14: Integration Tests with Memory Server

**Decision:** Jest + Supertest + mongodb-memory-server; no external DB for tests.

**Rationale:**
- Reproducible CI-ready tests (when CI added)
- Covers core ticket flows per acceptance criteria
- `x-user-id` helper for auth in tests

**Gap:** GET by ID, comments list, auth/me not yet tested.

**Status:** Implemented (partial coverage)

---

## DD-15: Documentation-First for AI Evaluation

**Decision:** Create structured `docs/` folder reflecting **current** implementation.

**Rationale:**
- AI evaluation platform scores architecture evidence and workflow documentation
- Honest documentation of stubs and limitations preferred over aspirational specs

**Status:** Implemented (Steps 1–13 complete)

---

## Decision Log Summary

| ID | Topic | Status |
|----|-------|--------|
| DD-01 | Monorepo | Done |
| DD-02 | Layered backend | Done |
| DD-03 | Demo auth | Done (JWT later) |
| DD-04 | State machine | Done |
| DD-05 | Dual validation | Done |
| DD-06 | Dev DB fallback | Done |
| DD-07 | Frontend layers | Done |
| DD-08 | Optimistic auth ready | Done |
| DD-09 | Client dashboard stats | Done |
| DD-10 | MUI theme | Done |
| DD-11 | Fixed AppBar | Done |
| DD-12 | Selective retry | Done |
| DD-13 | 501 stubs | Done |
| DD-14 | Memory server tests | Done |
| DD-15 | docs/ folder | Done |
| ADR | Formal ADR records | Done (14 ADRs) |

---

## Related Documents

- [ADR.md](./ADR.md) — Technology choice records (Step 13)
- [AI_WORKFLOW.md](./AI_WORKFLOW.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md) (Step 4)
