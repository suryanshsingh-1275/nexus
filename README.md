# NEXUS

AI-powered visual workflow automation and agent orchestration platform.

## Vision

NEXUS enables teams to visually design, execute, and observe AI-powered workflows. Users compose agents, tools, and integrations into directed graphs using a React Flow canvas, then trigger executions on schedule, via webhook, or on demand. Each execution is observable step-by-step, with structured LLM outputs, function calling, human approval gates, and full audit logging.

## Technology stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Flow, Axios, Socket.IO Client
- Backend: Node.js, Express, TypeScript, Zod
- Database: PostgreSQL, Prisma
- Infrastructure: Redis, BullMQ, Socket.IO, Docker, GitHub Actions
- AI: Configurable LLM provider, structured outputs, function calling, AI agents, tool registry

## Architecture

Modular monolith:

```
nexus/
├── client/          # React + TypeScript + Vite frontend
├── server/          # Express + TypeScript backend
│   └── prisma/      # Prisma schema and migrations
├── docker-compose.yml
├── kilo.json
├── package.json     # root workspace config
└── AGENTS.md        # agent instructions
```

Backend layers (modular monolith): config, modules, engine, AI, queue, workers, sockets, middleware, shared utilities. Routes, controllers, services and repositories are separated. External inputs are validated with Zod.

## Conventions

- Strict TypeScript, no `any`.
- Conventional commits (feat:, fix:, docs:, test:, chore:, refactor:).
- Never commit secrets. Never execute arbitrary user JavaScript in the backend.
- Do not introduce microservices. Do not create unnecessary abstractions.

## Verification

```bash
npm run typecheck   # both workspaces
npm run lint        # both workspaces
npm test            # both workspaces
```

## Local setup

See `docs/local-setup.md`.

## License

MIT
