# Tasks

Phased delivery order for the Support Ticket Management System.

## Phase 1 — Foundation
- [x] Define architecture and folder structure
- [x] Scaffold Express server (env, logger, error handler, async handler)
- [x] Configure MongoDB connection
- [x] Scaffold React app (Vite, MUI theme, routing)

## Phase 2 — Data Layer
- [x] Create Mongoose models: User, Ticket, Comment
- [x] Add schema validation and indexes
- [x] Define shared enums (roles, statuses, priorities)

## Phase 3 — Backend API
- [x] Implement repository layer
- [x] Implement ticket and comment services
- [x] Implement ticket controllers and routes
- [x] Add Joi validators for all inputs
- [x] Wire authentication middleware (`x-user-id`)

## Phase 4 — Status State Machine
- [x] Create reusable transition helper
- [x] Enforce valid/invalid transitions in service layer
- [x] Return descriptive 409 error messages
- [x] Unit test state machine

## Phase 5 — Frontend
- [x] Build reusable components (forms, filters, badges, layout)
- [x] Implement all five pages
- [x] Connect Axios service layer to API
- [x] Add loading, error, retry, and toast handling
- [x] Implement debounced search and status filter

## Phase 6 — Testing
- [x] Integration tests: create, update, status, comment
- [x] Integration tests: search and filter
- [x] Health check tests
- [x] Use MongoDB Memory Server for test isolation

## Phase 7 — Documentation
- [x] README with setup and API reference
- [x] Assessment docs (context, spec, tasks, acceptance criteria)
- [x] Cursor agent instructions

---

## Backlog (Future)

- [ ] JWT authentication (register, login, protected routes)
- [ ] `GET /tickets/:id/comments`
- [ ] `GET /dashboard/stats` API
- [ ] Ticket assignment UI and API
- [ ] Status history audit log
- [ ] Swagger / OpenAPI docs
- [ ] Docker Compose setup
- [ ] Frontend unit tests (Vitest)
- [ ] CI pipeline (GitHub Actions)
