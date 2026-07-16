# State Machine — Ticket Status Workflow

> Documents the **ticket status state machine** as implemented in the current codebase.  
> Source of truth: `server/src/utils/statusTransitions.js`

---

## 1. Overview

Every support ticket has a `status` field that governs its lifecycle. Status changes are:

- **Server-enforced** — validated in `ticket.service.updateStatus()`
- **Agent/admin only** — customers cannot change status (403)
- **Not updatable via PUT** — only `PATCH /api/tickets/:id/status`
- **Unit tested** — `server/tests/unit/statusTransitions.test.js`

New tickets are created with status **`open`** (Mongoose default).

---

## 2. States

| State | Label | Type | Description |
|-------|-------|------|-------------|
| `open` | Open | Initial | Ticket created; awaiting agent action |
| `in_progress` | In Progress | Active | Agent is working on the ticket |
| `resolved` | Resolved | Active | Issue fixed; pending closure |
| `closed` | Closed | **Terminal** | Ticket completed successfully |
| `cancelled` | Cancelled | **Terminal** | Ticket withdrawn or voided |

### 2.1 State Diagram

```mermaid
stateDiagram-v2
    [*] --> open : Create ticket

    open --> in_progress : Agent starts work
    open --> cancelled : Cancel ticket

    in_progress --> resolved : Issue fixed
    in_progress --> cancelled : Cancel ticket

    resolved --> closed : Confirm closure

    closed --> [*]
    cancelled --> [*]
```

### 2.2 Terminal States

```javascript
TERMINAL_STATUSES = ['closed', 'cancelled']
```

Once a ticket reaches `closed` or `cancelled`:
- No further status transitions are allowed
- API returns **409** with message: *"Cannot change status from 'Closed' because it is a terminal state"*
- Frontend `StatusActions` shows: *"No status transitions available."*

---

## 3. Events

In this system, an **event** is a status change request initiated by an agent or admin.

| Event | Trigger | API |
|-------|---------|-----|
| `START_WORK` | Agent begins handling ticket | `PATCH /status` → `in_progress` |
| `RESOLVE` | Agent marks issue fixed | `PATCH /status` → `resolved` |
| `CLOSE` | Agent confirms completion | `PATCH /status` → `closed` |
| `CANCEL` | Agent cancels ticket | `PATCH /status` → `cancelled` |

### 3.1 Event-to-Transition Mapping

| Current State | Event (target status) | Result State |
|---------------|----------------------|--------------|
| `open` | → `in_progress` | `in_progress` |
| `open` | → `cancelled` | `cancelled` |
| `in_progress` | → `resolved` | `resolved` |
| `in_progress` | → `cancelled` | `cancelled` |
| `resolved` | → `closed` | `closed` |

---

## 4. Transitions

### 4.1 Allowed Transitions Table

| From \ To | open | in_progress | resolved | closed | cancelled |
|-----------|:----:|:-----------:|:--------:|:------:|:---------:|
| **open** | — | ✅ | ❌ | ❌ | ✅ |
| **in_progress** | ❌ | — | ✅ | ❌ | ✅ |
| **resolved** | ❌ | ❌ | — | ✅ | ❌ |
| **closed** | ❌ | ❌ | ❌ | — | ❌ |
| **cancelled** | ❌ | ❌ | ❌ | ❌ | — |

### 4.2 Transition Map (Code)

```javascript
// server/src/utils/statusTransitions.js
ALLOWED_TRANSITIONS = {
  open:         ['in_progress', 'cancelled'],
  in_progress:  ['resolved', 'cancelled'],
  resolved:     ['closed'],
  closed:       [],
  cancelled:    [],
};
```

Frontend mirrors this map in `client/src/utils/constants.js` for UI button rendering.

### 4.3 Happy-Path Flows

**Standard resolution:**
```
open → in_progress → resolved → closed
```

**Early cancellation:**
```
open → cancelled
```

**Cancellation during work:**
```
open → in_progress → cancelled
```

```mermaid
flowchart LR
    subgraph Standard["Standard Path"]
        A[open] --> B[in_progress]
        B --> C[resolved]
        C --> D[closed]
    end

    subgraph Cancel["Cancellation Paths"]
        E[open] --> F[cancelled]
        G[in_progress] --> F
    end
```

---

## 5. Invalid Transitions

### 5.1 Rejected Transitions (Examples)

| From | To | Reason |
|------|-----|--------|
| `open` | `resolved` | Must go through `in_progress` first |
| `open` | `closed` | Must go through `in_progress` → `resolved` |
| `in_progress` | `open` | Cannot revert to open |
| `in_progress` | `closed` | Must resolve before closing |
| `resolved` | `open` | Cannot revert |
| `resolved` | `cancelled` | Cannot cancel after resolution |
| `closed` | any | Terminal state |
| `cancelled` | any | Terminal state |
| `open` | `open` | Same-state change not allowed |

### 5.2 Invalid Transition Diagram

```mermaid
flowchart TD
    subgraph Valid["Valid (green paths in state diagram)"]
        V1[open → in_progress]
        V2[open → cancelled]
        V3[in_progress → resolved]
        V4[in_progress → cancelled]
        V5[resolved → closed]
    end

    subgraph Invalid["Invalid — returns 409"]
        I1[open → closed]
        I2[open → resolved]
        I3[in_progress → open]
        I4[resolved → cancelled]
        I5[closed → any]
        I6[cancelled → any]
        I7[any → same status]
    end

    style Invalid fill:#FFEBE6
    style Valid fill:#E3FCEF
```

