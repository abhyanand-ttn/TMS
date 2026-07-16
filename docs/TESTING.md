# Testing Documentation — Ticket Management System

> Testing strategy for the **current implementation**.  
> **Backend:** Jest + Supertest + MongoDB Memory Server  
> **Frontend:** Not implemented

---

## 1. Overview

| Layer | Framework | Status |
|-------|-----------|--------|
| Backend unit tests | Jest | ✅ Implemented |
| Backend integration tests | Jest + Supertest | ✅ Implemented |
| Frontend unit tests | Vitest / RTL | ❌ Not implemented |
| E2E tests | Playwright / Cypress | ❌ Not implemented |
| CI pipeline | GitHub Actions | ❌ Not implemented |

### Test Pyramid (Current)

```mermaid
flowchart TD
    subgraph Current["Current Coverage"]
        INT[Integration Tests<br/>tickets.test.js, health.test.js]
        UNIT[Unit Tests<br/>statusTransitions.test.js]
    end

    subgraph Planned["Planned"]
        FE[Frontend Tests]
        E2E[E2E Tests]
        CI[CI Automation]
    end

    INT --> UNIT
    FE -.-> INT
    E2E -.-> FE
```

---

## 2. Running Tests

### 2.1 Commands

```bash
# Run all backend tests
cd server && npm test

# Watch mode
cd server && npm run test:watch

# Run specific file
cd server && npx jest tests/unit/statusTransitions.test.js

# Run with coverage (configured in jest.config.js)
cd server && npx jest --coverage
```

### 2.2 Configuration

| File | Purpose |
|------|---------|
| `server/jest.config.js` | Jest config, coverage paths |
| `server/tests/setup.js` | Sets `NODE_ENV=test`, `LOG_LEVEL=error` |
| `server/tests/helpers/db.js` | In-memory MongoDB connect/disconnect |
| `server/tests/helpers/request.js` | `withAuth`, `createTestUser`, `createTicketPayload` |

**Jest settings:**
- `testEnvironment`: `node`
- `testMatch`: `**/tests/**/*.test.js`
- `collectCoverageFrom`: `src/**/*.js` (excludes `server.js`)
- Runs `inBand` with `forceExit` (serial execution)

### 2.3 Test Database

Integration tests use **MongoDB Memory Server** — no external MongoDB required.

```javascript
// tests/helpers/db.js
connectTestDB()    // Start in-memory MongoDB
disconnectTestDB() // Stop and disconnect
clearTestDB()      // Clear all collections
```

Tickets and comments are cleared `afterEach`; users cleaned `afterAll`.

---

## 3. Unit Tests

**Location:** `server/tests/unit/`

### 3.1 `statusTransitions.test.js`

Tests the ticket status state machine in isolation (`server/src/utils/statusTransitions.js`).

| Test Group | Cases |
|------------|-------|
| `isValidTransition` | 5 valid transitions |
| `isValidTransition` | 9 invalid transitions |
| `getAllowedTransitions` | open → `[in_progress, cancelled]` |
| `getAllowedTransitions` | terminal states → `[]` |
| `validateStatusTransition` | valid returns `{ valid: true }` |
| `validateStatusTransition` | invalid returns descriptive message |
| `validateStatusTransition` | same status error |
| `validateStatusTransition` | terminal state error |
| `getTransitionErrorMessage` | matches validate output |
| `ALLOWED_TRANSITIONS` | exact map shape |

**Valid transitions tested:**
```
open → in_progress ✅
open → cancelled ✅
in_progress → resolved ✅
in_progress → cancelled ✅
resolved → closed ✅
```

**Invalid transitions tested:**
```
open → resolved ❌
open → closed ❌
in_progress → open ❌
in_progress → closed ❌
resolved → open ❌
resolved → cancelled ❌
closed → open ❌
cancelled → in_progress ❌
open → open ❌
```

---

## 4. Integration Tests

**Location:** `server/tests/integration/`

### 4.1 `health.test.js`

| Test | Endpoint | Expected |
|------|----------|----------|
| Health check | `GET /api/health` | 200, `success: true` |
| Unknown route | `GET /api/unknown` | 404, `success: false` |

> Note: Health tests do not connect to test database.

### 4.2 `tickets.test.js`

Full ticket lifecycle tests with authenticated customer and agent users.

#### Create Ticket

| Test | Method | Expected |
|------|--------|----------|
| Valid payload | `POST /api/tickets` | 201, status `open`, `createdBy` set |
| Invalid payload (short title/desc) | `POST /api/tickets` | 400 |
| No auth header | `POST /api/tickets` | 401 |

#### Update Ticket

