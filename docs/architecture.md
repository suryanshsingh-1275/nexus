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
- **Engine** — workflow execution engine (deferred)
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
