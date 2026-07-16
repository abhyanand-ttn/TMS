# Support Ticket Management System

A full-stack support ticket management application for tracking, filtering, and resolving customer issues. Built with a layered REST API and a responsive React dashboard for customers and support agents.

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-ISC-lightgrey)](LICENSE)

---

## Project Overview

This monorepo contains:

| Package | Description | Port |
|---------|-------------|------|
| `server/` | Express REST API with MongoDB persistence | 5000 |
| `client/` | React 18 SPA with Material UI | 5173 |

**Backend:** Controller → Service → Repository with Joi validation, centralized error handling, and a server-enforced ticket status state machine.

**Frontend:** Pages → Hooks → Services → API with debounced search, loading states, retry support, and toast notifications.

---

## Screenshots

> Add screenshots here after running the application locally.

| Dashboard | Ticket List | Ticket Detail |
|-----------|-------------|---------------|
| _Screenshot placeholder_ | _Screenshot placeholder_ | _Screenshot placeholder_ |

| Create Ticket | Mobile View | Settings |
|---------------|-------------|----------|
| _Screenshot placeholder_ | _Screenshot placeholder_ | _Screenshot placeholder_ |

---

## Features

### Ticket Management
- Create, view, update, and list support tickets
- Priority levels: `low`, `medium`, `high`, `urgent`
- Role-based access: `customer`, `agent`, `admin`

### Status Workflow
Server-enforced state machine:

| From | Allowed Transitions |
|------|---------------------|
| Open | In Progress, Cancelled |
| In Progress | Resolved, Cancelled |
| Resolved | Closed |
| Closed | Terminal |
| Cancelled | Terminal |

### Search & Filtering
- Server-side keyword search (title and description)
- Status filter with debounced search (400ms)
- Pagination and sorting

### Comments
- Add and list comments on tickets
- Activity timeline on ticket detail page

### Frontend UX
- Dashboard with ticket statistics
- Responsive layout (table on desktop, cards on mobile)
- Loading states, error recovery with retry, success toasts
- Jira-inspired Material UI theme

### API Quality
- Joi request validation
- Consistent JSON error responses
- Helmet security headers, CORS, rate limiting (production)
- Winston structured logging
- Integration test suite

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 18, Vite 6, React Router 7, Material UI 6, Axios, React Hook Form |
| **Backend** | Node.js 18+, Express 4, Mongoose 8, Joi, Winston |
| **Database** | MongoDB (Atlas, local, or in-memory fallback in dev) |
| **Testing** | Jest, Supertest, MongoDB Memory Server |
| **AI Tooling** | Cursor IDE with project rules and reusable prompts |

---

## Folder Structure

```
Ticket-Management-system/
├── client/                    # React frontend
│   └── src/
│       ├── api/               # Axios, retry, error normalization
│       ├── components/        # common/, layout/, tickets/
│       ├── context/           # AuthContext, ToastContext
│       ├── hooks/             # useApi, useTickets, useDebounce
│       ├── pages/             # Dashboard, List, Create, Detail, Edit, Settings
│       ├── routes/            # React Router
│       ├── services/          # ticketService, userService
│       ├── theme/             # MUI theme
│       └── utils/             # Constants, formatters
│
├── server/                    # Express backend
│   └── src/
│       ├── config/            # env, db, logger, seed
│       ├── controllers/       # HTTP handlers
│       ├── middleware/        # auth, validate, errorHandler
│       ├── models/            # User, Ticket, Comment
│       ├── repositories/      # Data access
│       ├── routes/            # API routes
│       ├── services/          # Business logic
│       ├── utils/             # ApiError, statusTransitions
│       └── validators/        # Joi schemas
│
├── docs/                      # Project documentation
│   ├── REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATABASE.md
│   ├── STATE_MACHINE.md
│   ├── TESTING.md
│   └── AI_WORKFLOW.md
│
├── spec.md                    # Technical specification
├── acceptance-criteria.md     # Assessment checklist
├── Cursor_Prompts.md          # Reusable AI prompts
└── README.md
```

