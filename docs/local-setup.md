# Local Setup Instructions

## Prerequisites
- Node.js >= 20
- Docker & Docker Compose
- npm

## 1. Clone and install

```bash
git clone https://github.com/suryanshsingh-1275/nexus.git
cd nexus
npm install
```

## 2. Environment

Copy `.env.example` to `.env` and adjust values:

```bash
cp .env.example .env
```

Never commit `.env`. It is gitignored.

## 3. Start infrastructure (PostgreSQL + Redis)

```bash
docker compose up -d
```

## 4. Database

Generate the Prisma client and apply migrations:

```bash
npm run prisma:generate
npm run prisma:migrate:dev
```

## 5. Run the apps

Client:
```bash
npm run dev:client
```

Server:
```bash
npm run dev:server
```

Visit `http://localhost:4000/api/health` to confirm the server is running.

## 6. Verification

```bash
npm run typecheck   # both workspaces
npm run lint        # both workspaces
npm test            # both workspaces
```
