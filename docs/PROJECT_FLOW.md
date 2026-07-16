# Project Flow — Ticket Management System

> Narrative guide to how the application works end-to-end — from startup through every major user action.  
> For visual diagrams, see [DIAGRAMS.md](./DIAGRAMS.md). For architecture layers, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## 1. Overview

The Ticket Management System is a **monorepo** with two processes:

| Process | Port | Role |
|---------|------|------|
| Express API (`server/`) | 5000 | REST API, business rules, MongoDB |
| React SPA (`client/`) | 5173 | UI, data fetching, user session |

In development, Vite proxies `/api` → `http://localhost:5000`. The browser never calls the API origin directly.

```mermaid
flowchart LR
    Browser[Browser :5173] -->|/api/*| Vite[Vite Proxy]
    Vite --> Express[Express :5000]
    Express --> DB[(MongoDB / Memory)]
```

---

## 2. Application Startup

### 2.1 Backend Startup

```
server.js
  → load env (Joi validation)
  → connectDB()
      → try MONGODB_URI
      → on fail (dev only): mongodb-memory-server
  → seedDevUsers() (development)
  → app.listen(PORT)
```

| Step | File | Outcome |
|------|------|---------|
| Env validation | `config/env.js` | Exits if required vars missing |
| DB connect | `config/db.js` | Atlas, local, or in-memory |
| Demo users | `config/seed.js` | Customer + agent with fixed IDs |
| Middleware | `app.js` | Helmet, CORS, body parser, rate limit (prod) |
| Routes | `routes/index.js` | Mount `/api` router |

**Health check:** `GET /api/health` returns DB connection status.

### 2.2 Frontend Startup

```
main.jsx
  → App.jsx
      → ThemeProvider
      → BrowserRouter
      → ToastProvider
      → AuthProvider        ← session init (background)
      → AppRoutes
          → AppLayout
              → Navbar + Sidebar + Page Outlet
```

The UI renders immediately. `AuthContext` sets `isAuthReady = true` without waiting for the server, then validates the session in the background (see §3).

---

## 3. Authentication Flow

### 3.1 How Auth Works

