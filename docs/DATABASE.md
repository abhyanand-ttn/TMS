# Database Documentation — Ticket Management System

> MongoDB data layer for the **current implementation**.  
> **ODM:** Mongoose 8 | **Database name:** `ticket-management` (configurable via `MONGODB_DB_NAME`)

---

## 1. Overview

The application uses **MongoDB** with three collections managed by Mongoose schemas:

| Collection | Model | Purpose |
|------------|-------|---------|
| `users` | User | Identity and role (customer, agent, admin) |
| `tickets` | Ticket | Support ticket records |
| `comments` | Comment | Messages attached to tickets |

### Connection Strategy

```mermaid
flowchart TD
    Start[Application Start] --> Try[Connect MONGODB_URI]
    Try -->|Success| Atlas[(MongoDB Atlas / Local)]
    Try -->|Fail| Env{NODE_ENV?}
    Env -->|development| Memory[(mongodb-memory-server)]
    Env -->|production/test| Fail[Throw / Exit]
    Atlas --> Seed[seedDevUsers]
    Memory --> Seed
    Seed --> Ready[API Ready]
```

| Environment | Behavior |
|-------------|----------|
| **Production** | Must connect to `MONGODB_URI`; fails on error |
| **Test** | Uses `mongodb-memory-server` via test helpers |
| **Development** | Tries Atlas/local first; falls back to in-memory |

