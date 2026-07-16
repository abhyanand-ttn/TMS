# User Stories — Ticket Management System

> Stories reflect **current implemented behavior**. Planned features are marked **(Planned)**.

---

## Epic 1: Authentication & Session

### US-1.1 — Connect as a demo user (Development)
**As a** developer or evaluator  
**I want to** select a demo user from the navbar or settings  
**So that** I can test the API with a valid `x-user-id` header  

**Acceptance:**
- Navbar shows "Set User" when no session exists
- Dialog lists demo users from `GET /api/dev/users` (development only)
- Selected user persists in `localStorage` and is sent on every API request
- User name and role appear in the navbar

**Status:** Implemented

---

### US-1.2 — Automatic demo login (Development)
**As a** developer  
**I want** the app to auto-connect a demo customer on first load  
**So that** I can use the app without manual setup  

**Acceptance:**
- In `NODE_ENV=development`, if no valid stored user, first customer from `/api/dev/users` is selected
- UI unblocks quickly; validation runs in background

**Status:** Implemented

---

### US-1.3 — View my profile
**As an** authenticated user  
**I want to** see my current identity in the app  
**So that** I know which role I'm operating as  

**Acceptance:**
- Navbar shows avatar, name, and role chip
- `GET /api/auth/me` validates the session when a stored user exists

**Status:** Implemented

---

### US-1.4 — Register and login with credentials **(Planned)**
**As a** user  
**I want to** register and log in with email and password  
**So that** I can authenticate securely in production  

**Acceptance:**
- `POST /api/auth/register` and `POST /api/auth/login` return success responses
- JWT or session token replaces header-based auth

**Status:** Planned — endpoints return **501 Not implemented**

---

## Epic 2: Ticket Management (Customer)

### US-2.1 — Create a support ticket
**As a** customer  
**I want to** submit a ticket with title, description, and priority  
**So that** I can report an issue to support  

**Acceptance:**
- Form validates title (≥3 chars) and description (≥10 chars)
- `POST /api/tickets` returns 201 with new ticket
- Default status is `open`, default priority is `medium`
- `createdBy` is set from authenticated user
- Success toast and navigation to ticket detail

**Status:** Implemented

---

### US-2.2 — View my tickets
**As a** customer  
**I want to** see a list of my tickets  
**So that** I can track my requests  

**Acceptance:**
- `GET /api/tickets` returns only tickets where `createdBy` matches current user
- List supports pagination, search, and status filter

**Status:** Implemented

---

### US-2.3 — View ticket details
**As a** customer  
**I want to** open a ticket and see full details  
**So that** I can understand its current state  

**Acceptance:**
- `GET /api/tickets/:id` returns ticket if user owns it
- 403 if ticket belongs to another customer
- Detail page shows status, priority, description, comments, timeline

**Status:** Implemented

---

### US-2.4 — Update my ticket
**As a** customer  
**I want to** edit title, description, and priority on my own tickets  
**So that** I can correct or add information  

**Acceptance:**
- `PUT /api/tickets/:id` updates allowed fields
- Customer cannot update another user's ticket
- Status cannot be changed via PUT (use PATCH /status for agents)

**Status:** Implemented

---

### US-2.5 — Add a comment
**As a** customer  
**I want to** comment on my ticket  
**So that** I can provide additional context  

**Acceptance:**
- `POST /api/tickets/:id/comments` creates comment linked to ticket and user
- Empty message returns 400
- Comments appear on detail page

**Status:** Implemented

---

## Epic 3: Ticket Management (Agent)

### US-3.1 — View all tickets
**As an** agent  
**I want to** see tickets from all customers  
**So that** I can triage and resolve issues  

**Acceptance:**
- `GET /api/tickets` returns all tickets for agent/admin role
- Search and filter work across full dataset

**Status:** Implemented

---

### US-3.2 — Change ticket status
**As an** agent  
**I want to** move tickets through the workflow  
**So that** I can reflect progress accurately  

**Acceptance:**
- `PATCH /api/tickets/:id/status` allowed for agent/admin only
- Valid transitions enforced server-side
- Invalid transition returns 409 with clear message
- Customer receives 403 if attempting status change

**Status:** Implemented

---

### US-3.3 — Comment on any accessible ticket
**As an** agent  
**I want to** comment on any ticket I can view  
**So that** I can communicate with customers  

**Acceptance:**
- Agent can comment on any ticket in the system

**Status:** Implemented

---

### US-3.4 — View agent list **(Planned)**
**As an** agent  
**I want to** see a list of available agents  
**So that** I can assign tickets  

**Acceptance:**
- `GET /api/users/agents` returns agent users

**Status:** Planned — returns **501 Not implemented**

---

## Epic 4: Dashboard & Discovery

### US-4.1 — Dashboard overview
**As a** user  
**I want to** see ticket statistics on the dashboard  
**So that** I can understand ticket volume at a glance  

**Acceptance:**
- Dashboard shows counts: total, open, in_progress, resolved, closed, cancelled
- Recent tickets table (top 5 by date)
- Stats computed client-side from `GET /api/tickets?limit=100`

**Status:** Implemented (client-side; no dedicated stats API)

---

### US-4.2 — Search tickets globally
**As a** user  
**I want to** search tickets from the navbar  
**So that** I can quickly find relevant issues  

**Acceptance:**
- Navbar search navigates to `/tickets?search=<query>`
- Server-side case-insensitive search on title and description

**Status:** Implemented

---

### US-4.3 — Filter tickets by status
**As a** user  
**I want to** filter the ticket list by status  
**So that** I can focus on specific workflow stages  

**Acceptance:**
- Status filter syncs to URL
- Combined with search in single API request

**Status:** Implemented

---

## Epic 5: Settings & Navigation

### US-5.1 — Navigate the application
**As a** user  
**I want to** use sidebar and navbar navigation  
**So that** I can move between features easily  

**Acceptance:**
- Routes: Dashboard, Tickets, Create Ticket, Settings
- Responsive layout: hamburger menu on mobile, permanent sidebar on desktop

**Status:** Implemented

---

### US-5.2 — Manage user connection in settings
**As a** user  
**I want to** change my connected demo user from settings  
**So that** I can switch between customer and agent roles  

**Acceptance:**
- Settings page opens user dialog
- Role switch updates API identity

**Status:** Implemented

---

## Story Map Summary

| Epic | Implemented | Planned |
|------|-------------|---------|
| Authentication | 3 | 1 |
| Customer tickets | 5 | 0 |
| Agent tickets | 3 | 1 |
| Dashboard & discovery | 3 | 0 |
| Settings & navigation | 2 | 0 |
| **Total** | **16** | **2** |
