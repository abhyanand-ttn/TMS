# Acceptance Criteria — Ticket Management System

> Mirrors the assessment checklist with **implementation status** based on the current codebase.  
> Root copy: [../acceptance-criteria.md](../acceptance-criteria.md)

---

## AC-1: Project Setup

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Backend starts on configured `PORT` with MongoDB connected | ✅ Pass* | `server/src/server.js`, `server/src/config/db.js` — *Atlas or in-memory fallback in dev |
| Frontend starts on port 5173 and proxies `/api` to backend | ✅ Pass | `client/vite.config.js` |
| Environment variables documented in `.env.example` files | ✅ Pass | `server/.env.example`, `client/.env.example` |

---

## AC-2: Create Ticket

| Criterion | Status | Evidence |
|-----------|--------|----------|
| `POST /api/tickets` returns **201** with valid payload | ✅ Pass | `tests/integration/tickets.test.js` |
| Ticket defaults to `open` status and `medium` priority | ✅ Pass | `Ticket` model defaults, integration tests |
| `createdBy` is set from authenticated user | ✅ Pass | `ticket.service.createTicket` |
| Invalid payload returns **400** with validation message | ✅ Pass | Joi validator + integration tests |
| Missing auth returns **401** | ✅ Pass | `auth.js` middleware + integration tests |

---

## AC-3: Update Ticket

| Criterion | Status | Evidence |
|-----------|--------|----------|
| `PUT /api/tickets/:id` returns **200** with updated fields | ✅ Pass | Integration tests |
| Customer can update only own tickets | ✅ Pass | `ticket.service.updateTicket` access check |
| Non-existent ticket returns **404** | ✅ Pass | Integration tests |

---

## AC-4: Valid Status Change

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Agent can transition: open → in_progress | ✅ Pass | Integration tests |
| Agent can transition: in_progress → resolved → closed | ✅ Pass | Integration tests |
| Agent can transition: open → cancelled | ✅ Pass | Integration tests |
| Valid change returns **200** with updated status | ✅ Pass | `PATCH /api/tickets/:id/status` |

---

## AC-5: Invalid Status Change

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Disallowed transition returns **409** with clear message | ✅ Pass | `statusTransitions.js` + integration tests |
| Customer attempting status change returns **403** | ✅ Pass | Route `authorize('agent', 'admin')` + tests |
| Terminal states (closed, cancelled) cannot transition | ✅ Pass | Unit tests in `statusTransitions.test.js` |

---

## AC-6: Add Comment

| Criterion | Status | Evidence |
|-----------|--------|----------|
| `POST /api/tickets/:id/comments` returns **201** | ✅ Pass | Integration tests |
| Comment stores message, ticketId, createdBy | ✅ Pass | `Comment` model + `comment.service` |
| Empty message returns **400** | ✅ Pass | `comment.validator` + tests |
| Missing ticket returns **404** | ✅ Pass | Integration tests |

---

## AC-7: Search Ticket

| Criterion | Status | Evidence |
|-----------|--------|----------|
| `GET /api/tickets?search=` filters by title (case-insensitive) | ✅ Pass | `ticket.repository.findWithFilters` |
| Search matches description text | ✅ Pass | Integration tests |
| No match returns empty array with **200** | ✅ Pass | Repository returns `[]` |

---

## AC-8: Filter Ticket

| Criterion | Status | Evidence |
|-----------|--------|----------|
| `GET /api/tickets?status=` returns only matching status | ✅ Pass | Integration tests |
| Search and status can be combined | ✅ Pass | Integration tests |
| Customer list returns only own tickets | ✅ Pass | `ticket.service.getTickets` role filter |
| Agent list returns all tickets | ✅ Pass | Service layer role branch |

---

## AC-9: Frontend Integration

| Criterion | Status | Evidence |
|-----------|--------|----------|
| All five pages render and navigate correctly | ✅ Pass | Dashboard, List, Create, Detail, Edit (+ Settings) |
| Forms validate input before submit | ✅ Pass | `TicketForm` + React Hook Form |
| API errors display to user; retry available on fetch failures | ✅ Pass | `RequestState`, `ErrorAlert`, `useApi.retry` |
| Success toasts on create, update, status change, comment | ✅ Pass | `ToastContext` + mutation hooks |
| Search is debounced; results load from server | ✅ Pass | `useDebounce` (400ms), `useTicketList` |

---

## AC-10: Architecture & Quality

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Backend uses Controller → Service → Repository | ✅ Pass | `server/src/` structure |
| Consistent error JSON from global handler | ✅ Pass | `errorHandler.js` |
| No hardcoded secrets in source code | ✅ Pass | Source clean; `.env.example` uses placeholders only |
| Integration test suite passes | ✅ Pass | `cd server && npm test` |

---

## AC-11: Documentation

| Criterion | Status | Evidence |
|-----------|--------|----------|
| README covers install, env, run, test, and API list | ✅ Pass | `README.md` |
| Assessment docs present and accurate | ✅ Pass | `spec.md`, `project-context.md`, `docs/` |

---

## Definition of Done

A feature is complete when:

1. API and/or UI behavior matches spec
2. Relevant acceptance criteria pass
3. No new linter or test regressions
4. Changes are minimal and follow existing patterns

---

## Summary

| Group | Pass | Partial | Fail |
|-------|------|---------|------|
| AC-1 to AC-11 | 11 | 0 | 0 |

**Overall assessment readiness:** High — all acceptance criteria pass. See [FINAL_REVIEW.md](../FINAL_REVIEW.md).
