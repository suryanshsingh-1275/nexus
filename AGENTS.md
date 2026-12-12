# NEXUS — Agent Instructions

NEXUS is an AI-powered visual workflow automation and agent orchestration platform.

## Technology stack
- Frontend: React, TypeScript, Vite, Tailwind CSS, React Flow, Axios, Socket.IO Client
- Backend: Node.js, Express, TypeScript, Zod
- Database: PostgreSQL, Prisma
- Infrastructure: Redis, BullMQ, Socket.IO, Docker, GitHub Actions
- AI: Configurable LLM provider, structured outputs, function calling, AI agents, tool registry

## Architecture
Modular monolith. Frontend under `client/`, backend under `server/`. Database schema under `server/prisma/schema.prisma`.

## Conventions
- Strict TypeScript, no `any`.
- Zod validation for external inputs.
- Separate routes, controllers, services and repositories.
- Conventional commits (feat:, fix:, docs:, test:, chore:, refactor:).
- Never commit secrets. Never execute arbitrary user JavaScript in the backend.
- Do not introduce microservices. Do not create unnecessary abstractions.

## Verification
- `npm run typecheck` (both workspaces)
- `npm run lint` (both workspaces)
- `npm test` (both workspaces)
