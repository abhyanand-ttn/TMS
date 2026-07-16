# Requirements — Ticket Management System

> **Document status:** Reflects the **current implementation** as of the latest repository state.  
> **Scope:** Support Ticket Management System — full-stack monorepo (`client/` + `server/`).

---

## 1. Project Goal

Build a **Support Ticket Management System** that allows:

- **Customers** to create, view, and update their own support tickets and add comments.
- **Agents/Admins** to view all tickets, update ticket fields, change ticket status via a governed workflow, and collaborate through comments.

The system must expose a **REST API** with layered backend architecture and a **responsive React dashboard** connected to that API.

---

## 2. Business Requirements

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| BR-01 | Users can create support tickets with title, description, and priority | Must | Implemented |
| BR-02 | Users can list and search tickets with status filtering | Must | Implemented |
| BR-03 | Ticket status changes follow a defined workflow | Must | Implemented |
| BR-04 | Users can add comments on accessible tickets | Must | Implemented |
| BR-05 | Customers see only their own tickets | Must | Implemented |
| BR-06 | Agents see and manage all tickets | Must | Implemented |
| BR-07 | Dashboard shows ticket volume overview | Must | Implemented (client-side aggregation) |
| BR-08 | Role-based status transitions (agent/admin only) | Must | Implemented |
| BR-09 | JWT-based login and registration | Should | Planned (stubs return 501) |
| BR-10 | Dedicated dashboard statistics API | Should | Planned (stub returns 501) |
| BR-11 | Ticket assignment workflow | Could | Partial (`assignedTo` field exists; no write API) |
| BR-12 | Email notifications | Won't (now) | Out of scope |

---

## 3. Functional Flow

### 3.1 Authentication (Current — Development Model)

```
User opens app
  → AuthContext loads user from localStorage (if any)
  → UI unblocks immediately (isAuthReady)
  → Background: GET /api/auth/me validates stored user ID
  → If invalid/missing (dev only): auto-select demo customer from GET /api/dev/users
  → All API calls include x-user-id header
```

### 3.2 Ticket Lifecycle

```
Customer creates ticket (POST /api/tickets)
  → status: open, priority: medium (default)
  → Agent moves: open → in_progress
  → Agent moves: in_progress → resolved
  → Agent moves: resolved → closed
  → Alternative: open/in_progress → cancelled (terminal)
```

### 3.3 Ticket List & Search

```
User opens /tickets
  → Filters sync to URL (?search=, ?status=)
  → Debounced search (400ms) triggers GET /api/tickets
  → Server applies role scope (customer: own tickets; agent: all)
  → Desktop: table view; Mobile: card view
```

### 3.4 Comment Flow

```
User opens ticket detail
  → GET /api/tickets/:id and GET /api/tickets/:id/comments
  → User submits comment → POST /api/tickets/:id/comments
  → Activity timeline updates from ticket + comments data
```

---

## 4. Edge Cases

| Scenario | Expected Behavior | Implementation |
|----------|-------------------|----------------|
| Missing `x-user-id` header | 401 Authentication required | `auth.js` middleware |
| Invalid user ObjectId | 401 Authentication required | `auth.js` middleware |
| Unknown user ID | 401 Invalid user credentials | `auth.js` middleware |
| Customer views another user's ticket | 403 Insufficient permissions | `ticket.service.js` |
| Customer changes status | 403 Insufficient permissions | Route + service guard |
| Invalid status transition | 409 with allowed transitions message | `statusTransitions.js` |
| Ticket not found | 404 Ticket not found | Service layer |
| Validation failure | 400 with field errors array | Joi + `validate.js` |
| Database disconnected | 503 Database is not connected | `ensureDb.js` |
| MongoDB unavailable (dev) | In-memory DB fallback | `db.js` |
| Server down / network error | Frontend shows error + retry | `RequestState`, axios retry |
| Stale localStorage user | Session cleared; demo user re-selected (dev) | `AuthContext` |

---

## 5. Validation Rules

### 5.1 Ticket (API — Joi)

| Field | Rules |
|-------|-------|
| title | Required, trim, 3–200 characters |
| description | Required, trim, 10–5000 characters |
| priority | `low`, `medium`, `high`, `urgent` (default: `medium`) |
| status (PATCH only) | Must be valid enum; transition validated separately |
| search query | Max 200 characters |
| page | Integer ≥ 1 (default: 1) |
| limit | Integer 1–100 (default: 10) |
| sort | `createdAt`, `-createdAt`, `priority`, `-priority` |

### 5.2 Comment (API — Joi)

| Field | Rules |
|-------|-------|
| message | Required, trim, 1–2000 characters |
| ticketId | Valid 24-char hex ObjectId |

### 5.3 User (Mongoose)

| Field | Rules |
|-------|-------|
| name | Required, 2–100 characters |
| email | Required, unique, valid email format |
| role | `customer`, `agent`, `admin` |

### 5.4 Frontend (React Hook Form)

- Create/Edit ticket forms enforce minimum title (3) and description (10) before submit.
- UI shows server validation errors via `ErrorAlert` and toasts.

---

## 6. Success Criteria

1. Backend starts on configured `PORT` (default 5000) with MongoDB or dev in-memory fallback.
2. Frontend starts on port 5173 and proxies `/api` to the backend.
3. Core ticket CRUD, status workflow, comments, search, and filter work end-to-end.
4. Integration tests pass: `cd server && npm test`.
5. API returns consistent JSON: `{ success, data }` or `{ success, message, errors }`.
6. UI provides loading states, error recovery, and success feedback.

---

## 7. Assumptions

1. **Development auth** — `x-user-id` header impersonation is acceptable for local/demo use; production would require JWT or OAuth.
2. **Single tenant** — No organization/multi-tenant isolation.
3. **English only** — No i18n.
4. **No file attachments** — Tickets are text-only.
5. **No real-time updates** — Polling/refetch on navigation; no WebSockets.
6. **Demo users** — Seeded in development with fixed ObjectIds for predictable testing.
7. **MongoDB** — Atlas or local MongoDB in production; in-memory fallback only in `NODE_ENV=development`.

---

## 8. Constraints

| Constraint | Detail |
|------------|--------|
| Architecture | Backend: Controller → Service → Repository. Frontend: Pages → Hooks → Services → API |
| No API breaking changes | Existing endpoints and response shapes must remain stable |
| No schema changes | User, Ticket, Comment models as currently defined |
| Tech stack | React 18, Vite, MUI, Express, Mongoose, MongoDB, Jest |
| Security headers | Helmet, CORS, rate limiting (disabled in development) |
| Request body limit | 10 KB JSON |
| Auth header | `x-user-id` (MongoDB User `_id`) |

---

## 9. Out of Scope (Current Release)

- JWT login/register (routes exist; services return 501)
- `GET /api/dashboard/stats` (stub returns 501; dashboard uses client-side stats)
- `GET /api/users/agents` (stub returns 501)
- Email notifications
- File uploads
- WebSockets / live updates
- Production deployment automation (Docker, CI/CD)
- Multi-tenant organizations

---

## 10. Related Documents

- [USER_STORIES.md](./USER_STORIES.md)
- [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md)
- [NON_FUNCTIONAL_REQUIREMENTS.md](./NON_FUNCTIONAL_REQUIREMENTS.md)
- [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md)
- [../spec.md](../spec.md) — Technical specification
- [../project-context.md](../project-context.md) — Assessment context
