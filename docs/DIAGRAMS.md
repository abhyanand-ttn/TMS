# Diagrams — Ticket Management System

> Visual reference for system flows, component interactions, and cross-cutting behavior.  
> Complements [ARCHITECTURE.md](./ARCHITECTURE.md) and [STATE_MACHINE.md](./STATE_MACHINE.md).

---

## Diagram Index

| # | Diagram | Type | Also in |
|---|---------|------|---------|
| 1 | [User Journey](#1-user-journey) | Flowchart | — |
| 2 | [Create Ticket Flow](#2-create-ticket-flow) | Sequence | — |
| 3 | [Status Change Flow](#3-status-change-flow) | Sequence | [STATE_MACHINE.md](./STATE_MACHINE.md) |
| 4 | [Comment Flow](#4-comment-flow) | Sequence | — |
| 5 | [Search & Filter Flow](#5-search--filter-flow) | Sequence | — |
| 6 | [Frontend Error & Retry](#6-frontend-error--retry) | Flowchart | — |
| 7 | [Hook Data Lifecycle](#7-hook-data-lifecycle) | State | — |
| 8 | [Component Interaction Map](#8-component-interaction-map) | Flowchart | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| 9 | [Backend Module Dependencies](#9-backend-module-dependencies) | Flowchart | — |
| 10 | [Frontend Module Dependencies](#10-frontend-module-dependencies) | Flowchart | — |

---

## 1. User Journey

High-level paths for **customer** and **agent** roles through the application.

```mermaid
flowchart TD
    Start([Open App]) --> Auth{Authenticated?}
    Auth -->|No / Dev| Demo[Auto-select demo user]
    Auth -->|Yes| Dash[Dashboard]
    Demo --> Dash

    Dash --> List[View Ticket List]
    Dash --> Create[Create Ticket]

    Create --> Form[Fill TicketForm]
    Form -->|POST /tickets| Created[Ticket created — status: open]
    Created --> Detail[View Ticket Detail]

    List -->|Search / Filter| List
    List --> Detail

    Detail --> Edit[Edit Ticket]
    Detail --> Comment[Add Comment]
    Detail -->|Agent only| Status[Change Status]

    Status --> SM{Valid transition?}
    SM -->|Yes| Detail
    SM -->|No| Err409[409 error toast]

    Edit -->|PUT /tickets/:id| Detail
    Comment -->|POST /comments| Detail

    subgraph AgentPath["Agent-only actions"]
        Status
        ListAll[See all tickets]
    end

    subgraph CustomerPath["Customer-scoped actions"]
        OwnList[See own tickets only]
        Create
        Edit
        Comment
    end
```

---

## 2. Create Ticket Flow

End-to-end sequence from form submit to navigation.

```mermaid
sequenceDiagram
    actor User
    participant Page as CreateTicketPage
    participant Form as TicketForm
    participant Hook as useCreateTicket
    participant Svc as ticketService
    participant Axios as api/axios
    participant Route as ticket.routes
    participant Ctrl as ticket.controller
    participant SvcB as ticket.service
    participant Repo as ticket.repository
    participant DB as MongoDB

    User->>Form: Fill title, description, priority
    User->>Form: Submit
    Form->>Page: onSubmit(payload)
    Page->>Hook: execute(payload)
    Hook->>Hook: Check isAuthReady + isAuthenticated
    Hook->>Svc: createTicket(payload)
    Svc->>Axios: POST /tickets
    Note over Axios: x-user-id header attached
    Axios->>Route: HTTP request
    Route->>Route: ensureDatabase → authenticate → validate
    Route->>Ctrl: createTicket
    Ctrl->>SvcB: createTicket(data, user)
    SvcB->>Repo: create({ ...data, createdBy })
    Repo->>DB: insert (status defaults to open)
    DB-->>Repo: Ticket document
    Repo-->>SvcB: ticket
    SvcB-->>Ctrl: ticket
    Ctrl-->>Axios: 201 { success, data }
    Axios-->>Hook: response
    Hook->>Hook: showSuccess toast
    Hook-->>Page: onSuccess(ticket)
    Page->>User: navigate to /tickets/:id
```

---

## 3. Status Change Flow

Agent-initiated status transition with confirmation dialog and server validation.

```mermaid
sequenceDiagram
    actor Agent
    participant UI as StatusActions
    participant Dialog as ConfirmDialog
    participant Hook as useUpdateTicketStatus
    participant Svc as ticketService
    participant API as Express API
    participant SvcB as ticket.service
    participant SM as statusTransitions
    participant DB as MongoDB

    Agent->>UI: Click "Mark as In Progress"
    UI->>Dialog: Show confirmation
    Agent->>Dialog: Confirm
    Dialog->>Hook: execute(id, in_progress)
    Hook->>Svc: updateTicketStatus(id, status)
    Svc->>API: PATCH /tickets/:id/status
    API->>API: authorize(agent, admin)
    API->>SvcB: updateStatus(id, { status }, user)
    SvcB->>DB: findById(id)
    DB-->>SvcB: ticket (status: open)
    SvcB->>SM: validateStatusTransition(open, in_progress)
    SM-->>SvcB: { valid: true }
    SvcB->>DB: updateById(id, { status })
    DB-->>SvcB: updated ticket
    SvcB-->>Hook: 200 response
    Hook->>Hook: showSuccess toast
    Hook-->>UI: onSuccess(updated ticket)
    UI->>Agent: UI reflects new status
```

---

## 4. Comment Flow

Adding and listing comments on a ticket detail page.

```mermaid
sequenceDiagram
    participant Page as TicketDetailPage
    participant Form as CommentForm
    participant List as CommentList
    participant AddHook as useAddComment
    participant GetHook as useTicketComments
    participant Svc as ticketService
    participant API as Express API
    participant SvcB as comment.service
    participant DB as MongoDB

    Page->>GetHook: mount (ticketId)
    GetHook->>Svc: getComments(ticketId)
    Svc->>API: GET /tickets/:id/comments
    API->>SvcB: getComments(ticketId, user)
    SvcB->>DB: find ticket + comments
    DB-->>List: comments array

    Form->>AddHook: execute(ticketId, message)
    AddHook->>Svc: addComment(ticketId, message)
    Svc->>API: POST /tickets/:id/comments
    API->>SvcB: addComment(ticketId, data, user)
    SvcB->>DB: create comment
    DB-->>AddHook: new comment
    AddHook->>Page: setComments(prev + comment)
    Page->>List: Re-render with new comment
    Page->>Page: ActivityTimeline updates
```

---

## 5. Search & Filter Flow

Debounced server-side search and status filtering on the ticket list.

```mermaid
sequenceDiagram
    actor User
    participant Filters as TicketFilters
    participant Debounce as useDebounce
    participant Hook as useTicketList
    participant Svc as ticketService
    participant API as Express API
    participant SvcB as ticket.service
    participant DB as MongoDB

    User->>Filters: Type in search box
    Filters->>Debounce: search input (400ms)
    Debounce->>Hook: debouncedSearch updated
    Hook->>Hook: useEffect → execute()
    Hook->>Svc: getTickets({ search, status, page })
    Svc->>API: GET /tickets?search=...&status=...
    API->>SvcB: getTickets(query, user)
    Note over SvcB: buildListFilter — role scope + $regex
    SvcB->>DB: findWithFilters
    DB-->>Hook: tickets + pagination
    Hook-->>Filters: Re-render table/cards
```

---

## 6. Frontend Error & Retry

How API failures propagate from Axios to the UI.

```mermaid
flowchart TD
    REQ[API Request] --> Axios[axios interceptor]
    Axios -->|success| OK[Return data to hook]
    Axios -->|failure| Norm[normalizeApiError]
    Norm --> Retry{Retryable?}
    Retry -->|408/429/5xx/network| Backoff[Exponential backoff]
    Backoff -->|max 3 retries| REQ
    Backoff -->|exhausted| Err[ApiError]
    Retry -->|4xx / skipRetry| Err

    Err --> Handler{401?}
    Handler -->|Yes, not /auth/me| ReAuth[clearSession + demo login]
    Handler -->|No| Hook[useApi / useMutation]

    Hook --> RS[RequestState / ErrorAlert]
    RS -->|onRetry| RetryBtn[User clicks Retry]
    RetryBtn --> REQ

    Hook -->|mutation + showErrorToast| Toast[ToastContext error]
```

---

## 7. Hook Data Lifecycle

States managed by `useApi` for fetch operations.

```mermaid
stateDiagram-v2
    [*] --> Idle: hook mounted

    Idle --> InitialLoading: execute() first call
    InitialLoading --> Success: data returned
    InitialLoading --> Error: request failed

    Success --> Refetching: execute() again
    Refetching --> Success: data returned
    Refetching --> Error: request failed

    Error --> InitialLoading: retry()
    Error --> Idle: reset()

  note right of InitialLoading
    isInitialLoading = true
    Full-page Loader shown
  end note

  note right of Refetching
    isRefetching = true
    LoadingOverlay on content
  end note
```

---

## 8. Component Interaction Map

How pages, hooks, contexts, and services connect at runtime.

```mermaid
flowchart TB
    subgraph Contexts
        Auth[AuthContext]
        Toast[ToastContext]
    end

    subgraph Pages
        Dash[DashboardPage]
        List[TicketListPage]
        Create[CreateTicketPage]
        Detail[TicketDetailPage]
        Edit[EditTicketPage]
    end

    subgraph Hooks
        UTList[useTicketList]
        UTDash[useDashboardTickets]
        UTTicket[useTicket]
        UTCreate[useCreateTicket]
        UTStatus[useUpdateTicketStatus]
        UTComment[useAddComment / useTicketComments]
        Filters[useTicketFilters]
    end

    subgraph Services
        TSvc[ticketService]
        USvc[userService]
    end

  Auth --> Dash & List & Create & Detail & Edit
  Toast --> UTCreate & UTStatus & UTComment

  Dash --> UTDash --> TSvc
  List --> Filters --> UTList --> TSvc
  Create --> UTCreate --> TSvc
  Detail --> UTTicket & UTStatus & UTComment --> TSvc
  Edit --> UTTicket --> TSvc

  TSvc --> Axios[api/axios + retry]
  USvc --> Axios
  Auth --> Axios
```

---

## 9. Backend Module Dependencies

Dependency direction between backend layers (imports flow downward).

```mermaid
flowchart BT
    Routes[routes/] --> Controllers[controllers/]
    Routes --> Middleware[middleware/]

    Controllers --> Services[services/]
    Controllers --> Validators[validators/]

    Services --> Repositories[repositories/]
    Services --> Utils[utils/ statusTransitions, ApiError]

    Repositories --> Models[models/]

    Middleware --> Repositories
    Middleware --> Utils

    Models --> Enums[constants/enums.js]

    Config[config/ env, db, logger, seed] --> App[app.js / server.js]
    App --> Routes
```

---

## 10. Frontend Module Dependencies

Dependency direction in the React client.

```mermaid
flowchart BT
    Pages[pages/] --> Hooks[hooks/]
    Pages --> Components[components/]
    Pages --> Context[context/]

    Components --> Hooks
    Components --> Utils[utils/]
    Components --> Theme[theme/]

    Hooks --> Services[services/]
    Hooks --> Context

    Services --> API[api/ axios, retry, errors]

    Context --> API

    Routes[routes/] --> Pages
    App[App.jsx] --> Routes
    App --> Context
    App --> Theme
```

---

## Related Documents

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design with core diagrams
- [STATE_MACHINE.md](./STATE_MACHINE.md) — Status workflow diagrams
- [DATABASE.md](./DATABASE.md) — ER diagram and indexes
- [API.md](./API.md) — Endpoint reference
- [PROJECT_FLOW.md](./PROJECT_FLOW.md) — Narrative project flow (Step 14)
