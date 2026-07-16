# Functional Requirements — Ticket Management System

> Numbered requirements mapped to **current implementation**.  
> Status: **Implemented** | **Partial** | **Planned**

---

## FR-1: Authentication & Authorization

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-1.1 | System shall authenticate API requests via `x-user-id` header containing a valid User ObjectId | Implemented | `server/src/middleware/auth.js` |
| FR-1.2 | System shall reject requests without valid user ID with HTTP 401 | Implemented | `authenticate` middleware |
| FR-1.3 | System shall load user record and attach to `req.user` | Implemented | `userRepository.findById` |
| FR-1.4 | System shall enforce role-based authorization on protected routes | Implemented | `authorize(...roles)` middleware |
| FR-1.5 | System shall seed demo users in development environment | Implemented | `server/src/config/seed.js` |
| FR-1.6 | System shall expose `GET /api/dev/users` in development only | Implemented | `server/src/routes/dev.routes.js` |
| FR-1.7 | System shall expose `GET /api/auth/me` for profile validation | Implemented | `auth.controller.getMe` |
| FR-1.8 | System shall support user registration via `POST /api/auth/register` | Planned | Returns 501 |
| FR-1.9 | System shall support user login via `POST /api/auth/login` | Planned | Returns 501 |
| FR-1.10 | Frontend shall persist user session in localStorage | Implemented | `AuthContext`, `AUTH_STORAGE_KEY` |
| FR-1.11 | Frontend shall auto-select demo customer in development when no valid session | Implemented | `AuthContext.loginDemoUser` |

---

## FR-2: Ticket Management

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-2.1 | System shall allow authenticated users to create tickets | Implemented | `POST /api/tickets` |
| FR-2.2 | Created tickets shall default to status `open` and priority `medium` | Implemented | Mongoose schema defaults |
| FR-2.3 | `createdBy` shall be set from authenticated user | Implemented | `ticket.service.createTicket` |
| FR-2.4 | System shall list tickets with pagination | Implemented | `GET /api/tickets` + `listQuery` validator |
| FR-2.5 | Customers shall see only tickets they created | Implemented | Service-layer filter |
| FR-2.6 | Agents/admins shall see all tickets | Implemented | Service-layer filter |
| FR-2.7 | System shall return single ticket by ID | Implemented | `GET /api/tickets/:id` |
| FR-2.8 | Customers shall access only their own tickets by ID | Implemented | `canAccessTicket` check |
| FR-2.9 | System shall update ticket title, description, priority | Implemented | `PUT /api/tickets/:id` |
| FR-2.10 | Status shall not be updatable via PUT | Implemented | `update` validator excludes status |
| FR-2.11 | System shall support ticket priorities: low, medium, high, urgent | Implemented | Enum in model + validator |

---

## FR-3: Status Workflow

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-3.1 | Only agents/admins may change ticket status | Implemented | Route + service authorization |
| FR-3.2 | Valid transition: open → in_progress | Implemented | `statusTransitions.js` |
| FR-3.3 | Valid transition: open → cancelled | Implemented | `statusTransitions.js` |
| FR-3.4 | Valid transition: in_progress → resolved | Implemented | `statusTransitions.js` |
| FR-3.5 | Valid transition: in_progress → cancelled | Implemented | `statusTransitions.js` |
| FR-3.6 | Valid transition: resolved → closed | Implemented | `statusTransitions.js` |
| FR-3.7 | closed and cancelled are terminal states | Implemented | `TERMINAL_STATUSES` |
| FR-3.8 | Invalid transitions return HTTP 409 with message | Implemented | `validateStatusTransition` |
| FR-3.9 | Frontend shall show status actions only to agents | Implemented | `TicketDetailPage` + `isAgent` |

---