| Test | Method | Expected |
|------|--------|----------|
| Valid update | `PUT /api/tickets/:id` | 200, fields updated |
| Non-existent ticket | `PUT /api/tickets/:fakeId` | 404 |

#### Valid Status Change

| Test | Transition | Expected |
|------|------------|----------|
| Start work | open → in_progress | 200 |
| Full resolve chain | in_progress → resolved → closed | 200 each step |
| Cancel early | open → cancelled | 200 |

#### Invalid Status Change

| Test | Scenario | Expected |
|------|----------|----------|
| Revert status | in_progress → open | 409 with message |
| Customer change | customer PATCH status | 403 |

#### Add Comment

| Test | Scenario | Expected |
|------|----------|----------|
| Valid comment | `POST .../comments` | 201, message stored |
| Empty message | `POST .../comments` | 400 |
| Missing ticket | `POST .../comments` (fake ID) | 404 |

#### Search Ticket

| Test | Query | Expected |
|------|-------|----------|
| Title match | `?search=Billing` | 1 result |
| Description match | `?search=subscription` | 1 result |
| No match | `?search=nonexistent-keyword` | 0 results, 200 |

#### Filter Ticket

| Test | Query | Expected |
|------|-------|----------|
| Status open | `?status=open` | only open tickets |
| Status in_progress | `?status=in_progress` | 1 result |
| Combined | `?search=Open filter&status=open` | 1 matching ticket |

---

## 5. Manual Testing

### 5.1 Prerequisites

```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

Open http://localhost:5173

### 5.2 Manual Test Checklist

#### Authentication
- [ ] App loads and shows demo user in navbar (dev auto-login)
- [ ] "Set User" dialog lists demo users
- [ ] Switching to agent role updates navbar chip
- [ ] Logout clears session; "Set User" reappears

#### Dashboard (`/`)
- [ ] Stat cards show ticket counts by status
- [ ] Recent tickets table shows up to 5 tickets
- [ ] "Create Ticket" button navigates to `/tickets/new`
- [ ] Loader appears briefly then content loads (not infinite)

#### Ticket List (`/tickets`)
- [ ] Table view on desktop, cards on mobile
- [ ] Search debounces and filters results
- [ ] Status filter works; URL updates with `?search=` and `?status=`
- [ ] Pagination works
- [ ] Empty state when no matches

#### Create Ticket (`/tickets/new`)
- [ ] Form validates title (min 3) and description (min 10)
- [ ] Submit creates ticket; redirects to detail
- [ ] Success toast appears

#### Ticket Detail (`/tickets/:id`)
- [ ] Shows title, status, priority, description
- [ ] Comments list and add comment form work
- [ ] Agent sees status action buttons
- [ ] Customer does not see status actions
- [ ] Confirm dialog before status change

#### Edit Ticket (`/tickets/:id/edit`)
- [ ] Form pre-filled with ticket data
- [ ] Update saves and returns to detail

#### Error Handling
- [ ] Stop server → API error with retry button
- [ ] Invalid form → validation message before submit

### 5.3 API Manual Testing (curl)

```bash
# Health
curl http://localhost:5000/api/health

# List tickets (agent)
curl -H "x-user-id: 6a5080905f5d14bb9d26cee7" \
  "http://localhost:5000/api/tickets?limit=5"

# Create ticket (customer)
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -H "x-user-id: 6a5080905f5d14bb9d26cee6" \
  -d '{"title":"Manual test","description":"Testing API manually from curl command."}'

# Invalid transition (expect 409)
curl -X PATCH http://localhost:5000/api/tickets/<ID>/status \
  -H "Content-Type: application/json" \
  -H "x-user-id: 6a5080905f5d14bb9d26cee7" \
  -d '{"status":"closed"}'