---

## Installation

### Prerequisites

- **Node.js** >= 18
- **npm** >= 8
- **MongoDB** >= 6 (local or Atlas) — optional in dev (in-memory fallback)

### Clone and install

```bash
git clone <repository-url>
cd Ticket-Management-system

cd server && npm install
cd ../client && npm install
```

---

## Environment Variables

### Backend (`server/.env`)

```bash
cd server
cp .env.example .env
```

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | API server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | Required |
| `MONGODB_DB_NAME` | Database name | `ticket-management` |
| `LOG_LEVEL` | Winston log level | `info` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (ms) | `900000` |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |

**Example (local MongoDB):**
```env
MONGODB_URI=mongodb://localhost:27017/ticket-management
```

**Example (MongoDB Atlas):**
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=<app>
```

> Never commit real credentials. Use placeholders in `.env.example`.

### Frontend (`client/.env`)

```bash
cd client
cp .env.example .env
```

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | API base URL | `/api` |

> Vite dev server proxies `/api` → `http://localhost:5000`.

---

## Running Locally

### 1. Start the backend

```bash
cd server
npm run dev
```

Expected log:
```
Server running in development mode on port 5000
MongoDB connected successfully
```
Or in-memory fallback if Atlas is unavailable.

### 2. Start the frontend

```bash
cd client
npm run dev
```

Open **http://localhost:5173**

### 3. Connect a user

In development, the app auto-selects a demo customer. To switch roles:

1. Click **Set User** in the navbar (or open Settings)
2. Select a demo user from the list
3. The `x-user-id` header is sent on all API requests

**Demo user IDs** (seeded in development):
- Customer: `6a5080905f5d14bb9d26cee6`
- Agent: `6a5080905f5d14bb9d26cee7`

### Verify

```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/dev/users
```

---

## Build

### Frontend production build

```bash
cd client
npm run build      # Output: client/dist/
npm run preview    # Preview production build
```

### Backend production

```bash
cd server
npm start          # NODE_ENV=production
```

---

## Testing

Tests use **Jest + Supertest** with in-memory MongoDB — no external database required.

```bash
cd server
npm test           # Run all tests
npm run test:watch # Watch mode
```

| Suite | File | Coverage |
|-------|------|----------|
| Unit | `tests/unit/statusTransitions.test.js` | Status state machine |
| Integration | `tests/integration/tickets.test.js` | CRUD, status, comments, search, filter |
| Integration | `tests/integration/health.test.js` | Health check, 404 |

See [docs/TESTING.md](docs/TESTING.md) for the full testing guide.

---

## API Documentation

**Base URL:** `http://localhost:5000/api`

**Authentication:** `x-user-id: <MongoDB User ObjectId>` header

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | `/health` | No | ✅ |
| GET | `/dev/users` | No | ✅ (dev only) |
| GET | `/auth/me` | Yes | ✅ |
| GET | `/tickets` | Yes | ✅ |
| POST | `/tickets` | Yes | ✅ |
| GET | `/tickets/:id` | Yes | ✅ |
| PUT | `/tickets/:id` | Yes | ✅ |
| PATCH | `/tickets/:id/status` | Agent/Admin | ✅ |
| POST | `/tickets/:id/comments` | Yes | ✅ |
| GET | `/tickets/:id/comments` | Yes | ✅ |
| POST | `/auth/register` | No | 501 Planned |
| POST | `/auth/login` | No | 501 Planned |
| GET | `/users/agents` | Agent/Admin | 501 Planned |
| GET | `/dashboard/stats` | Agent/Admin | 501 Planned |

**Full reference:** [docs/API.md](docs/API.md)

**Response format:**
```json
{ "success": true, "data": {} }
{ "success": false, "message": "...", "errors": [] }
```

---

## Architecture

```mermaid
flowchart LR
    Client[React SPA] -->|HTTP /api| API[Express API]
    API --> SVC[Services]
    SVC --> REPO[Repositories]
    REPO --> DB[(MongoDB)]
```

