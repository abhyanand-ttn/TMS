# AI Workflow — Ticket Management System

> How AI-assisted development was used to build, debug, and document this project.

---

## 1. Overview

This project was developed as an **AI capability assessment** using **Cursor** as the primary AI-assisted IDE. Development followed a structured workflow:

1. **Define** — Requirements and architecture in markdown (`spec.md`, `project-context.md`)
2. **Scaffold** — AI-generated boilerplate following layered architecture
3. **Implement** — Feature-by-feature with agent prompts constrained by project rules
4. **Test** — Integration tests generated and refined with AI assistance
5. **Debug** — AI-assisted root-cause analysis using logs, terminals, and curl
6. **Document** — AI-generated docs aligned to current implementation

---

## 2. AI Tools Used

| Tool | Role |
|------|------|
| **Cursor Agent** | Code generation, debugging, refactoring, documentation |
| **Cursor Rules** | Persistent constraints (`.cursor/rules/project-rules.mdc`) |
| **Cursor Prompts** | Reusable task templates (`Cursor_Prompts.md`) |
| **Agent Instructions** | Human-readable guidelines (`cursor-rules-or-instructions.md`) |

---

## 3. Development Workflow

```mermaid
flowchart TD
    A[Read project-context.md + spec.md] --> B[Write focused prompt]
    B --> C[Cursor Agent implements]
    C --> D{Matches architecture?}
    D -->|No| E[Refine prompt / revert]
    D -->|Yes| F[Run npm test]
    F --> G{Tests pass?}
    G -->|No| H[AI debug + fix]
    H --> F
    G -->|Yes| I[Manual review]
    I --> J[Commit / document]
```

### 3.1 Prompt Structure (Best Practice)

Effective prompts for this repo include:

1. **Context** — Stack, architecture pattern, relevant file paths
2. **Task** — Specific, bounded change (one feature or bug)
3. **Constraints** — No API changes, minimal diff, run tests
4. **Verification** — How to confirm success (curl, browser, npm test)

### 3.2 What AI Did Well

| Area | AI Contribution |
|------|-----------------|
| Boilerplate | Express routes, Mongoose models, React pages, MUI layout |
| Validation | Joi schemas mirroring Mongoose rules |
| Error handling | `ApiError`, global handler, frontend `normalizeApiError` |
| State machine | `statusTransitions.js` + unit tests |
| Integration tests | Supertest flows for CRUD, status, comments, search |
| UI components | TicketTable, filters, badges, responsive layout |
| Debugging | Log analysis, MongoDB connection diagnosis, proxy errors |

### 3.3 What Required Human Review

| Area | Why |
|------|-----|
| MongoDB credentials | AI must not commit secrets; human sets `.env` |
| Auth model | Demo `x-user-id` accepted for assessment; JWT deferred |
| Atlas IP whitelist | External cloud console action |
| Business rule edge cases | Manual verification of 403/409 scenarios |
| UI polish | Hamburger menu z-index required manual testing on mobile |

---

## 4. Debugging Workflow (AI-Assisted)

```mermaid
flowchart LR
    A[User reports issue] --> B[Paste terminal/log snippet]
    B --> C[AI reads logs + code]
    C --> D[AI tests with curl]
    D --> E[Root cause identified]
    E --> F[Minimal fix applied]
    F --> G[User verifies in browser]
```

### Example: Infinite Dashboard Loader

| Step | Action |
|------|--------|
| 1 | User reported spinner on Dashboard and Create Ticket |
| 2 | AI traced `isAuthReady` blocking in `AuthContext` |
| 3 | Identified slow `/auth/me` + axios retries delaying UI |
| 4 | Fix: unblock UI immediately, validate auth in background with timeout |
| 5 | Fix: `skipRetry` on read endpoints for faster error feedback |

### Example: MongoDB Connection

| Step | Action |
|------|--------|
| 1 | Server log: `bad auth : authentication failed` |
| 2 | AI distinguished IP whitelist vs credential issues |
| 3 | Human updated Atlas password in `.env` |
| 4 | Dev fallback to in-memory DB documented as expected behavior |

---

## 5. Refactoring Workflow

AI refactors in this project follow strict rules:

1. **Never rewrite** the whole project
2. **One concern per change** (e.g., layout fix only, no API changes)
3. **Preserve behavior** — same endpoints, same response shapes
4. **Test after backend changes** — `cd server && npm test`

### Approved Refactor Types

- Extract duplicate access-control helpers (ticket + comment services)
- Remove unused imports and dead code
- Improve comments on complex business logic
- Documentation generation in `docs/`

### Prohibited Without Approval

- Switching auth from `x-user-id` to JWT
- Database schema changes
- New dependencies
- API contract changes

---

## 6. Documentation Workflow

```mermaid
flowchart TD
    A[STEP 1: Analyze repo] --> B[STEP 2: Requirements docs]
    B --> C[STEP 3: AI workflow docs]
    C --> D[STEP 4: Architecture docs]
    D --> E[STEP 5-8: API, DB, Testing docs]
    E --> F[STEP 9: README rewrite]
    F --> G[STEP 15: Final audit]
```

Documentation is generated **from the current codebase**, not aspirational specs. Stubs (501 endpoints) and demo auth are explicitly documented.

---

## 7. Quality Gates

Before considering an AI-generated change complete:

| Gate | Check |
|------|-------|
| Architecture | Controller → Service → Repository (backend) |
| Tests | `cd server && npm test` passes |
| No secrets | `.env` not committed; examples use placeholders |
| Minimal diff | Only requested files changed |
| User-visible | Errors show message + retry, not silent failure |

---

## 8. AI Contribution Summary

| Phase | AI Role | Human Role |
|-------|---------|------------|
| Foundation | Scaffold server + client | Approve structure |
| API | Implement tickets, comments, validation | Review business rules |
| Frontend | Pages, hooks, MUI components | UX testing on mobile |
| Tests | Integration + unit tests | Verify edge cases |
| Debug | Log analysis, fixes | Provide credentials, reproduce |
| Docs | Generate `docs/` folder | Confirm accuracy |

---

## 9. Related Documents

- [PROMPT_HISTORY.md](./PROMPT_HISTORY.md) — Prompt evolution log
- [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md) — Technical choices
- [CURSOR_WORKFLOW.md](./CURSOR_WORKFLOW.md) — Step-by-step Cursor usage
- [../Cursor_Prompts.md](../Cursor_Prompts.md) — Copy-paste prompts