This project uses **demo authentication** via the `x-user-id` HTTP header (see [ADR-004](./ADR.md#adr-004-demo-header-authentication)).

```
User selects demo user (or auto-selected in dev)
  → AuthContext persists user to localStorage
  → Axios attaches x-user-id on every request
  → Server authenticate middleware loads req.user
  → authorize middleware checks role (where required)
```

### 3.2 Session Initialization (App Load)

1. **Read cache** — `loadStoredUser()` from `localStorage`
2. **Unblock UI** — `isAuthReady = true` immediately
3. **Background validate** — `GET /api/auth/me` with 8s timeout
4. **Fallback (dev)** — if no valid user, `GET /api/dev/users` → auto-select customer
5. **Stale cleanup** — if cached ID invalid, clear session

### 3.3 Switching Users

| Action | Where | Result |
|--------|-------|--------|
| Set User | Navbar dialog / Settings | `login(user)` → persist + close dialog |
| Logout | Navbar | `clearSession()` → remove localStorage + header |
| 401 response | Axios interceptor | Clear session → re-login demo user (dev) |

**Demo user IDs** (seeded in development):
- Customer: `6a5080905f5d14bb9d26cee6`
- Agent: `6a5080905f5d14bb9d26cee7`

---

## 4. Navigation & Routes

### 4.1 Frontend Routes

| Path | Page | Purpose |
|------|------|---------|
| `/` | DashboardPage | Stats + recent tickets |
| `/tickets` | TicketListPage | Search, filter, paginate |
| `/tickets/new` | CreateTicketPage | Create ticket form |
| `/tickets/:id` | TicketDetailPage | View, comment, status (agent) |
| `/tickets/:id/edit` | EditTicketPage | Edit title, description, priority |
| `/settings` | SettingsPage | User info, switch demo user |
| `*` | NotFoundPage | 404 within layout |

Sidebar and Navbar provide navigation. Search in the Navbar redirects to `/tickets?search=...`.

### 4.2 API Route Groups

| Prefix | Auth | Notes |
|--------|------|-------|
| `/api/health` | None | Public health check |
| `/api/dev/users` | None | Dev only — list demo users |
| `/api/auth/me` | `x-user-id` | Current user profile |
| `/api/tickets` | `x-user-id` | CRUD + comments + status |
| `/api/users/agents` | Agent/Admin | **501 stub** |
| `/api/dashboard/stats` | Agent/Admin | **501 stub** |

Every data route passes through `ensureDatabase` (503 if disconnected).

---

## 5. Feature Flows

### 5.1 Dashboard

**Page:** `DashboardPage`  
**Hook:** `useDashboardTickets`  
**API:** `GET /api/tickets?limit=100`

```
Page mounts
  → wait for isAuthReady + isAuthenticated
  → fetch up to 100 tickets
  → compute stats client-side (open, in progress, resolved, closed, cancelled)
  → render StatCards + compact TicketTable
```

> Stats are aggregated in the browser because `GET /dashboard/stats` returns 501. Accurate only when total tickets ≤ 100.

### 5.2 Ticket List (Search & Filter)

**Page:** `TicketListPage`  
**Hooks:** `useTicketFilters`, `useTicketList`  
**API:** `GET /api/tickets?search=&status=&page=&limit=`

```
User types search
  → useDebounce (400ms)
  → URL search params update
  → useTicketList refetches

User selects status filter
  → URL params update
  → refetch

Server buildListFilter():
  → customer: filter.createdBy = user._id
  → agent/admin: no ownership filter
  → search: $regex on title + description
  → status: exact match
```

**UI behavior:**
- Desktop: `TicketTable`
- Mobile: `TicketCard` grid
- Refetch overlay: `LoadingOverlay` (not full-page loader on refetch)
- Pagination: MUI `Pagination` component

### 5.3 Create Ticket

**Page:** `CreateTicketPage`  
**Components:** `TicketForm`  
**Hook:** `useCreateTicket`  
**API:** `POST /api/tickets`

```
User fills form (React Hook Form client validation)
  → submit
  → useCreateTicket checks auth state
  → POST /api/tickets { title, description, priority }
  → server: Joi validate → ticket.service.createTicket
  → Mongoose defaults: status=open, priority=medium (if omitted)
  → 201 response
  → success toast
  → navigate to /tickets/:id
```

**Validation layers:**
1. React Hook Form (client)
2. Joi `createTicketSchema` (API)
3. Mongoose Ticket schema (persist)

### 5.4 View Ticket Detail

**Page:** `TicketDetailPage`  
**Hooks:** `useTicket`, `useTicketComments`, `useUpdateTicketStatus`, `useAddComment`  
**API:** `GET /tickets/:id`, `GET /tickets/:id/comments`, `PATCH /status`, `POST /comments`

```
Page mounts with optional location.state.ticket (from list navigation)
  → seed UI immediately if IDs match (avoid blank flash)
  → parallel fetch: ticket + comments

Layout:
  ├── Description panel (status badge, priority chip)
  ├── Comments (CommentList + CommentForm)
  ├── ActivityTimeline (ticket + comments)
  └── Sidebar (details, reporter, StatusActions for agents)
```

**Access control:** Customers see only their own tickets. Agents/admins see all.

### 5.5 Edit Ticket

**Page:** `EditTicketPage`  
**Hooks:** `useTicket`, `useUpdateTicket`  
**API:** `GET /tickets/:id`, `PUT /tickets/:id`

```
Load existing ticket
  → pre-fill TicketForm
  → submit changes (title, description, priority only)
  → PUT /api/tickets/:id
  → status NOT changeable via PUT (excluded from update schema)
  → success toast → navigate back to detail
```

### 5.6 Status Change (Agent Only)

**Component:** `StatusActions` on `TicketDetailPage`  
**Hook:** `useUpdateTicketStatus`  
**API:** `PATCH /api/tickets/:id/status`

```
Agent clicks transition button (from ALLOWED_TRANSITIONS)
  → ConfirmDialog
  → PATCH { status: "in_progress" }
  → authorize(agent, admin)
  → validateStatusTransition(current, target)
      → valid: update DB, return 200
      → invalid: ApiError 409 with allowed transitions listed
  → UI updates via setTicket callback
  → success toast
```

Full state machine: [STATE_MACHINE.md](./STATE_MACHINE.md)

### 5.7 Add Comment

**Components:** `CommentForm`, `CommentList`  
**Hooks:** `useAddComment`, `useTicketComments`  
**API:** `POST /tickets/:id/comments`, `GET /tickets/:id/comments`

```
GET comments on detail load
  → comment.service checks ticket access
  → commentRepository.findByTicket (sorted by createdAt)

POST new comment
  → Joi validate message (1–2000 chars)
  → create comment with ticketId + createdBy
  → 201 response
  → optimistically append to local comments state
  → ActivityTimeline re-renders
```

---

## 6. Role-Based Behavior

| Action | Customer | Agent / Admin |
|--------|:--------:|:-------------:|
| View dashboard | Own ticket stats | All ticket stats |
| List tickets | Own only | All |
| Create ticket | ✅ | ✅ |
| View ticket detail | Own only | All |
| Edit ticket | Own only | All |
| Change status | ❌ (403) | ✅ |
| Add comment | Own tickets | All tickets |
| Set User / switch role | ✅ | ✅ |

Frontend gates `StatusActions` with `isAgent`. Server enforces all rules regardless of UI.

---

## 7. Error Handling Flow

### 7.1 Backend

```
Service throws ApiError(statusCode, message)
  → asyncHandler catches
  → errorHandler middleware
      → Mongoose ValidationError → 400
      → CastError → 400
      → Duplicate key → 409
      → DB connection errors → 503
      → 5xx → logged with stack (dev)
  → JSON { success: false, message, errors? }
```

### 7.2 Frontend

```
Axios error
  → normalizeApiError() → ApiError
  → retry interceptor (if retryable, max 3, exponential backoff)
  → 401 → unauthorized handler (skip on /auth/me)
  → hook sets error state
  → RequestState / ErrorAlert displays message
  → user clicks Retry → re-execute last request
```

**Opt-outs:** `skipRetry` on auth calls; mutations don't auto-retry.

---

## 8. Data Flow Summary

```mermaid
flowchart TD
    subgraph UserActions
        A[User interaction]
    end

    subgraph Frontend
        P[Page]
        H[Hook]
        S[Service]
        X[Axios]
    end

    subgraph Backend
        R[Route + Middleware]
        C[Controller]
        SV[Service]
        RE[Repository]
        M[(MongoDB)]
    end

    A --> P --> H --> S --> X
    X -->|HTTP JSON| R --> C --> SV --> RE --> M
    M --> RE --> SV --> C --> X --> H --> P --> A
```

### 8.1 Request Pipeline (Every API Call)

```
HTTP Request
  → helmet, cors, rate-limit (prod), body parser
  → /api router
  → ensureDatabase
  → authenticate (x-user-id → req.user)
  → authorize (role, where applicable)
  → validate (Joi)
  → controller
  → service (business rules)
  → repository (Mongoose)
  → JSON response
```

---

## 9. Testing Flow

```bash
cd server && npm test
```

```
Jest starts
  → mongodb-memory-server spins up
  → Supertest hits Express app (no real server listen)
  → tests seed users via x-user-id header
  → assertions on status codes + JSON body
  → memory server torn down
```

| Suite | What it validates |
|-------|-------------------|
| `statusTransitions.test.js` | State machine rules |
| `tickets.test.js` | CRUD, status, comments, search, filter, RBAC |
| `health.test.js` | Health + 404 |

See [TESTING.md](./TESTING.md) for full coverage details.

---

## 10. Development vs Production

| Aspect | Development | Production |
|--------|-------------|------------|
| MongoDB | Atlas, local, or in-memory fallback | Atlas/local required |
| Demo users | Seeded automatically | Not seeded |
| `/api/dev/users` | Available | Disabled |
| Rate limiting | Off | On |
| Error stack traces | Included for 5xx | Hidden |
| Auto demo login | On 401 / no session | Not applicable |

---

## 11. Planned Flows (Not Yet Implemented)

These routes exist but return **501 Not Implemented**:

| Feature | Endpoint | Impact |
|---------|----------|--------|
| User registration | `POST /api/auth/register` | No self-signup |
| User login | `POST /api/auth/login` | No password auth |
| Agent list | `GET /api/users/agents` | No assignment picker |
| Dashboard stats API | `GET /api/dashboard/stats` | Stats computed client-side |

When implemented, dashboard flow (§5.1) and auth flow (§3) will change. See [ADR.md](./ADR.md) future ADRs.

---

## 12. Quick Reference — File to Flow Mapping

| User action | Page | Hook | Service method | API |
|-------------|------|------|----------------|-----|
| View dashboard | `DashboardPage` | `useDashboardTickets` | `getTickets` | `GET /tickets` |
| List/search | `TicketListPage` | `useTicketList` | `getTickets` | `GET /tickets` |
| Create | `CreateTicketPage` | `useCreateTicket` | `createTicket` | `POST /tickets` |
| View detail | `TicketDetailPage` | `useTicket` | `getTicketById` | `GET /tickets/:id` |
| Edit | `EditTicketPage` | `useUpdateTicket` | `updateTicket` | `PUT /tickets/:id` |
| Change status | `TicketDetailPage` | `useUpdateTicketStatus` | `updateTicketStatus` | `PATCH /tickets/:id/status` |
| Add comment | `TicketDetailPage` | `useAddComment` | `addComment` | `POST /tickets/:id/comments` |
| List comments | `TicketDetailPage` | `useTicketComments` | `getComments` | `GET /tickets/:id/comments` |
| Switch user | `Navbar` / `SettingsPage` | `useAuth().login` | `userService` | `GET /dev/users` |
| Profile | `AuthContext` | — | — | `GET /auth/me` |

---

## Related Documents

- [DIAGRAMS.md](./DIAGRAMS.md) — Mermaid sequence and flow diagrams
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Layer design and folder structure
- [STATE_MACHINE.md](./STATE_MACHINE.md) — Ticket status workflow
- [API.md](./API.md) — Full endpoint reference
- [ADR.md](./ADR.md) — Why these patterns were chosen
- [TESTING.md](./TESTING.md) — Test strategy and commands
