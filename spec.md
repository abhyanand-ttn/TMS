# Specification

## 1. Data Models

### User
| Field | Type | Rules |
|-------|------|-------|
| name | String | Required, 2–100 chars |
| email | String | Required, unique, valid email |
| role | Enum | customer, agent, admin |

### Ticket
| Field | Type | Rules |
|-------|------|-------|
| title | String | Required, 3–200 chars |
| description | String | Required, 10–5000 chars |
| priority | Enum | low, medium, high, urgent (default: medium) |
| status | Enum | open, in_progress, resolved, closed, cancelled (default: open) |
| assignedTo | ObjectId → User | Optional |
| createdBy | ObjectId → User | Required |
| createdAt / updatedAt | Date | Auto-managed |

### Comment
| Field | Type | Rules |
|-------|------|-------|
| ticketId | ObjectId → Ticket | Required |
| message | String | Required, 1–2000 chars |
| createdBy | ObjectId → User | Required |
| createdAt | Date | Auto-managed |

---

## 2. API Endpoints

Base: `/api` — all ticket routes require `x-user-id` header.

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/health` | Public | Health check |
| POST | `/tickets` | Auth | Create ticket |
| GET | `/tickets` | Auth | List tickets |
| GET | `/tickets/:id` | Auth | Get ticket |
| PUT | `/tickets/:id` | Owner/Agent | Update ticket |
| PATCH | `/tickets/:id/status` | Agent/Admin | Change status |
| POST | `/tickets/:id/comments` | Auth | Add comment |

### List Query Params
- `search` — keyword (title, description)
- `status` — filter by status
- `page`, `limit`, `sort` — pagination

### Response Contract
- Success: `{ success: true, data }` or `{ success: true, data, pagination }`
- Error: `{ success: false, message, errors? }`

---

## 3. Status State Machine

| From | Allowed To |
|------|------------|
| open | in_progress, cancelled |
| in_progress | resolved, cancelled |
| resolved | closed |
| closed | *(none)* |
| cancelled | *(none)* |

Invalid transitions return **409**.

---

## 4. Access Control

| Action | Customer | Agent/Admin |
|--------|----------|-------------|
| List tickets | Own only | All |
| View ticket | Own only | All |
| Create ticket | Yes | Yes |
| Update ticket | Own only | All |
| Change status | No | Yes |
| Add comment | Own ticket | All accessible |

---

## 5. Frontend Pages

| Page | Route | Purpose |
|------|-------|---------|
| Dashboard | `/` | Ticket stats overview |
| Ticket List | `/tickets` | Search, filter, paginate |
| Create Ticket | `/tickets/new` | New ticket form |
| Ticket Details | `/tickets/:id` | View, comment, status actions |
| Edit Ticket | `/tickets/:id/edit` | Update ticket fields |

---

## 6. Non-Functional Requirements

- Responsive UI (mobile + desktop)
- Server-side search and filtering
- Debounced keyword search (client)
- Loading, error, retry, and success toast (client)
- API retry for transient failures (client)
- Rate limiting and security headers (server)
- Structured logging (server)
- Integration tests for core flows (server)

---

## 7. Known Gaps (Planned)

- JWT auth (`/auth/register`, `/auth/login`)
- `GET /tickets/:id/comments`
- `GET /dashboard/stats`
- Ticket assignment workflow
