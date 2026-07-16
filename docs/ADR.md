# Architecture Decision Records (ADR)

> Formal record of significant architectural decisions for the Ticket Management System.  
> For implementation notes and AI-assisted fixes, see [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md).

---

## ADR Index

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| [ADR-001](#adr-001-monorepo-layout) | Monorepo layout | Accepted | 2026 |
| [ADR-002](#adr-002-backend-stack) | Backend stack (Node.js, Express, MongoDB) | Accepted | 2026 |
| [ADR-003](#adr-003-layered-backend-architecture) | Layered backend architecture | Accepted | 2026 |
| [ADR-004](#adr-004-demo-header-authentication) | Demo header authentication | Accepted | 2026 |
| [ADR-005](#adr-005-server-enforced-status-state-machine) | Server-enforced status state machine | Accepted | 2026 |
| [ADR-006](#adr-006-dual-validation-joi--mongoose) | Dual validation (Joi + Mongoose) | Accepted | 2026 |
| [ADR-007](#adr-007-frontend-stack) | Frontend stack (React, Vite, MUI) | Accepted | 2026 |
| [ADR-008](#adr-008-frontend-data-layer-pattern) | Frontend data layer pattern | Accepted | 2026 |
| [ADR-009](#adr-009-development-database-fallback) | Development database fallback | Accepted | 2026 |
| [ADR-010](#adr-010-api-retry-strategy) | API retry strategy | Accepted | 2026 |
| [ADR-011](#adr-011-integration-test-strategy) | Integration test strategy | Accepted | 2026 |
| [ADR-012](#adr-012-stub-endpoints-for-future-apis) | Stub endpoints for future APIs | Accepted | 2026 |
| [ADR-013](#adr-013-client-side-dashboard-aggregation) | Client-side dashboard aggregation | Accepted | 2026 |
| [ADR-014](#adr-014-optimistic-auth-initialization) | Optimistic auth initialization | Accepted | 2026 |

---

## ADR-001: Monorepo Layout

**Status:** Accepted

### Context

The project delivers a full-stack ticket management application with separate frontend and backend runtimes. The assessment evaluates both stacks in a single submission.

### Decision

Use a **monorepo** with two independent packages:

```
Ticket-Management-system/
├── client/    # React SPA (Vite)
└── server/    # Express API
```

Each package has its own `package.json`, dependencies, and scripts.

### Consequences

**Positive**
- Single repository for reviewers and CI
- Clear separation of concerns between UI and API
- Independent versioning of client and server dependencies

**Negative**
- No shared TypeScript types package (not required for current scope)
- Two install steps for local development

---

## ADR-002: Backend Stack

**Status:** Accepted

### Context

The API must support CRUD operations, role-based access, validation, and integration tests without heavy infrastructure.

### Decision

| Layer | Choice |
|-------|--------|
| Runtime | Node.js 18+ |
| Framework | Express 4 |
| ODM | Mongoose 8 |
| Validation | Joi 17 |
| Logging | Winston 3 |
| Security | Helmet, CORS, express-rate-limit (production) |

### Alternatives Considered

| Option | Rejected Because |
|--------|------------------|
| NestJS | Higher boilerplate for assessment scope |
| PostgreSQL + Prisma | Spec and existing code target MongoDB |
| Fastify | Express aligns with assessment examples |

### Consequences

**Positive**
- Mature ecosystem; matches spec examples
- Mongoose schemas enforce enums and references
- Winston provides structured production logging

**Negative**
- No built-in DI framework (manual wiring in routes)
- MongoDB lacks relational constraints at DB level

---

## ADR-003: Layered Backend Architecture

**Status:** Accepted

### Context

Business logic must not live in route handlers. The assessment criteria (AC-10) require Controller → Service → Repository separation.

### Decision

```
Routes → Middleware → Controller → Service → Repository → Model
```

| Layer | Responsibility |
|-------|----------------|
| **Controller** | Parse HTTP input, call service, format JSON response |
| **Service** | Business rules, access control, state machine |
| **Repository** | Mongoose queries only |

Controllers use `asyncHandler`; services throw `ApiError`; global `errorHandler` formats responses.

### Consequences

**Positive**
- Services unit-testable without HTTP
- Repositories swappable for testing
- Consistent error contract across endpoints

**Negative**
- More files per feature than a minimal Express app
- Some duplication between service access checks (`canAccessTicket`)

---

## ADR-004: Demo Header Authentication

**Status:** Accepted (JWT deferred)

### Context

Full authentication (register, login, JWT, password hashing) is out of scope for the current milestone. The API still requires an authenticated user identity for ticket operations.

### Decision

Authenticate via **`x-user-id` header** containing a valid MongoDB User ObjectId:

1. `authenticate` middleware validates header and loads `req.user`
2. Frontend `AuthContext` persists user in `localStorage` and attaches header via Axios
3. Development seeds demo users with fixed ObjectIds
4. `POST /auth/register` and `POST /auth/login` return **501** until JWT is implemented

### Alternatives Considered

| Option | Rejected Because |
|--------|------------------|
| JWT from day one | Scope creep; password field not on User model |
| Session cookies | Requires session store and CORS cookie config |
| No auth | Violates spec and access control requirements |

### Consequences

**Positive**
- Fast to implement and demo role switching
- Easy to test with Supertest (`x-user-id` header)
- Clear migration path to JWT (replace middleware)

**Negative**
- **Not production-secure** — any client can impersonate any user ID
- Must not deploy publicly without replacing auth

---

## ADR-005: Server-Enforced Status State Machine

**Status:** Accepted

### Context

Ticket status follows a strict workflow defined in the spec. Invalid transitions must return **409 Conflict** with actionable error messages.

### Decision

1. Define `ALLOWED_TRANSITIONS` in `server/src/utils/statusTransitions.js` (single source of truth)
2. Enforce in `ticket.service.updateStatus()` only — not in routes or repositories
3. Expose status changes via **`PATCH /api/tickets/:id/status`** (agent/admin only)
4. Exclude `status` from `PUT /api/tickets/:id` update schema
5. Mirror transitions in `client/src/utils/constants.js` for UI buttons only (advisory)

### Consequences

**Positive**
- Authoritative server enforcement prevents bypass
- Unit tests cover all valid/invalid transitions
- 409 messages list allowed next states

**Negative**
- Frontend and server transition maps must stay in sync manually
- No audit trail of status history (future enhancement)

---

## ADR-006: Dual Validation (Joi + Mongoose)

**Status:** Accepted

### Context

Input must be validated at the API boundary and again at persistence to guard against invalid data regardless of entry point.

### Decision

| Layer | Tool | Scope |
|-------|------|-------|
| HTTP request | Joi (`validators/`) | Body, query, params; strip unknown fields |
| Database | Mongoose (`models/`) | Schema types, enums, min/max, required |

Validation errors map to **400** via global error handler.

### Consequences

**Positive**
- Defense in depth
- Joi provides clear field-level error arrays for API consumers
- Mongoose protects against direct DB inserts in scripts

**Negative**
- Some rules duplicated (e.g., enum values in Joi and Mongoose)
- `enums.js` is a third place enums are defined

---

## ADR-007: Frontend Stack

**Status:** Accepted

### Context

The UI must be responsive, professional, and support forms, tables, and role-based views with minimal custom CSS.

### Decision

| Layer | Choice |
|-------|--------|
| Framework | React 18 |
| Build | Vite 6 |
| Routing | React Router 7 |
| UI | Material UI 6 |
| Forms | React Hook Form 7 |
| HTTP | Axios 1 |

Theme: Jira-inspired palette (`#0052CC` primary) in `client/src/theme/theme.js`.

### Alternatives Considered

| Option | Rejected Because |
|--------|------------------|
| Next.js | SPA sufficient; no SSR requirement |
| Tailwind only | Slower to build data-dense tables and forms |
| Redux | Context + hooks adequate for app size |

### Consequences

**Positive**
- Rapid development of responsive layouts
- Built-in accessibility patterns from MUI
- Vite HMR for fast local iteration

**Negative**
- Large bundle size (~633 KB minified)
- MUI customization learning curve

---

## ADR-008: Frontend Data Layer Pattern

**Status:** Accepted

### Context

Pages should not contain raw API calls or duplicate loading/error state logic.

### Decision

```
Pages → Hooks → Services → api/axios
```

| Layer | Examples |
|-------|----------|
| **Pages** | `DashboardPage`, `TicketListPage` — compose components |
| **Hooks** | `useApi`, `useTickets`, `useTicketFilters` — state + side effects |
| **Services** | `ticketService`, `userService` — endpoint mapping |
| **API** | Axios instance, retry, error normalization |

Contexts (`AuthContext`, `ToastContext`) provide cross-cutting session and notifications.

### Consequences

**Positive**
- Reusable fetch/mutation patterns
- Single Axios instance with shared interceptors
- Pages remain readable and testable in isolation

**Negative**
- No frontend test suite yet
- Hook proliferation as features grow

---

## ADR-009: Development Database Fallback

**Status:** Accepted

### Context

Developers and evaluators may not have MongoDB Atlas configured (network, credentials, IP whitelist). The server should remain usable in development.

### Decision

In `server/src/config/db.js`:

1. Attempt connection to `MONGODB_URI` (Atlas or local)
2. On failure: if `NODE_ENV === development`, start **mongodb-memory-server**
3. On failure: if production/test (non-dev), **exit process**

Seed demo users after successful connection in development.

### Consequences

**Positive**
- App runs without external database setup
- Tests use same in-memory pattern
- Production fails fast on misconfiguration

**Negative**
- Dev data is ephemeral when using memory server
- Risk of confusion if dev thinks Atlas data persists

---

## ADR-010: API Retry Strategy

**Status:** Accepted

### Context

Transient network and server errors (5xx, timeouts) should retry automatically. Permanent errors and auth calls should fail fast.

### Decision

Axios response interceptor in `client/src/api/retry.js`:

| Setting | Value |
|---------|-------|
| Max retries | 3 |
| Initial delay | 1s |
| Backoff | Exponential (×2) |
| Retryable | 408, 429, 5xx, network errors |

**Opt-out:** `skipRetry: true` on auth calls and selected GET reads to avoid long UI blocks.

Errors normalized to `ApiError` with `isRetryable` flag for UI retry buttons.

### Consequences

**Positive**
- Improved resilience on flaky connections
- User-triggered retry via `ErrorAlert` for exhausted retries

**Negative**
- Retries can mask persistent server issues briefly
- Must carefully opt out sensitive/idempotent-unsafe calls

---

## ADR-011: Integration Test Strategy

**Status:** Accepted

### Context

Acceptance criteria require a passing integration test suite (`cd server && npm test`) without external database dependencies.

### Decision

| Tool | Purpose |
|------|---------|
| Jest | Test runner |
| Supertest | HTTP assertions against Express app |
| mongodb-memory-server | Isolated database per test run |

Coverage focus:
- Status state machine (unit)
- Ticket CRUD, status transitions, comments, search/filter (integration)
- Health check and 404 handling

No frontend tests in current scope.

### Consequences

**Positive**
- Reproducible tests for CI (when added)
- No Atlas dependency in test pipeline

**Negative**
- Partial API coverage (e.g., `GET /auth/me`, `GET /comments` gaps)
- No E2E browser tests

---

## ADR-012: Stub Endpoints for Future APIs

**Status:** Accepted

### Context

The spec and README document endpoints not yet implemented: register, login, agents list, dashboard stats.

### Decision

Expose routes that return **501 Not Implemented** with a consistent JSON body:

```json
{ "success": false, "message": "Not implemented" }
```

Implemented in controllers/services without partial business logic.

### Consequences

**Positive**
- API surface documented and discoverable
- Frontend can reference routes without silent failures
- Clear boundary between working and planned features

**Negative**
- Consumers must handle 501 explicitly
- Risk of confusion if docs don't mark status clearly

---

## ADR-013: Client-Side Dashboard Aggregation

**Status:** Accepted

### Context

`GET /api/dashboard/stats` is stubbed (501). The dashboard still needs ticket counts and recent tickets.

### Decision

`useDashboardTickets` fetches `GET /api/tickets?limit=100` and computes stats in the browser (`DashboardPage`).

### Alternatives Considered

| Option | Rejected Because |
|--------|------------------|
| Implement stats API now | Scope creep for assessment milestone |
| Remove dashboard | Poor UX; spec expects dashboard view |

### Consequences

**Positive**
- Dashboard functional without new backend work
- Reuses existing list endpoint and hooks

**Negative**
- **Inaccurate if ticket count > 100**
- Extra data transfer vs dedicated aggregation endpoint
- Not suitable for production scale

---

## ADR-014: Optimistic Auth Initialization

**Status:** Accepted

### Context

Blocking the UI on `GET /auth/me` caused 60+ second loaders when the server was slow or retry logic delayed responses.

### Decision

1. Set `isAuthReady = true` immediately after reading `localStorage`
2. Validate session in background with **8s timeout**
3. Use `skipRetry` on auth endpoints
4. Clear stale session if validation fails; auto-login demo user in development
5. Guard 401 handler against infinite loop on `/auth/me`

### Consequences

**Positive**
- UI unblocks instantly; pages show appropriate empty/auth states
- Background validation keeps session accurate
- Better mobile/slow-network experience

**Negative**
- Brief window where cached user may be invalid before background check completes
- More complex auth flow to reason about

---

## Superseded / Future ADRs

| Topic | Status | Notes |
|-------|--------|-------|
| JWT authentication | Proposed | Will supersede ADR-004 |
| `GET /dashboard/stats` API | Proposed | Will supersede ADR-013 |
| Docker Compose | Proposed | Local and deployment packaging |
| CI/CD (GitHub Actions) | Proposed | Automated test on push |
| Frontend tests (Vitest) | Proposed | Component and hook coverage |
| OpenAPI / Swagger | Proposed | Machine-readable API spec |

---

## Related Documents

- [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md) — Implementation decisions and AI-assisted fixes
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design and diagrams
- [STATE_MACHINE.md](./STATE_MACHINE.md) — Status workflow (ADR-005 detail)
- [TESTING.md](./TESTING.md) — Test strategy (ADR-011 detail)
- [DIAGRAMS.md](./DIAGRAMS.md) — Visual flow references