**Connection options** (`server/src/config/db.js`):
- `serverSelectionTimeoutMS`: 10000
- `socketTimeoutMS`: 45000
- `bufferCommands`: false
- `strictQuery`: true

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ TICKET : "creates (createdBy)"
    USER ||--o{ TICKET : "assigned to (assignedTo)"
    USER ||--o{ COMMENT : "writes (createdBy)"
    TICKET ||--o{ COMMENT : "has (ticketId)"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string role
        date createdAt
        date updatedAt
    }

    TICKET {
        ObjectId _id PK
        string title
        string description
        string priority
        string status
        ObjectId assignedTo FK "nullable"
        ObjectId createdBy FK
        date createdAt
        date updatedAt
    }

    COMMENT {
        ObjectId _id PK
        ObjectId ticketId FK
        string message
        ObjectId createdBy FK
        date createdAt
    }
```

---

## 3. Collection: `users`

**Model file:** `server/src/models/User.js`

### 3.1 Schema

| Field | Type | Required | Default | Constraints |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | — | Primary key |
| `name` | String | Yes | — | trim, 2–100 chars |
| `email` | String | Yes | — | unique, lowercase, trim, max 254, email regex |
| `role` | String | Yes | `customer` | enum: `customer`, `agent`, `admin` |
| `createdAt` | Date | Auto | — | Mongoose timestamps |
| `updatedAt` | Date | Auto | — | Mongoose timestamps |

### 3.2 Indexes

| Index | Type | Purpose |
|-------|------|---------|
| `{ email: 1 }` | Unique | Prevent duplicate accounts |

### 3.3 Validation Rules

```javascript
// Mongoose-level
name:     required, trim, minlength 2, maxlength 100
email:    required, unique, lowercase, email regex
role:     enum ['customer', 'agent', 'admin'], default 'customer'
```

**Note:** No `password` field exists. Auth validators accept password for planned JWT endpoints, but credentials are not persisted.

### 3.4 Example Document

```json
{
  "_id": "6a5080905f5d14bb9d26cee6",
  "name": "Demo Customer",
  "email": "customer@demo.com",
  "role": "customer",
  "createdAt": "2026-07-10T10:00:00.000Z",
  "updatedAt": "2026-07-10T10:00:00.000Z"
}
```

### 3.5 Seed Data (Development)

Fixed ObjectIds for predictable testing:

| _id | Name | Email | Role |
|-----|------|-------|------|
| `6a5080905f5d14bb9d26cee6` | Demo Customer | customer@demo.com | customer |
| `6a5080905f5d14bb9d26cee7` | Demo Agent | agent@demo.com | agent |

Seeded via `server/src/config/seed.js` on server start (`upsert`).

---

## 4. Collection: `tickets`

**Model file:** `server/src/models/Ticket.js`

### 4.1 Schema

| Field | Type | Required | Default | Constraints |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | — | Primary key |
| `title` | String | Yes | — | trim, 3–200 chars |
| `description` | String | Yes | — | trim, 10–5000 chars |
| `priority` | String | Yes | `medium` | enum: `low`, `medium`, `high`, `urgent` |
| `status` | String | Yes | `open` | enum: see status machine |
| `assignedTo` | ObjectId → User | No | `null` | Optional assignment |
| `createdBy` | ObjectId → User | Yes | — | Ticket creator |
| `createdAt` | Date | Auto | — | Mongoose timestamps |
| `updatedAt` | Date | Auto | — | Mongoose timestamps |

### 4.2 Enums

**Status** (`TICKET_STATUSES`):
```
open | in_progress | resolved | closed | cancelled
```

**Priority** (`TICKET_PRIORITIES`):
```
low | medium | high | urgent
```

### 4.3 Indexes

| Index | Fields | Purpose |
|-------|--------|---------|
| Status + priority | `{ status: 1, priority: 1 }` | Filter by status and priority |
| Creator | `{ createdBy: 1 }` | Customer ticket list |
| Assignment | `{ assignedTo: 1, status: 1 }` | Agent workload queries |
| Recent | `{ createdAt: -1 }` | Sort by newest first |

### 4.4 Validation Rules

```javascript
// Mongoose-level
title:       required, trim, minlength 3, maxlength 200
description: required, trim, minlength 10, maxlength 5000
priority:    enum ['low','medium','high','urgent'], default 'medium'
status:      enum ['open','in_progress','resolved','closed','cancelled'], default 'open'
createdBy:   required, ref User
assignedTo:  optional, ref User, default null
```

**API-level (Joi)** — additional request validation in `ticket.validator.js`.

**Business rule:** Status transitions validated in service layer (`statusTransitions.js`), not Mongoose.

### 4.5 Population

Repository queries populate references:

```javascript
.populate('createdBy', 'name email role')
.populate('assignedTo', 'name email role')
```

### 4.6 Example Document

```json
{
  "_id": "674a1b2c3d4e5f6789012345",
  "title": "Cannot login to dashboard",
  "description": "Getting 500 error when clicking login after password reset.",
  "priority": "high",
  "status": "open",
  "assignedTo": null,
  "createdBy": "6a5080905f5d14bb9d26cee6",
  "createdAt": "2026-07-16T10:00:00.000Z",
  "updatedAt": "2026-07-16T10:00:00.000Z"
}
```

### 4.7 `assignedTo` Field

- Exists in schema with index
- Populated in queries
- **No API endpoint** currently writes to this field (planned assignment feature)

---

## 5. Collection: `comments`

**Model file:** `server/src/models/Comment.js`

### 5.1 Schema

| Field | Type | Required | Default | Constraints |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | — | Primary key |
| `ticketId` | ObjectId → Ticket | Yes | — | Parent ticket |
| `message` | String | Yes | — | trim, 1–2000 chars |
| `createdBy` | ObjectId → User | Yes | — | Comment author |
| `createdAt` | Date | Auto | — | Creation time only |

> **Note:** Comments have `createdAt` only — no `updatedAt` (immutable after creation).

### 5.2 Indexes

| Index | Fields | Purpose |
|-------|--------|---------|
| Ticket timeline | `{ ticketId: 1, createdAt: 1 }` | List comments chronologically |

### 5.3 Validation Rules

```javascript
// Mongoose-level
ticketId:  required, ref Ticket
message:   required, trim, minlength 1, maxlength 2000
createdBy: required, ref User
```

### 5.4 Population

```javascript
.populate('createdBy', 'name email role')
```

Sorted by `createdAt` ascending (oldest first).

### 5.5 Example Document

```json
{
  "_id": "674b2c3d4e5f67890123456",
  "ticketId": "674a1b2c3d4e5f6789012345",
  "message": "We are investigating the payment gateway logs.",
  "createdBy": "6a5080905f5d14bb9d26cee7",
  "createdAt": "2026-07-16T12:40:00.000Z"
}
```

---

## 6. Relationships

```mermaid
flowchart TD
    U[User] -->|createdBy| T[Ticket]
    U -->|assignedTo optional| T
    U -->|createdBy| C[Comment]
    T -->|ticketId| C
```

| Relationship | Type | Cardinality | Enforced By |
|--------------|------|-------------|-------------|
| User → Ticket (creator) | Reference | 1:N | `createdBy` required |
| User → Ticket (assignee) | Reference | 1:N | `assignedTo` optional |
| Ticket → Comment | Reference | 1:N | `ticketId` required |
| User → Comment | Reference | 1:N | `createdBy` required |

**Referential integrity:** Mongoose `ref` only — no cascading deletes. Deleting a user or ticket does not automatically remove related documents.

---

## 7. Data Access Layer

### 7.1 Repositories

| Repository | File | Methods |
|------------|------|---------|
| `userRepository` | `user.repository.js` | `findById`, `findByEmail` (unused) |
| `ticketRepository` | `ticket.repository.js` | `findWithFilters`, `findById`, `create`, `updateById` |
| `commentRepository` | `comment.repository.js` | `findByTicket`, `create` |

### 7.2 Query Patterns

**Ticket list with filters:**
```javascript
Ticket.find(filter)
  .populate('createdBy', 'name email role')
  .populate('assignedTo', 'name email role')
  .sort(sort)
  .skip((page - 1) * limit)
  .limit(limit)
```

**Search filter:**
```javascript
{
  $or: [
    { title: { $regex: search, $options: 'i' } },
    { description: { $regex: search, $options: 'i' } }
  ]
}
```

**Customer scope:**
```javascript
{ createdBy: user._id }
```

---

## 8. Validation Layers

```mermaid
flowchart TD
    REQ[HTTP Request] --> JOI[Joi Validator]
    JOI --> SVC[Service Layer]
    SVC --> MONGO[Mongoose Schema]
    MONGO --> DB[(MongoDB)]
```

| Layer | Location | Purpose |
|-------|----------|---------|
| **Joi** | `server/src/validators/` | Request shape, query params, strip unknown |
| **Service** | `server/src/services/` | Business rules, access control, state machine |
| **Mongoose** | `server/src/models/` | Schema types, enums, lengths, uniqueness |

---

## 9. Environment Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGODB_URI` | Required | `mongodb://` or `mongodb+srv://` connection string |
| `MONGODB_DB_NAME` | `ticket-management` | Database name |

**Example `.env`:**
```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?appName=<app>
MONGODB_DB_NAME=ticket-management
```

---

## 10. Testing Database

Integration tests use **MongoDB Memory Server** — no external database required.

| File | Purpose |
|------|---------|
| `tests/helpers/db.js` | Connect/disconnect/clear in-memory DB |
| `tests/setup.js` | Sets `MONGODB_URI` for test environment |
| `tests/integration/tickets.test.js` | CRUD, status, comments against memory DB |

Each test suite clears collections between tests for isolation.

---

## 11. Data Flow Diagram

```mermaid
sequenceDiagram
    participant API as Express API
    participant SVC as Service
    participant REPO as Repository
    participant M as Mongoose
    participant DB as MongoDB

    API->>SVC: createTicket(data, user)
    SVC->>REPO: create({ ...data, createdBy: user._id })
    REPO->>M: Ticket.create()
    M->>DB: insertOne
    DB-->>M: inserted doc
    M-->>REPO: document
    REPO->>M: findById + populate
    M->>DB: find + lookup
    DB-->>API: populated ticket JSON
```

---

## 12. Known Limitations

| Limitation | Detail |
|------------|--------|
| No password storage | User model has no credentials field |
| No cascading delete | Orphan references possible if documents deleted manually |
| `assignedTo` unused | Field exists; no write API |
| No audit log | Status history not persisted (only current status) |
| In-memory dev data | Lost on server restart when using fallback |
| No transactions | Multi-document operations not wrapped in MongoDB transactions |

---

## 13. Related Documents

- [API.md](./API.md) — Endpoint reference
- [STATE_MACHINE.md](./STATE_MACHINE.md) — Ticket status transitions
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Database layer in system design
- [TESTING.md](./TESTING.md) — Test database setup (Step 8)
