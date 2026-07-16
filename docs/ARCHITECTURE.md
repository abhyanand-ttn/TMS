# Architecture — Ticket Management System

> Technical architecture of the **current implementation**.  
> Last aligned with codebase structure in `client/` and `server/`.

---

## 1. High-Level Architecture

The system is a **monorepo** with a React SPA frontend and Express REST API backend, communicating over HTTP. MongoDB persists data (or in-memory MongoDB in development fallback).

```mermaid
flowchart TB
    subgraph Client["Frontend (port 5173)"]
        UI[React SPA + MUI]
        Hooks[Hooks Layer]
        Svc[Services Layer]
        Axios[Axios + Retry]
    end

    subgraph Server["Backend (port 5000)"]
        Routes[Express Routes]
        MW[Middleware]
        Ctrl[Controllers]
        SvcB[Services]
        Repo[Repositories]
    end

    subgraph Data["Data Layer"]
        Mongo[(MongoDB / In-Memory)]
    end

    UI --> Hooks --> Svc --> Axios
    Axios -->|HTTP /api| Routes
    Routes --> MW --> Ctrl --> SvcB --> Repo --> Mongo
```

### 1.1 Communication

| Path | Detail |
|------|--------|
| Development | Vite proxies `/api` → `http://localhost:5000` |
| Production | `VITE_API_URL` or reverse proxy to API |
| Auth | `x-user-id` header (MongoDB User ObjectId) |
| Format | JSON `{ success, data }` or `{ success, message, errors }` |

---

## 2. System Context

```mermaid
C4Context
    title System Context — Ticket Management System

    Person(customer, "Customer", "Creates and tracks own tickets")
    Person(agent, "Agent/Admin", "Manages all tickets and status")

    System(tms, "Ticket Management System", "Web app + REST API")

    System_Ext(mongo, "MongoDB Atlas", "Primary database")
    System_Ext(browser, "Web Browser", "Chrome, Firefox, Safari")

    Rel(customer, browser, "Uses")
    Rel(agent, browser, "Uses")
    Rel(browser, tms, "HTTPS")
    Rel(tms, mongo, "Mongoose driver")
```

---

## 3. Backend Architecture

### 3.1 Layered Design

```mermaid
flowchart TD
    HTTP[HTTP Request] --> R[Routes]
    R --> EDB[ensureDatabase]
    EDB --> AUTH[authenticate / authorize]
    AUTH --> VAL[validate Joi]
    VAL --> C[Controller]
    C --> S[Service]
    S --> REP[Repository]
    REP --> M[(Mongoose Model)]
    M --> DB[(MongoDB)]

    S -->|ApiError| EH[errorHandler]
    C -->|asyncHandler| EH
```

| Layer | Responsibility | Location |
|-------|----------------|----------|
| **Routes** | HTTP method + path mapping | `server/src/routes/` |
| **Middleware** | Auth, validation, DB guard | `server/src/middleware/` |
| **Controllers** | Parse request, call service, format response | `server/src/controllers/` |
| **Services** | Business logic, access control, state machine | `server/src/services/` |
| **Repositories** | Database queries | `server/src/repositories/` |
| **Models** | Schema, indexes, Mongoose validation | `server/src/models/` |

### 3.2 Request Pipeline

```
Request
  → helmet, cors, rate-limit (prod), body parser
  → /api router
  → ensureDatabase (503 if disconnected)
  → authenticate (x-user-id → req.user)
  → authorize (role check, where applicable)
  → validate (Joi schema)
  → controller (asyncHandler)
  → service (business rules)
  → repository (Mongoose)
  → JSON response
  → errorHandler (on failure)
```

### 3.3 Backend Folder Structure

```
server/src/
├── server.js              # Bootstrap, DB connect, seed, shutdown
├── app.js                 # Express app + global middleware
├── config/
│   ├── env.js             # Joi-validated environment
│   ├── db.js              # MongoDB + dev memory fallback
│   ├── logger.js          # Winston logging
│   └── seed.js            # Demo users (development)
├── constants/
│   └── enums.js           # Roles, statuses, priorities
├── controllers/           # HTTP handlers (thin)
├── middleware/
│   ├── auth.js            # x-user-id authentication
│   ├── validate.js        # Joi validation
│   ├── ensureDb.js        # Connection guard
│   ├── errorHandler.js    # Global error formatting
│   └── asyncHandler.js    # Async wrapper
├── models/                # Mongoose schemas
├── repositories/          # Data access
├── routes/                # Route definitions
├── services/              # Business logic
├── utils/
│   ├── ApiError.js
│   └── statusTransitions.js
└── validators/            # Joi schemas
```

### 3.4 Service Responsibilities

| Service | Responsibility |
|---------|----------------|
| `ticket.service` | CRUD, list/filter/search, role scoping, status transitions |
| `comment.service` | Add/list comments, ticket access checks |
| `auth.service` | Profile (`getProfile`); register/login/agents stubbed (501) |
| `dashboard.service` | Stats stubbed (501) |

---

## 4. Frontend Architecture

