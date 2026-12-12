# Project Vision

NEXUS is an AI-powered visual workflow automation and agent orchestration platform.

## Problem

Teams today stitch together automation with fragile scripts, no-code tools that lock them in, and AI agents that run in isolation. There is no unified platform that combines a visual workflow builder with governed agent execution, human-in-the-loop approvals, and full observability.

## Solution

NEXUS gives teams a single platform to:

1. **Design visually** — compose agents, tools, and integrations into directed graphs on a React Flow canvas.
2. **Execute reliably** — trigger workflows on schedule, via webhook, or on demand; each step runs through a durable queue (BullMQ) with retries and structured LLM outputs.
3. **Govern with humans** — approval requests pause execution until a reviewer acts.
4. **Observe everything** — per-node execution logs, real-time Socket.IO updates, and a full audit trail.

## Scope (Phase 1 — Foundation)

Repository scaffolding, frontend shell, backend API foundation, database schema (users, organizations, workflows, executions, tools, integrations, credentials, schedules, approval requests), Docker Compose for Postgres + Redis, lint/type/test tooling.

Authentication, AI agents, workflow execution engine, and React Flow canvas are deferred to later phases.