```

---

## 6. Edge Cases

| Scenario | Expected | Tested By |
|----------|----------|-----------|
| Missing `x-user-id` | 401 | Integration ✅ |
| Invalid ObjectId in header | 401 | Manual |
| Unknown user ID | 401 | Manual |
| Customer views other's ticket | 403 | Manual (not integration) |
| Customer updates other's ticket | 403 | Manual (not integration) |
| Customer changes status | 403 | Integration ✅ |
| Invalid status transition | 409 | Integration ✅ |
| Terminal state change | 409 | Unit ✅ |
| Ticket not found | 404 | Integration ✅ |
| Empty comment | 400 | Integration ✅ |
| Title < 3 chars | 400 | Integration ✅ |
| Description < 10 chars | 400 | Integration ✅ |
| Search no results | 200 + empty array | Integration ✅ |
| Database disconnected | 503 | Manual |
| Server not running | Frontend error + retry | Manual |
| Stale localStorage user | Session cleared (dev) | Manual |

---

## 7. Validation Matrix

### 7.1 Ticket Create (POST `/api/tickets`)

| Field | Valid | Invalid | HTTP Code |
|-------|-------|---------|-----------|
| title | 3–200 chars | < 3 or > 200 | 400 |
| description | 10–5000 chars | < 10 or > 5000 | 400 |
| priority | low/medium/high/urgent | invalid enum | 400 |
| auth | valid x-user-id | missing | 401 |

### 7.2 Ticket Update (PUT `/api/tickets/:id`)

| Field | Valid | Invalid | HTTP Code |
|-------|-------|---------|-----------|
| title | 3–200 chars | < 3 chars | 400 |
| description | 10–5000 chars | < 10 chars | 400 |
| priority | valid enum | missing | 400 |
| ticket id | valid ObjectId | non-existent | 404 |

### 7.3 Status Change (PATCH `/api/tickets/:id/status`)

| Scenario | HTTP Code |
|----------|-----------|
| Valid transition (agent) | 200 |
| Invalid transition | 409 |
| Customer attempt | 403 |
| Terminal state | 409 |
| Same status | 409 |

### 7.4 Comment (POST `/api/tickets/:id/comments`)

| Field | Valid | Invalid | HTTP Code |
|-------|-------|---------|-----------|
| message | 1–2000 chars | empty string | 400 |
| ticket id | exists | non-existent | 404 |

### 7.5 List Query (GET `/api/tickets`)

| Param | Valid | Invalid | HTTP Code |
|-------|-------|---------|-----------|
| page | ≥ 1 | < 1 | 400 |
| limit | 1–100 | > 100 | 400 |
| status | valid enum | invalid enum | 400 |
| search | ≤ 200 chars | > 200 chars | 400 |

---

## 8. Test Coverage Plan

### 8.1 Current Coverage

```mermaid
pie title Backend Test Coverage by Area
    "Ticket CRUD + Status + Comments" : 45
    "Search + Filter" : 20
    "State Machine (unit)" : 20
    "Health + 404" : 10
    "Untested endpoints" : 5
```

| Area | Unit | Integration | Manual |
|------|------|-------------|--------|
| Status state machine | ✅ | ✅ | — |
| Create ticket | — | ✅ | ✅ |
| Update ticket | — | ✅ | ✅ |
| Get ticket by ID | — | ❌ | ✅ |
| List tickets | — | ✅ (search/filter) | ✅ |
| Status change | — | ✅ | ✅ |
| Comments add | — | ✅ | ✅ |
| Comments list | — | ❌ | ✅ |
| Auth /me | — | ❌ | ✅ |
| Health | — | ✅ | ✅ |
| 404 handler | — | ✅ | — |
| Dev users | — | ❌ | ✅ |
| Dashboard stats | — | ❌ | N/A (501) |
| Register/login | — | ❌ | N/A (501) |

### 8.2 Recommended Additions (Future)

| Priority | Test | Type |
|----------|------|------|
| High | `GET /api/tickets/:id` — 200, 403, 404 | Integration |
| High | `GET /api/tickets/:id/comments` | Integration |
| High | `GET /api/auth/me` | Integration |
| Medium | Customer cannot update other's ticket | Integration |
| Medium | Pagination boundary (page, limit) | Integration |
| Medium | Frontend form validation | Vitest + RTL |
| Low | `GET /api/dev/users` | Integration |
| Low | 503 when DB disconnected | Integration |
| Low | E2E happy path (create → comment → resolve) | Playwright |

### 8.3 Coverage Command

```bash
cd server && npx jest --coverage --runInBand
```

Coverage collected from `src/**/*.js` (excluding `server.js`).

---

## 9. Test Data Helpers

### `withAuth(userId)`

Wraps Supertest with `x-user-id` header:

```javascript
const response = await withAuth(customer._id)
  .post('/api/tickets')
  .send(payload);
```

### `createTestUser({ name, email, role })`

Creates a User document in test database.

### `createTicketPayload(overrides)`

Returns valid ticket body with defaults:

```javascript
{
  title: 'Default test ticket title',
  description: 'Default test ticket description with enough characters.',
  priority: 'medium'
}
```

---

## 10. CI Integration (Planned)

```yaml
# Proposed GitHub Actions workflow
name: Backend Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: cd server && npm ci
      - run: cd server && npm test
```

**Blockers:** No `.github/workflows/` directory exists yet.

---

## 11. Related Documents

- [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) — AC-2 through AC-10 test mapping
- [API.md](./API.md) — Endpoint reference for manual testing
- [STATE_MACHINE.md](./STATE_MACHINE.md) — Status transition test cases
- [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) — Requirement traceability
