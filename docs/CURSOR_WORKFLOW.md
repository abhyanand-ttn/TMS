# Cursor Workflow — Ticket Management System

> Practical guide for using Cursor effectively on this repository.

---

## 1. Prerequisites

Before starting a Cursor session:

1. Read `project-context.md` and `spec.md`
2. Ensure `.cursor/rules/project-rules.mdc` is active (always applied)
3. Copy relevant section from `Cursor_Prompts.md` if task matches a template
4. Have both terminals ready: `server/` and `client/`

---

## 2. Session Setup

### 2.1 Open the Project
```bash
cd Ticket-Management-system
cursor .
```

### 2.2 Start Dev Servers (Manual)
```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

### 2.3 Verify
- Server: `MongoDB connected` or in-memory fallback message
- Client: http://localhost:5173
- API: `curl http://localhost:5000/api/health`

---

## 3. Cursor Modes

| Mode | Use When |
|------|----------|
| **Agent** | Implementing features, fixing bugs, running commands |
| **Ask** | Understanding code, reviewing architecture (read-only) |
| **Plan** | Large changes with trade-offs (e.g., JWT migration) |

**Default for this project:** Agent mode with explicit constraints in prompt.

---

## 4. Standard Workflow

```mermaid
flowchart TD
    A[Open Cursor] --> B[Read rules + spec]
    B --> C[Write focused prompt]
    C --> D[Agent implements]
    D --> E[Review diff]
    E --> F{Backend changed?}
    F -->|Yes| G[npm test]
    F -->|No| H[Browser verify]
    G --> H
    H --> I[Commit if asked]
```

---

## 5. Prompting by Task Type

### 5.1 New Feature (Backend)
```
Implement [feature] in server/src/.
Follow Controller → Service → Repository.
Add Joi validation. Throw ApiError from services.
Add/update tests in server/tests/.
Run cd server && npm test before finishing.
Do not change unrelated files.
```

### 5.2 New Feature (Frontend)
```
Implement [feature] in client/src/.
Use Pages → Hooks → Services → API.
Use existing MUI components and theme.
Show loading/error via RequestState or ErrorAlert.
Do not call fetch directly from pages.
```

### 5.3 Bug Fix
```
Bug: [description]
File: [path or @reference]
Expected: [behavior]
Actual: [behavior]
Paste: [terminal output]

Fix with minimal diff. Do not change API contracts.
```

### 5.4 UI Improvement
```
Improve [component/page] UI only.
Match theme in client/src/theme/theme.js.
Keep responsive behavior. No API changes.
```

### 5.5 Documentation
```
Generate docs/[FILE].md reflecting CURRENT implementation.
Include stubs and limitations honestly.
Do not change source code.
```

---

## 6. Using @ References

| Reference | Purpose |
|-----------|---------|
| `@README.md` | Setup and API overview |
| `@spec.md` | Data models and business rules |
| `@acceptance-criteria.md` | Done conditions |
| `@server/src/...` | Backend file context |
| `@client/src/...` | Frontend file context |
| `@terminals/1.txt` | Paste terminal output for debugging |

**Tip:** Reference specific terminal lines when reporting proxy or MongoDB errors.

---

## 7. Project Rules (Always Applied)

From `.cursor/rules/project-rules.mdc`:

- Never rewrite the whole project
- Modify only requested files
- Minimal diffs
- Run `cd server && npm test` after backend changes
- No secrets in code or commits
- Keep responses under 250 lines

---

## 8. Branch Strategy

Cloud agents must use:
```
cursor/<ticket>-<summary>
```

Never push directly to `main` or release branches.

---

## 9. Debugging Checklist in Cursor

When something fails, prompt Cursor with:

```
1. Read server terminal and client terminal
2. Check server/logs/combined.log (last 20 lines)
3. curl API with x-user-id header
4. Identify root cause
5. Apply minimal fix
```

### Common Issues Quick Reference

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| `ECONNREFUSED 127.0.0.1:5000` | Server not running | Start `npm run dev` in server |
| `bad auth` in server log | Wrong MongoDB password | Update `server/.env` |
| Infinite loader | Auth init blocked | See `AuthContext` timeout fix |
| Hamburger not clickable | z-index / AppBar position | Fixed AppBar above modal |
| 401 on tickets | Stale localStorage user | Clear storage or Set User dialog |

---

## 10. Testing in Cursor

```bash
cd server && npm test
```

Prompt after backend changes:
```
Run server tests and fix any failures.
Do not change test expectations unless API behavior intentionally changed.
```

---

## 11. Documentation Steps (Evaluation)

Follow the 16-step plan sequentially. After each step:

1. List files created
2. Summarize improvements
3. Wait for confirmation before next step

Current progress:
- [x] Step 1 — Project analysis
- [x] Step 2 — Requirements docs
- [x] Step 3 — AI workflow docs
- [ ] Step 4 — Architecture docs
- [ ] Steps 5–16 — Pending

---

## 12. What Not to Ask Cursor

| Request | Why |
|---------|-----|
| "Rewrite entire project" | Violates project rules |
| "Implement JWT quickly" | Out of scope without spec update |
| "Commit and push to main" | Branch safety rules |
| "Add real password to .env.example" | Security violation |
| "Change API response format" | Breaks frontend contract |

---

## 13. File Map for Cursor Context

| Need | Open / Reference |
|------|------------------|
| API routes | `server/src/routes/` |
| Business logic | `server/src/services/` |
| State machine | `server/src/utils/statusTransitions.js` |
| Auth | `server/src/middleware/auth.js`, `client/src/context/AuthContext.jsx` |
| Ticket UI | `client/src/pages/`, `client/src/components/tickets/` |
| API client | `client/src/api/axios.js`, `client/src/services/` |
| Tests | `server/tests/integration/` |
| Prompts | `Cursor_Prompts.md` |
| Requirements | `docs/REQUIREMENTS.md` |

---

## 14. Related Documents

- [AI_WORKFLOW.md](./AI_WORKFLOW.md)
- [PROMPT_HISTORY.md](./PROMPT_HISTORY.md)
- [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md)
- [../cursor-rules-or-instructions.md](../cursor-rules-or-instructions.md)
- [../Cursor_Prompts.md](../Cursor_Prompts.md)