### 4.1 Layered Design

```mermaid
flowchart TD
    Pages[Pages] --> Hooks[Custom Hooks]
    Hooks --> Services[Services]
    Services --> API[api/axios]
    API -->|/api proxy| Backend[Express API]

    Pages --> Components[Components]
    Components --> MUI[Material UI]

    AuthCtx[AuthContext] --> Hooks
    AuthCtx --> API
    ToastCtx[ToastContext] --> Pages
```

| Layer | Responsibility | Location |
|-------|----------------|----------|
| **Pages** | Route-level composition | `client/src/pages/` |
| **Components** | Reusable UI | `client/src/components/` |
| **Hooks** | Data fetching, mutations, filters | `client/src/hooks/` |
| **Services** | API endpoint mapping | `client/src/services/` |
| **API** | Axios instance, retry, errors | `client/src/api/` |
| **Context** | Auth session, toasts | `client/src/context/` |

### 4.2 Provider Stack

```mermaid
flowchart TD
    EB[ErrorBoundary] --> TP[ThemeProvider + CssBaseline]
    TP --> BR[BrowserRouter]
    BR --> Toast[ToastProvider]
    Toast --> Auth[AuthProvider]
    Auth --> Routes[AppRoutes]
    Routes --> Layout[AppLayout]
    Layout --> Outlet[Page Outlet]
```

### 4.3 Frontend Folder Structure

```
client/src/
├── main.jsx
├── App.jsx
├── api/
│   ├── axios.js           # Instance, interceptors, x-user-id
│   ├── retry.js           # Exponential backoff retry
│   └── errors.js          # ApiError, normalizeApiError
├── context/
│   ├── AuthContext.jsx    # Session, demo login
│   └── ToastContext.jsx   # Snackbar notifications
├── hooks/
│   ├── useApi.js          # Generic fetch + mutation
│   ├── useTickets.js      # Ticket-specific hooks
│   ├── useTicketFilters.js
│   └── useDebounce.js
├── pages/                 # Route pages (7)
├── routes/
│   └── AppRoutes.jsx
├── services/
│   ├── ticketService.js
│   └── userService.js
├── components/
│   ├── common/            # Loader, ErrorAlert, RequestState, etc.
│   ├── layout/            # AppLayout, Navbar, Sidebar
│   └── tickets/           # TicketForm, Table, Filters, etc.
├── theme/
│   └── theme.js
└── utils/
    ├── constants.js
    ├── formatters.js
    └── ticketQuery.js
```

---

## 5. Component Hierarchy

### 5.1 Layout Tree

```mermaid
flowchart TD
    AL[AppLayout]
    AL --> NAV[Navbar]
    AL --> SB[Sidebar]
    AL --> MAIN[Main Outlet]

    NAV --> Search[Search Bar]
    NAV --> UserChip[User / Logout]
    NAV --> UserDialog[Set User Dialog]

    SB --> NavLinks[Dashboard / Tickets / Create / Settings]

    MAIN --> Page[Active Page]
```

### 5.2 Page Component Trees

**Dashboard**
```
DashboardPage
├── PageHeader
└── RequestState
    ├── StatCard × 6
    └── Paper
        └── TicketTable (compact)
```

**Ticket List**
```
TicketListPage
├── PageHeader
├── TicketFilters
└── RequestState
    └── LoadingOverlay
        ├── TicketTable (desktop)
        └── TicketCard[] (mobile)
        └── Pagination
```

**Ticket Detail**
```
TicketDetailPage
├── PageHeader
└── RequestState
    ├── Description Panel
    ├── CommentForm + CommentList
    ├── ActivityTimeline
    ├── Details Sidebar
    └── StatusActions (agents only)
```

### 5.3 Shared Components

| Component | Purpose |
|-----------|---------|
| `RequestState` | Loading spinner or error with retry |
| `ErrorAlert` | Dismissible error message |
| `LoadingOverlay` | Semi-transparent overlay on refetch |
| `PageHeader` | Title, subtitle, back, action button |
| `TicketForm` | Create/edit with React Hook Form |
| `StatusBadge` | Colored status label |
| `PriorityChip` | Priority indicator |

---

## 6. API Layer

### 6.1 Route Map

```mermaid
flowchart LR
    subgraph Public
        H[GET /health]
        D[GET /dev/users]
    end

    subgraph AuthRequired["Auth Required (x-user-id)"]
        AM[GET /auth/me]
        TL[GET/POST /tickets]
        TID[GET/PUT /tickets/:id]
        TS[PATCH /tickets/:id/status]
        TC[GET/POST /tickets/:id/comments]
        UA[GET /users/agents]
        DS[GET /dashboard/stats]
    end

    H --> Public
    D --> Public
    AM --> AuthRequired
    TL --> AuthRequired
```

### 6.2 Middleware per Route Group

