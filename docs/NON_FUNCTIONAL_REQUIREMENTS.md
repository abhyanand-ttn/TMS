# Non-Functional Requirements — Ticket Management System

> NFRs for the **current implementation**, including known limitations.

---

## NFR-1: Performance

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-1.1 | API list response for typical datasets | < 500ms (local) | Met for in-memory/local MongoDB |
| NFR-1.2 | Frontend initial page load | < 3s on local dev | Met with Vite dev server |
| NFR-1.3 | Search debounce delay | 400ms | Implemented (`useDebounce`) |
| NFR-1.4 | API request timeout | 15s | Implemented (`axios` config) |
| NFR-1.5 | MongoDB connection timeout | 10s | `serverSelectionTimeoutMS: 10000` |
| NFR-1.6 | Dashboard stats | Server-side aggregation preferred | **Partial** — client aggregates up to 100 tickets |

---

## NFR-2: Reliability

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-2.1 | Transient API failure retry | Automatic retry on 5xx/network | Implemented (3 retries, exponential backoff) |
| NFR-2.2 | Idempotent read retry safety | No duplicate side effects on GET | `skipRetry` on read endpoints |
| NFR-2.3 | Graceful server shutdown | SIGINT/SIGTERM handling | Implemented in `server.js` |
| NFR-2.4 | Dev DB fallback | In-memory MongoDB when Atlas unavailable | Implemented in `db.js` (development only) |
| NFR-2.5 | Database disconnect handling | 503 on API when DB down | `ensureDb` middleware |

---

## NFR-3: Security

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-3.1 | HTTP security headers | Helmet enabled | Implemented |
| NFR-3.2 | CORS restriction | Configurable origin | `CORS_ORIGIN` env var |
| NFR-3.3 | Rate limiting | Production throttling | Implemented; **disabled in development** |
| NFR-3.4 | Request body size limit | 10 KB | `express.json({ limit: '10kb' })` |
| NFR-3.5 | Input validation | All mutating endpoints | Joi + Mongoose validators |
| NFR-3.6 | No secrets in source code | Placeholders in examples | **Verify** `.env.example` files |
| NFR-3.7 | Production-grade authentication | JWT/OAuth | **Not met** — demo `x-user-id` header only |
| NFR-3.8 | Password storage | Hashed credentials | **Not applicable** — no password field |

**Security note:** Current `x-user-id` auth is suitable for **development and assessment only**. Any user who knows a valid ObjectId can impersonate that user.

---

## NFR-4: Usability & UX

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-4.1 | Responsive layout | Mobile + desktop | MUI breakpoints, drawer, card/table switch |
| NFR-4.2 | Loading indicators | Visible during async operations | `Loader`, `LoadingOverlay`, `RequestState` |
| NFR-4.3 | Error feedback | Actionable messages + retry | `ErrorAlert`, `RequestState.onRetry` |
| NFR-4.4 | Success feedback | Toast on mutations | `ToastContext` |
| NFR-4.5 | Form validation feedback | Inline + submit guards | React Hook Form + server errors |
| NFR-4.6 | Empty states | Guidance when no data | `EmptyState` component |
| NFR-4.7 | Accessible navigation | Mobile hamburger menu | `AppLayout`, fixed `AppBar` |

---

## NFR-5: Maintainability

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-5.1 | Layered backend architecture | Controller → Service → Repository | Implemented |
| NFR-5.2 | Layered frontend architecture | Pages → Hooks → Services → API | Implemented |
| NFR-5.3 | Centralized error handling | Single error handler | `errorHandler.js`, `normalizeApiError` |
| NFR-5.4 | Structured logging | JSON logs + levels | Winston (`combined.log`, `error.log`) |
| NFR-5.5 | Environment validation | Fail fast on bad config | Joi in `env.js` |
| NFR-5.6 | Consistent naming conventions | camelCase JS, REST routes | Followed |
| NFR-5.7 | Code documentation | Comments on complex logic | **Partial** — improvement area |

---

## NFR-6: Testability

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-6.1 | Backend unit tests | Core business rules | `statusTransitions.test.js` |
| NFR-6.2 | Backend integration tests | API flows | `tickets.test.js`, `health.test.js` |
| NFR-6.3 | Test isolation | In-memory MongoDB | `mongodb-memory-server` in tests |
| NFR-6.4 | Frontend unit/integration tests | Component + hook coverage | **Not implemented** |
| NFR-6.5 | CI automated test run | On every PR | **Not implemented** |

---

## NFR-7: Scalability (Design Intent)

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-7.1 | Stateless API | Horizontally scalable | Met — no server-side sessions |
| NFR-7.2 | Database indexes | Query performance | Ticket indexes on status, createdBy, createdAt |
| NFR-7.3 | Pagination | Limit result sets | `page`, `limit` (max 100) |
| NFR-7.4 | Multi-tenant isolation | Org-level data separation | **Out of scope** |

---

## NFR-8: Compatibility

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-8.1 | Node.js version | ≥ 18.0.0 | `engines` in `package.json` |
| NFR-8.2 | Modern browsers | Chrome, Firefox, Edge, Safari | React 18 + Vite |
| NFR-8.3 | MongoDB | Atlas or local 4.4+ | Mongoose 8 |

---

## NFR-9: Operability

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-9.1 | Health endpoint | `GET /api/health` | Returns 200 + uptime |
| NFR-9.2 | Log files | Persistent error/combined logs | `server/logs/` |
| NFR-9.3 | Environment documentation | `.env.example` files | Present |
| NFR-9.4 | Docker deployment | Containerized run | **Planned** |
| NFR-9.5 | CI/CD pipeline | Automated build/test | **Planned** |

---

## NFR-10: AI-Assisted Development

| ID | Requirement | Target | Current State |
|----|-------------|--------|---------------|
| NFR-10.1 | Cursor rules for agents | Persistent project rules | `.cursor/rules/project-rules.mdc` |
| NFR-10.2 | Reusable AI prompts | Setup, debug, UI prompts | `Cursor_Prompts.md` |
| NFR-10.3 | Requirements documentation | Structured docs folder | `docs/` (this release) |
| NFR-10.4 | Architecture documentation | Diagrams + ADRs | **Step 4+** (planned) |

---

## Compliance Summary

| Category | Met | Partial | Not Met |
|----------|-----|---------|---------|
| Performance | 4 | 1 | 0 |
| Reliability | 5 | 0 | 0 |
| Security | 5 | 1 | 2 |
| Usability | 7 | 0 | 0 |
| Maintainability | 6 | 1 | 0 |
| Testability | 3 | 0 | 2 |
| Scalability | 3 | 0 | 1 |
| Compatibility | 3 | 0 | 0 |
| Operability | 3 | 0 | 2 |

**Production readiness:** Suitable for **assessment and development**. Production deployment requires JWT auth, CI/CD, frontend tests, and credential hygiene.
