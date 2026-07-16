# Project Context

## Purpose

Build a **Support Ticket Management System** as an AI capability assessment. The system lets customers raise support tickets and lets agents manage, filter, and resolve them through a web UI and REST API.

## Scope

| In Scope | Out of Scope (for now) |
|----------|----------------------|
| Ticket CRUD | Payment / billing |
| Status state machine | Email notifications |
| Comments on tickets | File uploads |
| Search & status filter | Real-time WebSockets |
| Role-based access | Multi-tenant orgs |
| Integration tests | Production deployment |

## Users & Roles

| Role | Capabilities |
|------|--------------|
| **Customer** | Create tickets, view/update own tickets, add comments |
| **Agent** | View all tickets, update status, add comments |
| **Admin** | Same as agent (delete reserved for future) |

## Architecture Principles

- **Backend:** Controller → Service → Repository
- **Frontend:** Pages → Hooks → Service → Axios
- **Validation:** Joi (API), React Hook Form (UI), Mongoose (DB)
- **Errors:** Centralized handler, consistent JSON shape
- **No business logic in controllers or routes**

## Tech Stack (Fixed)

- **Frontend:** React 18, Vite, React Router, MUI, Axios, React Hook Form
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Testing:** Jest, Supertest

## Current Auth Model

Development auth uses `x-user-id` header (MongoDB User `_id`). JWT login is a planned improvement.

## Key Domain Rules

**Status transitions (server-enforced):**

- Open → In Progress, Cancelled
- In Progress → Resolved, Cancelled
- Resolved → Closed
- Closed / Cancelled → terminal

**Ticket priorities:** low, medium, high, urgent

## Repository Layout

```
Ticket-Management-system/
├── client/     # React SPA
├── server/     # Express API
└── docs/       # Assessment & spec files (this folder level)
```

## Assessment Intent

Evaluate ability to:

1. Design layered architecture
2. Implement REST APIs with validation and error handling
3. Model data with Mongoose
4. Enforce business rules (state machine)
5. Build a responsive React UI connected to APIs
6. Write integration tests
7. Document the system clearly