| Route Group | Middleware Chain |
|-------------|------------------|
| `/health` | None |
| `/dev/*` | ensureDatabase (dev only) |
| `/auth/*` | ensureDatabase → authenticate (me only) |
| `/tickets/*` | ensureDatabase → authenticate → validate |
| `/tickets/:id/status` | + authorize(agent, admin) |
| `/users/agents` | ensureDatabase → authenticate → authorize(agent, admin) |
| `/dashboard/stats` | ensureDatabase → authenticate → authorize(agent, admin) |

### 6.3 Response Contract

**Success:**
```json
{ "success": true, "data": { } }
{ "success": true, "data": [], "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 1 } }
```

**Error:**
```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "title", "message": "..." }] }
```

---

## 7. Database Layer

### 7.1 Entity Relationship

```mermaid
erDiagram
    USER ||--o{ TICKET : creates
    USER ||--o{ TICKET : "assigned to"
    USER ||--o{ COMMENT : writes
    TICKET ||--o{ COMMENT : has

    USER {
        ObjectId _id PK
        string name
        string email UK
        string role
        date createdAt
        date updatedAt
    }

    TICKET {
        ObjectId _id PK
        string title
        string description
        string priority
        string status
        ObjectId assignedTo FK
        ObjectId createdBy FK
        date createdAt
        date updatedAt
    }

    COMMENT {
        ObjectId _id PK
        ObjectId ticketId FK
        string message
        ObjectId createdBy FK
        date createdAt
    }
```

### 7.2 Indexes

| Collection | Index | Purpose |
|------------|-------|---------|
| User | `email` (unique) | Uniqueness |
| Ticket | `{ status, priority }` | Filter queries |
| Ticket | `{ createdBy }` | Customer ticket list |
| Ticket | `{ assignedTo, status }` | Agent assignment queries |
| Ticket | `{ createdAt: -1 }` | Recent sort |
| Comment | `{ ticketId, createdAt }` | Comment timeline |

### 7.3 Connection Strategy

```mermaid
flowchart TD
    Start[Server Start] --> Connect[connectDB]
    Connect -->|Success| Atlas[(MongoDB Atlas / Local)]
    Connect -->|Fail + development| Memory[(mongodb-memory-server)]
    Connect -->|Fail + production| Exit[process.exit 1]
    Atlas --> Seed[seedDevUsers]
    Memory --> Seed
    Seed --> Listen[app.listen]
```

---

## 8. Authentication Flow

```mermaid
sequenceDiagram
    participant Browser
    participant AuthCtx as AuthContext
    participant LS as localStorage
    participant API as Express API
    participant DB as MongoDB

    Browser->>AuthCtx: App load
    AuthCtx->>LS: loadStoredUser()
    AuthCtx->>Browser: isAuthReady = true
    AuthCtx->>API: GET /auth/me (x-user-id)
    API->>DB: findById(userId)
    DB-->>API: User document
    API-->>AuthCtx: 200 profile
    alt Invalid user (dev)
        AuthCtx->>API: GET /dev/users
        API-->>AuthCtx: Demo users
        AuthCtx->>LS: persist demo customer
    end
    Browser->>API: API calls (x-user-id header)
```

---

## 9. Ticket Request Flow

```mermaid
sequenceDiagram
    participant Page as TicketListPage
    participant Hook as useTicketList
    participant Svc as ticketService
    participant API as Axios
    participant Route as ticket.routes
    participant SvcB as ticket.service
    participant Repo as ticket.repository

    Page->>Hook: filters + page
    Hook->>Svc: getTickets(params)
    Svc->>API: GET /tickets
    API->>Route: x-user-id header
    Route->>SvcB: getTickets(user, query)
    SvcB->>Repo: findWithFilters
    Repo-->>SvcB: tickets + pagination
    SvcB-->>Page: data via hook
```

---

## 10. Cross-Cutting Concerns

| Concern | Backend | Frontend |
|---------|---------|----------|
| **Logging** | Winston → `logs/` | Browser console (dev) |
| **Errors** | `ApiError` + `errorHandler` | `normalizeApiError` + `ErrorAlert` |
| **Validation** | Joi (request) + Mongoose (persist) | React Hook Form + server errors |
| **Security** | Helmet, CORS, rate limit | No secrets in client |
| **Testing** | Jest + Supertest + memory server | Not implemented |

---

## 11. Deployment View (Current)

```mermaid
flowchart LR
    subgraph LocalDev["Local Development"]
        Vite[Vite :5173]
        Express[Express :5000]
        Mongo[(MongoDB / Memory)]
    end

    Vite -->|proxy /api| Express
    Express --> Mongo
```

**Not yet implemented:** Docker, CI/CD, production hosting, CDN for static assets.

---

## 12. Related Documents

- [DIAGRAMS.md](./DIAGRAMS.md) — Additional flow and interaction diagrams (Step 12)
- [DATABASE.md](./DATABASE.md) (Step 7)
- [API.md](./API.md) (Step 6)
- [STATE_MACHINE.md](./STATE_MACHINE.md) (Step 5)
- [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md)
- [ADR.md](./ADR.md) — Architecture decision records (Step 13)
- [PROJECT_FLOW.md](./PROJECT_FLOW.md) — End-to-end project flow (Step 14)