---

## 6. Error States & HTTP Responses

Status change requests can fail for reasons beyond invalid transitions.

```mermaid
flowchart TD
    REQ[PATCH /api/tickets/:id/status] --> AUTH{Authenticated?}
    AUTH -->|No| E401[401 Authentication required]
    AUTH -->|Yes| ROLE{Agent or Admin?}
    ROLE -->|No| E403[403 Only agents and admins can update status]
    ROLE -->|Yes| EXISTS{Ticket exists?}
    EXISTS -->|No| E404[404 Ticket not found]
    EXISTS -->|Yes| VALID{Valid transition?}
    VALID -->|No| E409[409 Invalid status transition]
    VALID -->|Yes| OK[200 Updated ticket]
```

### 6.1 Error Response Table

| HTTP | Condition | Example Message |
|------|-----------|-----------------|
| **400** | Invalid request body (Joi) | Validation failed |
| **401** | Missing/invalid `x-user-id` | Authentication required |
| **403** | Customer attempts status change | Only agents and admins can update ticket status |
| **404** | Ticket ID not found | Ticket not found |
| **409** | Invalid transition | Invalid status transition from 'Open' to 'Closed'. Allowed transitions: In Progress, Cancelled |
| **409** | Terminal state | Cannot change status from 'Closed' because it is a terminal state |
| **409** | Same status | Ticket is already in 'Open' status |
| **503** | Database disconnected | Database is not connected |

### 6.2 Error Message Generation

`getTransitionErrorMessage(from, to)` in `statusTransitions.js` produces human-readable messages including **allowed transitions** for the current state.

**Example (409):**
```json
{
  "success": false,
  "message": "Invalid status transition from 'Open' to 'Closed'. Allowed transitions: In Progress, Cancelled"
}
```

---

## 7. Enforcement Layers

```mermaid
flowchart TD
    UI[StatusActions Component] -->|shows allowed buttons| FE[ALLOWED_TRANSITIONS in constants.js]
    UI -->|PATCH /status| API[ticket.routes.js]
    API --> AUTHZ[authorize agent admin]
    AUTHZ --> SVC[ticket.service.updateStatus]
    SVC --> SM[validateStatusTransition]
    SM -->|valid| DB[(MongoDB update)]
    SM -->|invalid| ERR[ApiError 409]
```

| Layer | Enforcement | Bypass Possible? |
|-------|-------------|------------------|
| **Frontend UI** | Only shows allowed transition buttons | Yes (direct API call) |
| **Route** | `authorize('agent', 'admin')` on PATCH | No |
| **Service** | Role check + `validateStatusTransition` | No |
| **PUT /tickets/:id** | Update schema excludes `status` field | Status cannot be changed via PUT |
| **Mongoose** | Enum validation on status field | Only valid enum values stored |

**Critical:** Frontend UI is advisory; **server is authoritative**.

---

## 8. Frontend Integration

### 8.1 StatusActions Component

Location: `client/src/components/tickets/StatusActions.jsx`

- Reads `getAllowedTransitions(currentStatus)` from `constants.js`
- Renders one button per allowed target status
- Shows `ConfirmDialog` before submitting
- Calls `PATCH /api/tickets/:id/status` via `useUpdateTicketStatus`
- Only rendered on `TicketDetailPage` when `isAgent` is true

### 8.2 Status Display

| Component | Purpose |
|-----------|---------|
| `StatusBadge` | Colored label on table, card, detail |
| `formatStatus()` | Human-readable labels in `formatters.js` |
| `ActivityTimeline` | Visual history (derived from ticket + comments) |

---

## 9. API Contract

### Request

```http
PATCH /api/tickets/:id/status
Content-Type: application/json
x-user-id: <agent-user-object-id>

{
  "status": "in_progress"
}
```

### Success Response (200)

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "title": "Login issue",
    "status": "in_progress",
    "priority": "medium",
    "createdBy": { ... },
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

## 10. Test Coverage

| Test File | Coverage |
|-----------|----------|
| `tests/unit/statusTransitions.test.js` | All valid/invalid transitions, error messages, terminal states |
| `tests/integration/tickets.test.js` | open→in_progress, full resolve chain, cancel, 409, customer 403 |

### Valid Transitions Tested

```
open → in_progress ✅
open → cancelled ✅
in_progress → resolved ✅
in_progress → cancelled ✅
resolved → closed ✅
```

### Invalid Transitions Tested

```
open → resolved ❌
open → closed ❌
in_progress → open ❌
resolved → cancelled ❌
closed → open ❌
cancelled → in_progress ❌
open → open ❌
```

---

## 11. Design Rules

1. **Single source of truth** — `ALLOWED_TRANSITIONS` in `statusTransitions.js`
2. **No backward transitions** — Cannot revert to a previous state
3. **No skip transitions** — Cannot jump from `open` directly to `resolved` or `closed`
4. **Terminal immutability** — `closed` and `cancelled` are final
5. **Role-gated** — Only agents and admins trigger transitions
6. **Descriptive errors** — 409 messages list allowed next states

---

## 12. Related Documents

- [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) — FR-3.x status requirements
- [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) — AC-4, AC-5
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Backend layers
- [DIAGRAMS.md](./DIAGRAMS.md) — Status change sequence diagram
- [API.md](./API.md) — PATCH /status endpoint (Step 6)
- [../spec.md](../spec.md) — Original spec table