## FR-4: Comments

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-4.1 | Authenticated users may add comments to accessible tickets | Implemented | `POST /api/tickets/:id/comments` |
| FR-4.2 | Comments shall store message, ticketId, createdBy, createdAt | Implemented | `Comment` model |
| FR-4.3 | System shall list comments for a ticket | Implemented | `GET /api/tickets/:id/comments` |
| FR-4.4 | Empty comment message shall return 400 | Implemented | Joi validator |
| FR-4.5 | Comment on non-existent ticket shall return 404 | Implemented | Service layer |
| FR-4.6 | Frontend shall display comments and activity timeline | Implemented | `CommentList`, `ActivityTimeline` |

---

## FR-5: Search & Filter

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-5.1 | System shall search tickets by title (case-insensitive) | Implemented | MongoDB `$regex` in repository |
| FR-5.2 | System shall search tickets by description | Implemented | Repository `$or` query |
| FR-5.3 | System shall filter tickets by status | Implemented | `listQuery.status` |
| FR-5.4 | Search and status filter shall be combinable | Implemented | Repository query builder |
| FR-5.5 | Frontend shall debounce search input (400ms) | Implemented | `useDebounce` |
| FR-5.6 | Frontend shall sync filters to URL query params | Implemented | `useTicketFilters` |
| FR-5.7 | Navbar global search shall navigate to ticket list | Implemented | `Navbar.handleSearch` |

---

## FR-6: Dashboard

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-6.1 | Dashboard shall display ticket count by status | Implemented | Client-side from `useDashboardTickets` |
| FR-6.2 | Dashboard shall show recent tickets (top 5) | Implemented | `DashboardPage` sort + slice |
| FR-6.3 | Dashboard shall provide create ticket action | Implemented | `PageHeader` action button |
| FR-6.4 | Dedicated stats API `GET /api/dashboard/stats` | Planned | Returns 501 |

---

## FR-7: Frontend Pages

| ID | Requirement | Status | Route |
|----|-------------|--------|-------|
| FR-7.1 | Dashboard page | Implemented | `/` |
| FR-7.2 | Ticket list page | Implemented | `/tickets` |
| FR-7.3 | Create ticket page | Implemented | `/tickets/new` |
| FR-7.4 | Ticket detail page | Implemented | `/tickets/:id` |
| FR-7.5 | Edit ticket page | Implemented | `/tickets/:id/edit` |
| FR-7.6 | Settings page | Implemented | `/settings` |
| FR-7.7 | Not found page | Implemented | `*` inside layout |

---

## FR-8: API Infrastructure

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-8.1 | Health check endpoint | Implemented | `GET /api/health` |
| FR-8.2 | Database connectivity guard on API routes | Implemented | `ensureDb` middleware |
| FR-8.3 | Request validation with Joi | Implemented | `validate.js` middleware |
| FR-8.4 | Consistent success response shape | Implemented | `{ success: true, data }` |
| FR-8.5 | Consistent error response shape | Implemented | `{ success: false, message, errors? }` |
| FR-8.6 | List agent users API | Planned | `GET /api/users/agents` returns 501 |

---

## FR-9: Ticket Assignment

| ID | Requirement | Status | Implementation |
|----|-------------|--------|----------------|
| FR-9.1 | Ticket model supports `assignedTo` field | Partial | Schema field exists |
| FR-9.2 | API to assign ticket to agent | Planned | No endpoint |
| FR-9.3 | UI for assignment | Planned | Not implemented |

---

## Requirement Traceability Matrix

| Feature Area | FR IDs | Tests |
|--------------|--------|-------|
| Create ticket | FR-2.1–2.3 | `tickets.test.js` |
| Update ticket | FR-2.9 | `tickets.test.js` |
| Status workflow | FR-3.1–3.8 | `tickets.test.js`, `statusTransitions.test.js` |
| Comments | FR-4.1–4.3 | `tickets.test.js` |
| Search/filter | FR-5.1–5.4 | `tickets.test.js` |
| Auth | FR-1.1–1.4 | Manual + integration (401 cases) |
| Health | FR-8.1 | `health.test.js` |
