# Prompt History — Ticket Management System

> Chronological log of how prompts evolved during AI-assisted development.  
> Entries reflect actual project phases and debugging sessions.

---

## Phase 1: Initial Scaffolding

### Prompt 1.1 — Project Bootstrap
```
Create a Support Ticket Management System monorepo with:
- Express backend (Controller → Service → Repository)
- React 18 + Vite + MUI frontend
- MongoDB with Mongoose
- Ticket CRUD, status state machine, comments
Follow REST conventions and consistent JSON responses.
```

**Outcome:** Folder structure, `package.json` files, base Express app, React routing shell.

**Refinement:** Added explicit architecture constraints after first pass generated logic in routes.

---

### Prompt 1.2 — Data Models
```
Create Mongoose models for User, Ticket, Comment per spec.md.
Add indexes for ticket queries (status, createdBy, createdAt).
Use shared enums in server/src/constants/enums.js.
```

**Outcome:** Models with validation, enum constants, repository layer stub.

---

## Phase 2: Backend API

### Prompt 2.1 — Ticket Endpoints
```
Implement ticket routes per spec:
POST/GET /api/tickets, GET/PUT /api/tickets/:id,
PATCH /api/tickets/:id/status, comment endpoints.
Use Joi validation, authenticate middleware, ApiError for failures.
Do not put business logic in controllers.
```

**Outcome:** Full ticket + comment API with integration tests.

**Manual fix:** Ensured status changes only via PATCH, not PUT.

---

### Prompt 2.2 — State Machine
```
Implement ticket status transitions in server/src/utils/statusTransitions.js.
Enforce in ticket.service.updateStatus.
Return 409 with allowed transitions on invalid change.
Add unit tests for all valid and invalid transitions.
```

**Outcome:** `statusTransitions.js` + `statusTransitions.test.js`.

---

## Phase 3: Frontend

### Prompt 3.1 — Pages and Hooks
```
Build five pages: Dashboard, TicketList, Create, Detail, Edit.
Use Pages → Hooks → Services → API pattern.
Add loading, error, retry via useApi and RequestState.
Debounce search 400ms. Sync filters to URL.
```

**Outcome:** All pages connected to API with MUI components.

---

### Prompt 3.2 — Jira-Style UI
```
Improve UI to feel like Jira — clean, professional, task-focused.
Use existing theme (#0052CC primary). Responsive table/cards.
Do not change API contracts.
```

**Outcome:** Atlassian-inspired theme, StatCards, StatusBadge, PriorityChip, layout polish.

---

## Phase 4: Agent Instructions

### Prompt 4.1 — Cursor Rules
```
Create cursor-rules-or-instructions.md and .cursor/rules/project-rules.mdc
with mandatory rules: minimal diffs, no rewrite, run tests, no secrets.
```

**Outcome:** Persistent agent rules for all Cursor sessions.

---

### Prompt 4.2 — Reusable Prompts
```
Create Cursor_Prompts.md with templates for:
- Project setup
- Jira UI improvement
- Bug fixing
- Dashboard fixing
```

**Outcome:** `Cursor_Prompts.md` at repo root.

---

## Phase 5: Debugging Sessions

### Prompt 5.1 — Run Client and Server
```
run client and server
```

**Outcome:** Both dev servers started. Identified timing issue (client before server → ECONNREFUSED).

**Lesson added to prompts:** Start server first; refresh browser after both are up.

---

### Prompt 5.2 — MongoDB Connection
```
Server log shows MongoDB unavailable / bad auth.
What's wrong?
```

**Evolution:**
1. First diagnosis: IP not whitelisted → user added IP in Atlas
2. Second diagnosis: `bad auth` → wrong password / wrong cluster in `.env`
3. Documented: placeholder `<db_password>` must be replaced

**Prompt refinement:** Setup prompt now includes Atlas IP whitelist + password verification steps.

---

### Prompt 5.3 — Hamburger Menu Not Clickable
```
hamburger menu not clickable
```

**Root cause:** AppBar `position: sticky` inside horizontal flex; modal backdrop z-index above AppBar.

**Fix prompt pattern:**
```
Fix mobile hamburger menu in Navbar/AppLayout.
Use fixed AppBar, z-index above drawer modal, toggle drawer on click.
Do not change routes or API.
```

**Outcome:** `Navbar.jsx` + `AppLayout.jsx` layout fix.

---

### Prompt 5.4 — Infinite Loader on Dashboard
```
Dashboard and Create Ticket show loader forever.
```

**Root cause:** `AuthContext` blocked `isAuthReady` until slow `/auth/me` + retries completed.

**Fix:**
- Unblock UI immediately with cached user
- Background validation with 8s timeout
- `skipRetry` on auth and read endpoints

**Outcome:** `AuthContext.jsx`, `DashboardPage.jsx`, `CreateTicketPage.jsx`, `ticketService.js`.

---

## Phase 6: Documentation (Evaluation)

### Prompt 6.1 — Repository Documentation Audit
```
You are a Senior Software Architect and AI Engineering Reviewer.
Improve repository for 95+/100 AI-assisted evaluation.
Work step by step. Do not break functionality.
STEP 1: Analyze entire project.
STEP 2: Create docs/ with requirements...
```

**Outcome:** Structured 16-step documentation plan; `docs/` folder creation in progress.

---

## Prompt Evolution Patterns

| Early Prompt | Problem | Evolved Prompt |
|--------------|---------|----------------|
| "Fix the bug" | Too vague | Include terminal output, file path, expected vs actual |
| "Make it work" | Scope creep | Specify layer (frontend only), list files to touch |
| "Add auth" | JWT half-implemented | "Document as planned; do not implement JWT without spec update" |
| "Improve UI" | API changes | "UI only; no API contract changes" |
| "Set up project" | Missing env steps | Full checklist with verify curl commands |

---

## Effective Prompt Template

```markdown
**Context:** [stack, architecture, relevant files]
**Problem:** [what's broken or what's needed]
**Expected:** [correct behavior]
**Constraints:** [no API changes, minimal diff, run tests]
**Verify:** [how to confirm fix]
```

---

## Anti-Patterns Observed

| Anti-Pattern | Result | Better Approach |
|--------------|--------|-----------------|
| "Rewrite the app" | Large risky diff | Bounded feature prompt |
| No log output | Wrong diagnosis | Paste terminal lines or screenshot |
| Changing `.env.example` with real password | Security leak | Placeholders only |
| `console.log(MONGODB_URI)` for debug | Credential exposure | Use logger without secrets |
| Starting only client | ECONNREFUSED proxy errors | Start server first |

---

## Related Documents

- [AI_WORKFLOW.md](./AI_WORKFLOW.md)
- [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md)
- [CURSOR_WORKFLOW.md](./CURSOR_WORKFLOW.md)
- [../Cursor_Prompts.md](../Cursor_Prompts.md)
