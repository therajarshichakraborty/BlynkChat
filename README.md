<div align="center">

# BlynkChat

**Real-time direct messages and group chats that feel instant on every screen.**

Built with Next.js 16, React 19, Socket.IO, Better Auth, Prisma and PostgreSQL.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169e1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2d3748?logo=prisma&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)

![BlynkChat dashboard](.github/screenshots/dashboard-light.webp)

</div>

## Table of contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Security](#security)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contributing](#contributing)

## Overview

BlynkChat is a full stack messaging app for one to one conversations and groups. Messages, typing indicators, presence and read receipts arrive over a single WebSocket connection per tab. PostgreSQL is the source of truth and also the event bus, so the app scales across server processes without Redis.

The interface adapts from phone to tablet to desktop, ships light and dark themes, and keeps every piece of business logic and authorization on the server.

## Screenshots

### Dashboard

Krishna opens BlynkChat and finds a new message from Arjun at the top of the chat list, with the unread count on the conversation and the filter bar.

| Light                                                                | Dark                                                               |
| -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Dashboard in light mode](.github/screenshots/dashboard-light.webp) | ![Dashboard in dark mode](.github/screenshots/dashboard-dark.webp) |

![Chat list with an unread conversation](.github/screenshots/dashboard-inbox.webp)

### Creating a group

A two step flow: name the group and add a photo, then pick who joins.

| 1. Start a new group                                                  | 2. Crop the group photo                                        |
| --------------------------------------------------------------------- | -------------------------------------------------------------- |
| ![Empty group details step](.github/screenshots/group-1-details.webp) | ![Group photo cropper](.github/screenshots/group-2-photo.webp) |

| 3. Name and describe it                                               | 4. Choose members                                                  |
| --------------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Filled group details step](.github/screenshots/group-3-filled.webp) | ![Member selection step](.github/screenshots/group-4-members.webp) |

**5. The group is live**, with system messages for every change and member roles in the side panel.

![Newly created group](.github/screenshots/group-5-created.webp)

### Footer

The oversized wordmark rests quietly behind the footer and picks up a moving red, pink, violet and blue gradient when you hover the letters.

| At rest                                            | On hover                                                  |
| -------------------------------------------------- | --------------------------------------------------------- |
| ![Footer at rest](.github/screenshots/footer.webp) | ![Footer on hover](.github/screenshots/footer-hover.webp) |

## Features

### Messaging

- One to one chats, started by searching for any account by name or username
- Reply to any message, edit within 15 minutes, delete for yourself, or delete for everyone within an hour
- Cursor based history: 40 messages per page, older messages load as you scroll up while the scroll position stays anchored
- Optimistic sending, matched to the saved message by a client generated id so nothing flickers or duplicates

### Real-time

- One Socket.IO connection per tab, WebSocket first with automatic long polling fallback
- Typing indicators, throttled on the client and rate limited on the server, never written to the database
- Online presence with a grace period on disconnect, and last seen timestamps that respect privacy settings
- Sent, delivered and read receipts, plus unread counts per chat and in total
- Missed events are replayed after a reconnect using the last event id the client saw

### Groups

- A two step creation flow with photo cropping
- Owner, admin and member roles: add and remove members, promote, demote, transfer ownership and leave
- Editable name, description and photo, with system messages recording every change
- Groups in common shown on every direct chat profile

### Accounts

- Sign up and sign in with email and password, or with a username
- Forgot password and reset password flows
- Profile editing with avatar upload and an in browser cropper
- Light, dark and system themes saved to the account
- Server side blocking rules that stop messages, typing and presence between blocked users

## Tech stack

| Layer      | Technology                                                                 |
| ---------- | -------------------------------------------------------------------------- |
| Framework  | Next.js 16 App Router, React 19, Server Components and Server Actions      |
| Language   | TypeScript in strict mode with `noUncheckedIndexedAccess`                  |
| Styling    | Tailwind CSS 4 with design tokens, inline SVG icons                        |
| Auth       | Better Auth with email and password plus the username plugin               |
| Database   | PostgreSQL 17 through Prisma 7 and the `@prisma/adapter-pg` driver adapter |
| Real-time  | Socket.IO 4 on a custom Node server, fed by Postgres `LISTEN/NOTIFY`       |
| Validation | Zod on every server input                                                  |
| Media      | Local disk storage in development, Vercel Blob when a token is set         |

## Architecture

```mermaid
flowchart LR
    Browser["Browser tab"] -- "HTTP: pages and server actions" --> Next["Next.js app"]
    Browser <-- "WebSocket: events and typing" --> IO["Socket.IO server"]
    Next -- "writes, then pg_notify" --> PG[("PostgreSQL")]
    PG -- "LISTEN relay_events" --> Hub["Realtime hub"]
    Hub -- "fan out per user" --> IO
    IO -- "session check" --> Auth["Better Auth"]
```

