# Cursor Rules & Agent Instructions

Guidelines for AI agents working on this repository.

> Persistent rules also live in `.cursor/rules/project-rules.mdc` (always applied).

---

## 0. Project Rules (Mandatory)

| Rule | Requirement |
|------|-------------|
| Scope | Never rewrite the whole project; modify only requested files |
| Architecture | Ask before changing architecture; follow clean architecture |
| Responses | Keep under 250 lines |
| Design | SOLID, reusable components, no duplicate code |
| Async | Use async/await |
| Errors | Proper error handling everywhere |
| Functions | Keep small and focused |
| Quality | Production-ready code |
| API | Follow REST conventions |
| Safety | Never remove existing functionality |

---

## 1. Read First

Before making changes, review:

1. `project-context.md` — scope and architecture
2. `spec.md` — data models, APIs, business rules
3. `acceptance-criteria.md` — done conditions
4. `README.md` — setup and API reference

---

## 2. Architecture Rules

### Backend
- Follow **Controller → Service → Repository** — no business logic in controllers or routes
- Use `asyncHandler` for async route handlers
- Throw `ApiError` from services; let `errorHandler` format responses
- Validate all inputs with Joi middleware before controllers
- Status changes must go through `statusTransitions` helper

### Frontend
- Pages are thin — use hooks (`useTickets`, `useApi`) and `services/`
- Reusable UI in `components/`; no duplicate form or filter logic
- API calls only through `services/` + `api/axios` — never raw fetch in pages
- Use React Hook Form for forms; MUI for UI

---

## 3. Code Style

- Match existing naming, folder structure, and formatting
- Minimal diffs — do not refactor unrelated code
- No new dependencies unless justified and pinned
- No hardcoded credentials or secrets
- No `eval`, permissive CORS, or auth bypasses

---

## 4. What NOT to Do

- Do not push to `main` — use branch `cursor/<ticket>-<summary>`
- Do not modify backend when task is frontend-only (and vice versa)
- Do not generate implementation code when asked for architecture/docs only
- Do not skip tests when changing API behavior
- Do not commit `.env` files

---

## 5. Testing Requirements

When changing backend logic:

- Update or add tests in `server/tests/`
- Run `cd server && npm test` before finishing
- Integration tests use MongoDB Memory Server — no external DB needed

---

## 6. Common Commands

```bash
# Backend
cd server && npm run dev
cd server && npm test

# Frontend
cd client && npm run dev
cd client && npm run build
```

---

## 7. Auth (Current)

API expects header: `x-user-id: <MongoDB User _id>`

Frontend stores user in `AuthContext` (localStorage). JWT auth is future work — do not half-implement without spec update.

---

## 8. Response Format

Always return:

```json
{ "success": true, "data": {} }
{ "success": false, "message": "...", "errors": [] }
```

Use correct HTTP status: 200, 201, 400, 401, 403, 404, 409, 500.

---

## 9. Commit & PR Guidance

- One logical change per commit
- Commit message: what + why (not just what)
- PR summary: changes, test plan, files touched
- Do not commit unless explicitly asked

---

## 10. Task Prioritization

When unsure, prefer in this order:

1. Correctness (business rules, validation)
2. Tests
3. User-visible error handling
4. Documentation
5. Nice-to-have UI polish
