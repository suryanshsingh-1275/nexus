# Architecture

## Modular monolith

A single repository with two workspaces: `client/` (frontend) and `server/` (backend). No microservices are introduced.

## Frontend (`client/`)

- **Application shell** — layout, routing, theme provider
- **Features** — domain feature modules
- **Components** — presentational UI components
- **Hooks** — reusable React hooks
- **Services** — API and socket clients
- **State management** — global/client state
- **Types** — shared TypeScript types

Tech: React, TypeScript, Vite, Tailwind CSS, React Flow, Axios, Socket.IO Client.

## Backend (`server/`)

- **Config** — centralized environment validation (Zod)
- **Modules** — domain feature modules (users, orgs, workflows, executions, tools, integrations, credentials, schedules, approval requests)
- **Engine** — graph definitions, node registry, validation, execution context, and sequential executor
- **AI** — LLM provider abstraction, structured outputs, function calling (deferred)
- **Queue** — BullMQ + Redis (deferred)
- **Workers** — job workers (deferred)
- **Sockets** — Socket.IO real-time updates (deferred)
- **Middleware** — error handling, request validation, CORS, logging
- **Shared utilities** — helpers, logger, constants

Each module separates routes, controllers, services, and repositories. External inputs validated with Zod. Strict TypeScript throughout.

## Database (`server/prisma/schema.prisma`)

Initial normalized tables:

- Users
- Organizations
- OrganizationMembers
- Workflows
- WorkflowVersions
- Executions
- NodeExecutions
- Tools
- Integrations
- Credentials
- ExecutionLogs
- Schedules
- ApprovalRequests

Tables are added as required by actual functionality.

## Infrastructure

- Docker Compose: PostgreSQL + Redis
- GitHub Actions: CI (typecheck, lint, test)

## Communication

- Client ↔ Server: REST API (Axios) + Socket.IO for real-time events

## Workflow Execution

### Graph definition

A workflow definition is a JSON graph:

```json
{
  "nodes": [
    { "id": "trigger", "type": "manualTrigger", "data": { "config": {} } },
    { "id": "set", "type": "setVariable", "data": { "config": { "variableName": "greeting", "value": "hello" } } },
    { "id": "output", "type": "output", "data": { "config": {} } }
  ],
  "edges": [
    { "id": "e1", "source": "trigger", "target": "set" },
    { "id": "e2", "source": "set", "target": "output" }
  ],
  "metadata": {}
}
```

Node configuration lives under `data.config`. Edges from a conditional node may set `sourceHandle` to `if` or `else` to select the active branch. Workflow versions snapshot the full definition on create and on every definition update.

### Execution flow

1. `POST /api/executions/run` validates authentication, organization membership, and the graph (unique IDs, references, unknown types, cycles, disconnected nodes).
2. An `Execution` is created with status `running` and an `ExecutionContext` holding variables, trigger payload, and per-node outputs.
3. The sequential executor topologically sorts the graph, passes predecessor outputs and variables as inputs, resolves handlers from the node registry, and persists each `NodeExecution` with input/output/error timestamps.
4. Conditional nodes deactivate outgoing edges whose `sourceHandle` does not match the evaluated branch; targets with no active incoming edges are recorded as `skipped`.
5. The execution is updated to `completed` or `failed` with its output or error.

### APIs

- `POST /api/executions/run` — body `{ workflowId, triggerPayload? }`
- `GET /api/executions/:id` — execution plus all node executions
- `GET /api/executions/:id/nodes/:nodeId` — a single node execution with input/output/error
- `GET /api/executions?workflowId=:id` — execution history

All execution routes require a JWT and organization membership. The workflow detail page can run a workflow with an optional JSON trigger payload and opens an execution detail view showing node results.