How a message travels:

1. The sender's browser calls a server action. The message appears instantly through `useOptimistic`.
2. The action validates the input with Zod, and the message service checks membership, role, blocks and rate limits before writing in a transaction.
3. After the transaction commits, the service publishes a small event with `pg_notify`. Events carry ids, not message bodies, so they stay well under the 8 KB payload limit.
4. Every server process holds one `LISTEN` connection. Its hub resolves which connected users should receive the event and emits it on their sockets.
5. The recipient's conversation store applies the event and fetches the message it points to.

Key design decisions:

- **One process, one port.** `server.ts` runs Next.js and Socket.IO together. It routes `/socket.io` upgrades to Socket.IO and everything else, including hot reload, to Next.js.
- **Transport is thin.** `server.ts` only owns sockets. Authentication and fan out live in `lib/server/realtime/gateway.ts`, which `instrumentation.ts` installs into the Next.js server.
- **Postgres as the bus.** `LISTEN/NOTIFY` lets several instances share events with no extra infrastructure.
- **Layered server code.** Components never touch Prisma. Server actions only parse input and call services. Services hold all business logic and authorization, and take the acting user id first.

## Getting started

### Prerequisites

- Node.js 20 or newer
- pnpm
- Docker, for the local PostgreSQL container

### Installation

```bash
git clone <your-fork-url> blynkchat
cd blynkchat
cp .env.example .env
pnpm install
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open http://localhost:4040.

### Demo accounts

The seed creates `arjun`, `ananya`, `kabir`, `meera`, `rohan`, `isha`, `dev`, `aarav`, `nikhil` and `sara`, each with the password `password123`. Sign in as two different users in two browsers to watch messages, typing and receipts move in real time.

## Environment variables

| Variable                                            | Required   | Description                                                         |
| --------------------------------------------------- | ---------- | ------------------------------------------------------------------- |
| `DATABASE_URL`                                      | Yes        | PostgreSQL connection string                                        |
| `BETTER_AUTH_SECRET`                                | Yes        | Random string of at least 32 characters used to sign sessions       |
| `BETTER_AUTH_URL`                                   | Yes        | Public URL of the app, for example `http://localhost:4040`          |
| `STORAGE_DIR`                                       | No         | Folder for uploaded media in development. Defaults to `storage`     |
| `BLOB_READ_WRITE_TOKEN`                             | No         | Vercel Blob token. When set, uploads go to Blob instead of disk     |
| `PORT`                                              | No         | Port for the custom server. Defaults to `4040`                      |
| `NEXT_PUBLIC_SOCKET_URL`                            | No         | URL of a separate socket server, read at runtime. Leave empty to use the same origin |
| `SOCKET_ALLOWED_ORIGINS`                            | No         | Comma separated origins the standalone socket server accepts        |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Local only | Credentials for the Docker Compose database                         |

Server variables are parsed once with Zod in `lib/server/env.ts`, so the app fails fast on a bad configuration.

## Scripts

| Script              | Purpose                                                 |
| ------------------- | ------------------------------------------------------- |
| `pnpm dev`          | Start Next.js and Socket.IO in development on port 4040 |
| `pnpm build`        | Generate the Prisma client and build for production     |
| `pnpm start`        | Start the production server                             |
| `pnpm socket:dev`   | Run the standalone socket server with reload            |
| `pnpm socket:start` | Run the standalone socket server, used on Render        |
| `pnpm typecheck`    | Generate types and run the TypeScript compiler          |
| `pnpm lint`         | Run ESLint with zero warnings allowed                   |
| `pnpm check`        | Run typecheck, lint and build in sequence               |
| `pnpm db:up`        | Start PostgreSQL with Docker Compose                    |
| `pnpm db:migrate`   | Apply Prisma migrations                                 |
| `pnpm db:seed`      | Load the demo data                                      |
| `pnpm db:studio`    | Open Prisma Studio                                      |

## Project structure

```text
app/
  (marketing)/              landing page and coming soon pages
  (auth)/                   login, signup, forgot and reset password
  (app)/                    chats, groups and settings behind authentication
  api/                      auth handler, avatar and group photo uploads, media streaming
components/                 UI grouped by feature: chat, group, settings, shell, landing, ui
lib/
  actions/                  server actions that validate input and call services
  server/
    services/               business logic and authorization, one file per domain
    realtime/               notify publisher, listen hub, presence and socket gateway
    auth.ts                 Better Auth configuration
    db.ts                   Prisma client with the pg driver adapter
    env.ts                  typed environment parsing
    rate-limit.ts           in memory rate limiter
  validation/               Zod schemas shared by forms and actions
  realtime-client.ts        Socket.IO client hook with reconnect and replay
prisma/
  schema.prisma             data model
  migrations/               committed migrations
  seed.ts                   demo data
server.ts                   custom server that runs Next.js and Socket.IO together
socket-server.ts            standalone Socket.IO server for Render
render.yaml                 Render blueprint for the socket server
instrumentation.ts          installs the socket gateway inside the Next.js server
proxy.ts                    fast redirect to login for signed out visitors
types/                      shared TypeScript types, including socket event contracts
```

