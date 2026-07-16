# API Documentation — Ticket Management System

> REST API reference for the **current implementation**.  
> **Base URL:** `http://localhost:5000/api` (development)  
> **Content-Type:** `application/json`

---

## 1. General Conventions

### 1.1 Authentication

Most endpoints require the header:

```http
x-user-id: <24-character MongoDB ObjectId>
```

Demo user IDs (development seed):
- Customer: `6a5080905f5d14bb9d26cee6`
- Agent: `6a5080905f5d14bb9d26cee7`

### 1.2 Response Envelope

**Success:**
```json
{ "success": true, "data": { } }
```

**Success (list with pagination):**
```json
{
  "success": true,
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Human-readable error",
  "errors": [{ "field": "title", "message": "..." }]
}
```

### 1.3 HTTP Status Codes

| Code | Usage |
|------|-------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error |
| 401 | Authentication required / invalid credentials |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict (duplicate, invalid status transition) |
| 501 | Not implemented (planned endpoints) |
| 503 | Database not connected |

### 1.4 API Flow Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Express API
    participant S as Service
    participant D as MongoDB

    C->>A: Request + x-user-id
    A->>A: ensureDatabase
    A->>A: authenticate / authorize
    A->>A: validate (Joi)
    A->>S: business logic
    S->>D: query / mutate
    D-->>S: result
    S-->>A: data or ApiError
    A-->>C: JSON response
```

---

## 2. Health

### GET `/health`

Public health check. Does **not** require authentication or database.

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | None |
| **Validation** | None |

**Example Request:**
```http
GET /api/health
```

**Example Response (200):**
```json
{
  "success": true,
  "message": "API is running",
  "database": {
    "connected": true,
    "name": "ticket-management",
    "state": 1
  },
  "timestamp": "2026-07-16T12:00:00.000Z"
}
```

**Error Codes:** None (always 200 if server is running)

---

## 3. Development

### GET `/dev/users`

List demo users. **Development environment only.**

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | None |
| **Validation** | None |
| **Availability** | `NODE_ENV=development` only |

**Example Request:**
```http
GET /api/dev/users
```

**Example Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6a5080905f5d14bb9d26cee6",
      "name": "Demo Customer",
      "email": "customer@demo.com",
      "role": "customer"
    },
    {
      "_id": "6a5080905f5d14bb9d26cee7",
      "name": "Demo Agent",
      "email": "agent@demo.com",
      "role": "agent"
    }
  ]
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 503 | Database not connected |

---

## 4. Authentication

### POST `/auth/register` — **Planned (501)**

| | |
|---|---|
| **Method** | `POST` |
| **Auth** | None |
| **Status** | Returns **501 Not implemented** |

**Request Body (validated but not processed):**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "password123",
  "role": "customer"
}
```

**Validation:**

| Field | Rules |
|-------|-------|
| name | Required, 2–100 chars |
| email | Required, valid email |
| password | Required, 8–128 chars |
| role | `customer`, `agent`, `admin` (default: customer) |

---

### POST `/auth/login` — **Planned (501)**

| | |
|---|---|
| **Method** | `POST` |
| **Auth** | None |
| **Status** | Returns **501 Not implemented** |

**Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "password123"
}
```

**Validation:**

| Field | Rules |
|-------|-------|
| email | Required, valid email |
| password | Required |

---

### GET `/auth/me`

Get current authenticated user profile.

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | Required (`x-user-id`) |
| **Validation** | None |

**Example Request:**
```http
GET /api/auth/me
x-user-id: 6a5080905f5d14bb9d26cee6
```

**Example Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "6a5080905f5d14bb9d26cee6",
    "name": "Demo Customer",
    "email": "customer@demo.com",
    "role": "customer"
  }
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 401 | Missing/invalid `x-user-id` or unknown user |
| 503 | Database not connected |

---

## 5. Tickets

All ticket endpoints require authentication and database connection.

---

### GET `/tickets`

List tickets with search, filter, and pagination.

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | Required |
| **Access** | Customer: own tickets; Agent/Admin: all |

**Query Parameters:**

| Param | Type | Default | Rules |
|-------|------|---------|-------|
| search | string | — | Max 200 chars; matches title/description (case-insensitive) |
| status | string | — | `open`, `in_progress`, `resolved`, `closed`, `cancelled` |
| page | number | 1 | Integer ≥ 1 |
| limit | number | 10 | Integer 1–100 |
| sort | string | `-createdAt` | `createdAt`, `-createdAt`, `priority`, `-priority` |

**Example Request:**
```http
GET /api/tickets?search=login&status=open&page=1&limit=10&sort=-createdAt
x-user-id: 6a5080905f5d14bb9d26cee7
```

**Example Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "674a1b2c3d4e5f6789012345",
      "title": "Cannot login to dashboard",
      "description": "Getting 500 error when clicking login button after password reset.",
      "priority": "high",
      "status": "open",
      "assignedTo": null,
      "createdBy": {
        "_id": "6a5080905f5d14bb9d26cee6",
        "name": "Demo Customer",
        "email": "customer@demo.com",
        "role": "customer"
      },
      "createdAt": "2026-07-10T10:00:00.000Z",
      "updatedAt": "2026-07-10T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 400 | Invalid query parameters |
| 401 | Not authenticated |
| 503 | Database not connected |

---

### POST `/tickets`

Create a new support ticket.

| | |
|---|---|
| **Method** | `POST` |
| **Auth** | Required |
| **Access** | Any authenticated user |

**Request Body:**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| title | string | Yes | 3–200 chars |
| description | string | Yes | 10–5000 chars |
| priority | string | No | `low`, `medium`, `high`, `urgent` (default: `medium`) |

**Example Request:**
```http
POST /api/tickets
Content-Type: application/json
x-user-id: 6a5080905f5d14bb9d26cee6