| Layer | Pattern |
|-------|---------|
| Backend | Controller → Service → Repository |
| Frontend | Pages → Hooks → Services → API |
| Validation | Joi (API) + Mongoose (DB) + React Hook Form (UI) |
| Errors | ApiError → global handler → normalizeApiError → ErrorAlert |

**Documentation:**
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System design and diagrams
- [docs/STATE_MACHINE.md](docs/STATE_MACHINE.md) — Ticket status workflow
- [docs/DATABASE.md](docs/DATABASE.md) — Collections, schemas, indexes

---

## AI Workflow

This project was built and documented with **AI-assisted development** using Cursor.

| Artifact | Purpose |
|----------|---------|
| [Cursor_Prompts.md](Cursor_Prompts.md) | Reusable prompts for setup, UI, debugging |
| [cursor-rules-or-instructions.md](cursor-rules-or-instructions.md) | Agent guidelines |
| [.cursor/rules/project-rules.mdc](.cursor/rules/project-rules.mdc) | Persistent Cursor rules |
| [docs/AI_WORKFLOW.md](docs/AI_WORKFLOW.md) | How AI was used in development |
| [docs/PROMPT_HISTORY.md](docs/PROMPT_HISTORY.md) | Prompt evolution log |
| [docs/DESIGN_DECISIONS.md](docs/DESIGN_DECISIONS.md) | Technical decision records |
| [docs/CURSOR_WORKFLOW.md](docs/CURSOR_WORKFLOW.md) | Step-by-step Cursor usage |

---

## Documentation Index

| Document | Description |
|----------|-------------|
| [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | Business and project requirements |
| [docs/USER_STORIES.md](docs/USER_STORIES.md) | User stories by epic |
| [docs/ACCEPTANCE_CRITERIA.md](docs/ACCEPTANCE_CRITERIA.md) | Assessment criteria with status |
| [docs/FUNCTIONAL_REQUIREMENTS.md](docs/FUNCTIONAL_REQUIREMENTS.md) | Numbered functional requirements |
| [docs/NON_FUNCTIONAL_REQUIREMENTS.md](docs/NON_FUNCTIONAL_REQUIREMENTS.md) | Performance, security, UX NFRs |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture |
| [docs/PROJECT_FLOW.md](docs/PROJECT_FLOW.md) | End-to-end project flow narrative |
| [docs/ADR.md](docs/ADR.md) | Architecture decision records |
| [docs/DIAGRAMS.md](docs/DIAGRAMS.md) | Flow and interaction diagrams |
| [docs/API.md](docs/API.md) | REST API reference |
| [docs/DATABASE.md](docs/DATABASE.md) | MongoDB schemas and relationships |
| [docs/STATE_MACHINE.md](docs/STATE_MACHINE.md) | Ticket status transitions |
| [docs/TESTING.md](docs/TESTING.md) | Testing strategy and coverage |
| [FINAL_REVIEW.md](FINAL_REVIEW.md) | Evaluation readiness assessment |
| [spec.md](spec.md) | Technical specification |
| [acceptance-criteria.md](acceptance-criteria.md) | Assessment checklist |

---

## Future Enhancements

- **JWT authentication** — Replace demo `x-user-id` header auth
- **Auth API** — Implement register and login endpoints
- **Dashboard stats API** — Server-side aggregation (`GET /dashboard/stats`)
- **Ticket assignment** — Assign tickets to agents via API and UI
- **Status history** — Audit trail for status transitions
- **Email notifications** — Alert users on ticket updates
- **File attachments** — Upload files to tickets
- **Real-time updates** — WebSocket support
- **Docker Compose** — Containerized local and deployment setup
- **CI/CD pipeline** — GitHub Actions for automated testing
- **OpenAPI / Swagger** — Machine-readable API specification
- **Frontend tests** — Vitest + React Testing Library

---

## License

ISC