## Security

- Every page, action and route handler resolves the session on the server. The proxy is only a fast redirect.
- Authorization lives in services. Conversation and user ids sent by the client are never trusted.
- Socket connections authenticate with a signed token that expires after 60 seconds, issued only to signed in users, and handshakes from unknown origins are rejected.
- All input is validated with Zod on the server, even when the client already validated it.
- Sending, uploads and actions are rate limited per user. Better Auth rate limits the auth endpoints.
- Uploaded media is served only to signed in users, through an authenticated route.
- React renders all user content. `dangerouslySetInnerHTML` is never used for anything a user wrote.

## Deployment

The web app runs on Vercel and the Socket.IO server runs on Render. Both share one PostgreSQL database, which also carries real-time events between them through `LISTEN/NOTIFY`.

```mermaid
flowchart LR
    Browser["Browser"] -- "pages, actions, socket token" --> Vercel["Vercel: Next.js"]
    Browser <-- "WebSocket" --> Render["Render: socket server"]
    Vercel -- "writes and pg_notify" --> DB[("PostgreSQL")]
    DB -- "LISTEN" --> Render
```

The browser cannot send the Vercel session cookie to Render, so it first asks `GET /api/realtime/token` for a signed token that is valid for 60 seconds. The socket server verifies it with the shared `BETTER_AUTH_SECRET`.

### 1. Database

Create a PostgreSQL database on Neon, Supabase or Render. Copy two connection strings:

- A **pooled** URL for Vercel
- A **direct**, non-pooled URL for Render and for migrations, because `LISTEN` does not work through a transaction pooler

Apply the migrations once from your machine:

```bash
DATABASE_URL="<direct url>" pnpm prisma migrate deploy
DATABASE_URL="<direct url>" pnpm db:seed
```

### 2. Socket server on Render

1. Push the repository to GitHub.
2. In Render, choose **New**, then **Blueprint**, and select the repository. `render.yaml` creates the `blynkchat-socket` web service.
3. Fill in the environment variables:

| Variable                 | Value                                                       |
| ------------------------ | ----------------------------------------------------------- |
| `DATABASE_URL`           | The direct connection string                                |
| `BETTER_AUTH_SECRET`     | The same secret you will give Vercel                        |
| `BETTER_AUTH_URL`        | Your Vercel URL, for example `https://blynkchat.vercel.app` |
| `SOCKET_ALLOWED_ORIGINS` | Your Vercel URL. Separate several with commas               |

4. Deploy and check that `https://<service>.onrender.com/health` returns `{"ok":true}`.

### 3. Web app on Vercel

1. Import the repository in Vercel. It detects Next.js and runs `pnpm build`.
2. Under **Storage**, create a Blob store and connect it to the project. This sets `BLOB_READ_WRITE_TOKEN`, so uploads work without a disk.
3. Add the environment variables:

| Variable                       | Value                                                                |
| ------------------------------ | -------------------------------------------------------------------- |
| `DATABASE_URL`                 | The pooled connection string                                         |
| `BETTER_AUTH_SECRET`           | The same secret as Render                                            |
| `BETTER_AUTH_URL`              | Your Vercel URL                                                      |
| `NEXT_PUBLIC_SOCKET_URL`       | Your Render URL, for example `https://blynkchat-socket.onrender.com` |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1`, so Vercel uses the pnpm version pinned in `package.json`        |

4. Deploy. The server reads `NEXT_PUBLIC_SOCKET_URL` (or `SOCKET_URL`) at runtime and hands it to the browser with the socket token. Set it for the **Production** environment, then redeploy so the change takes effect.

### Production notes

- Use a paid Render instance. Free instances sleep when idle, and a sleeping socket server means no live updates until it wakes.
- Run a single Render instance. Presence is tracked in memory on the socket server.
- Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32` and never reuse the development value.
- Locally, `pnpm dev` still runs everything on one port. To try the split setup locally, run `pnpm socket:dev` with `PORT=4050` and set `NEXT_PUBLIC_SOCKET_URL=http://localhost:4050`.

## Roadmap

The landing page lists these as coming soon:

- Voice and video calls, voice rooms and screen sharing
- Voice notes, photos and file sharing
- Reactions, polls, threads and stories
- Channels and communities

## Contributing

1. Create a branch from `dev`.
2. Follow [Conventional Commits](https://www.conventionalcommits.org), for example `feat: add message reactions`.
3. Run `pnpm check` before opening a pull request. It must pass with no type errors, no lint warnings and a clean build.