{
  "title": "Payment failed",
  "description": "Credit card charge declined during checkout on mobile app.",
  "priority": "urgent"
}
```

**Example Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "674a1b2c3d4e5f6789012345",
    "title": "Payment failed",
    "description": "Credit card charge declined during checkout on mobile app.",
    "priority": "urgent",
    "status": "open",
    "assignedTo": null,
    "createdBy": {
      "_id": "6a5080905f5d14bb9d26cee6",
      "name": "Demo Customer",
      "email": "customer@demo.com",
      "role": "customer"
    },
    "createdAt": "2026-07-16T12:00:00.000Z",
    "updatedAt": "2026-07-16T12:00:00.000Z"
  }
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 400 | Validation failed (e.g. title too short) |
| 401 | Not authenticated |
| 503 | Database not connected |

**Example Error (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "description", "message": "\"description\" length must be at least 10 characters long" }
  ]
}
```

---

### GET `/tickets/:id`

Get a single ticket by ID.

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | Required |
| **Access** | Customer: own ticket; Agent/Admin: any |

**Path Parameters:**

| Param | Rules |
|-------|-------|
| id | 24-char hex ObjectId |

**Example Request:**
```http
GET /api/tickets/674a1b2c3d4e5f6789012345
x-user-id: 6a5080905f5d14bb9d26cee6
```

**Example Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "674a1b2c3d4e5f6789012345",
    "title": "Payment failed",
    "description": "Credit card charge declined during checkout.",
    "priority": "urgent",
    "status": "open",
    "assignedTo": null,
    "createdBy": { "_id": "...", "name": "Demo Customer", "email": "...", "role": "customer" },
    "createdAt": "2026-07-16T12:00:00.000Z",
    "updatedAt": "2026-07-16T12:00:00.000Z"
  }
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 400 | Invalid ticket ID format |
| 401 | Not authenticated |
| 403 | Customer accessing another user's ticket |
| 404 | Ticket not found |
| 503 | Database not connected |

---

### PUT `/tickets/:id`

Update ticket fields (not status).

| | |
|---|---|
| **Method** | `PUT` |
| **Auth** | Required |
| **Access** | Customer: own ticket; Agent/Admin: any |

**Request Body:**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| title | string | Yes | 3–200 chars |
| description | string | Yes | 10–5000 chars |
| priority | string | Yes | `low`, `medium`, `high`, `urgent` |

> **Note:** `status` cannot be changed via PUT. Use `PATCH /tickets/:id/status`.

**Example Request:**
```http
PUT /api/tickets/674a1b2c3d4e5f6789012345
Content-Type: application/json
x-user-id: 6a5080905f5d14bb9d26cee6

{
  "title": "Payment failed - updated",
  "description": "Issue occurs on both iOS and Android after latest app update.",
  "priority": "high"
}
```

**Example Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "674a1b2c3d4e5f6789012345",
    "title": "Payment failed - updated",
    "description": "Issue occurs on both iOS and Android after latest app update.",
    "priority": "high",
    "status": "open",
    "createdBy": { ... },
    "updatedAt": "2026-07-16T12:30:00.000Z"
  }
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 400 | Validation failed |
| 401 | Not authenticated |
| 403 | No permission to update |
| 404 | Ticket not found |
| 503 | Database not connected |

---

### PATCH `/tickets/:id/status`

Change ticket status (state machine enforced).

| | |
|---|---|
| **Method** | `PATCH` |
| **Auth** | Required |
| **Access** | **Agent/Admin only** |

**Request Body:**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| status | string | Yes | Valid status enum; must be allowed transition |

**Valid transitions:** See [STATE_MACHINE.md](./STATE_MACHINE.md)

**Example Request:**
```http
PATCH /api/tickets/674a1b2c3d4e5f6789012345/status
Content-Type: application/json
x-user-id: 6a5080905f5d14bb9d26cee7

{
  "status": "in_progress"
}
```

**Example Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "674a1b2c3d4e5f6789012345",
    "title": "Payment failed",
    "status": "in_progress",
    "priority": "high",
    "createdBy": { ... },
    "updatedAt": "2026-07-16T12:35:00.000Z"
  }
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 400 | Invalid body or status value |
| 401 | Not authenticated |
| 403 | Customer attempting status change |
| 404 | Ticket not found |
| 409 | Invalid status transition |
| 503 | Database not connected |

**Example Error (409):**
```json
{
  "success": false,
  "message": "Invalid status transition from 'Open' to 'Closed'. Allowed transitions: In Progress, Cancelled"
}
```

---

## 6. Comments

### POST `/tickets/:id/comments`

Add a comment to a ticket.

| | |
|---|---|
| **Method** | `POST` |
| **Auth** | Required |
| **Access** | Customer: own ticket; Agent/Admin: any accessible ticket |

**Request Body:**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| message | string | Yes | 1–2000 chars |

**Example Request:**
```http
POST /api/tickets/674a1b2c3d4e5f6789012345/comments
Content-Type: application/json
x-user-id: 6a5080905f5d14bb9d26cee7

{
  "message": "We are investigating the payment gateway logs."
}
```

**Example Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "674b2c3d4e5f67890123456",
    "ticketId": "674a1b2c3d4e5f6789012345",
    "message": "We are investigating the payment gateway logs.",
    "createdBy": {
      "_id": "6a5080905f5d14bb9d26cee7",
      "name": "Demo Agent",
      "email": "agent@demo.com",
      "role": "agent"
    },
    "createdAt": "2026-07-16T12:40:00.000Z"
  }
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 400 | Empty or invalid message |
| 401 | Not authenticated |
| 403 | No permission to comment |
| 404 | Ticket not found |
| 503 | Database not connected |

---

### GET `/tickets/:id/comments`

List comments for a ticket (oldest first).

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | Required |
| **Access** | Same as add comment |

**Example Request:**
```http
GET /api/tickets/674a1b2c3d4e5f6789012345/comments
x-user-id: 6a5080905f5d14bb9d26cee6
```

**Example Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "674b2c3d4e5f67890123456",
      "ticketId": "674a1b2c3d4e5f6789012345",
      "message": "We are investigating the payment gateway logs.",
      "createdBy": {
        "_id": "6a5080905f5d14bb9d26cee7",
        "name": "Demo Agent",
        "email": "agent@demo.com",
        "role": "agent"
      },
      "createdAt": "2026-07-16T12:40:00.000Z"
    }
  ]
}
```

**Error Codes:**

| Code | Condition |
|------|-----------|
| 400 | Invalid ticket ID |
| 401 | Not authenticated |
| 403 | No permission to view comments |
| 404 | Ticket not found |
| 503 | Database not connected |

---

## 7. Users

### GET `/users/agents` — **Planned (501)**

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | Required (agent/admin) |
| **Status** | Returns **501 Not implemented** |

**Intended purpose:** List users with role `agent` for ticket assignment.

---

## 8. Dashboard

### GET `/dashboard/stats` — **Planned (501)**

| | |
|---|---|
| **Method** | `GET` |
| **Auth** | Required (agent/admin) |
| **Status** | Returns **501 Not implemented** |

**Current workaround:** Frontend computes stats from `GET /api/tickets?limit=100`.

---

## 9. Endpoint Summary

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | `/health` | No | ✅ |
| GET | `/dev/users` | No | ✅ (dev only) |
| POST | `/auth/register` | No | 501 |
| POST | `/auth/login` | No | 501 |
| GET | `/auth/me` | Yes | ✅ |
| GET | `/tickets` | Yes | ✅ |
| POST | `/tickets` | Yes | ✅ |
| GET | `/tickets/:id` | Yes | ✅ |
| PUT | `/tickets/:id` | Yes | ✅ |
| PATCH | `/tickets/:id/status` | Agent/Admin | ✅ |
| POST | `/tickets/:id/comments` | Yes | ✅ |
| GET | `/tickets/:id/comments` | Yes | ✅ |
| GET | `/users/agents` | Agent/Admin | 501 |
| GET | `/dashboard/stats` | Agent/Admin | 501 |

---

## 10. curl Quick Reference

```bash
# Health
curl http://localhost:5000/api/health

# Demo users (dev)
curl http://localhost:5000/api/dev/users

# List tickets (agent)
curl -H "x-user-id: 6a5080905f5d14bb9d26cee7" \
  "http://localhost:5000/api/tickets?limit=10"

# Create ticket (customer)
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -H "x-user-id: 6a5080905f5d14bb9d26cee6" \
  -d '{"title":"Test issue","description":"This is a test ticket for API verification."}'

# Change status (agent)
curl -X PATCH http://localhost:5000/api/tickets/<TICKET_ID>/status \
  -H "Content-Type: application/json" \
  -H "x-user-id: 6a5080905f5d14bb9d26cee7" \
  -d '{"status":"in_progress"}'
```

---

## 11. Related Documents

- [STATE_MACHINE.md](./STATE_MACHINE.md) — Status transition rules
- [ARCHITECTURE.md](./ARCHITECTURE.md) — API layer design
- [DATABASE.md](./DATABASE.md) — Data models (Step 7)
- [../README.md](../README.md) — Setup and run instructions
