# blynkchat

Real-time direct messages and group chats built with Next.js, Better Auth, Prisma and Postgres.

## Features

- Email or username sign in, sign up and password reset
- Direct chats started by searching for any account
- Groups created from existing accounts, with admin roles, member management and leaving
- Live delivery over server-sent events backed by Postgres `LISTEN/NOTIFY`
- Typing indicators, online presence, read receipts and unread counts
- Reply, edit within 15 minutes, delete for me and delete for everyone
- Profile editing and light, dark or system theme

## Getting started

```bash
cp .env.example .env
pnpm install
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The app runs on http://localhost:4040.

## Demo accounts

The seed creates `arjun`, `ananya`, `kabir`, `meera`, `rohan`, `isha`, `dev`, `aarav`, `nikhil` and `sara`. Every demo account uses the password `password123`. The seed skips work when the demo accounts already exist.

## Scripts

| Script            | Purpose                                             |
| ----------------- | --------------------------------------------------- |
| `pnpm dev`        | Start the development server                        |
| `pnpm build`      | Generate the Prisma client and build for production |
| `pnpm typecheck`  | Type check the project                              |
| `pnpm lint`       | Lint with zero warnings allowed                     |
| `pnpm check`      | Run typecheck, lint and build                       |
| `pnpm db:up`      | Start Postgres with Docker Compose                  |
| `pnpm db:migrate` | Apply Prisma migrations                             |
| `pnpm db:seed`    | Seed the demo data                                  |
| `pnpm db:studio`  | Open Prisma Studio                                  |

## Project layout

Features that are not part of this release, such as communities, attachments, reactions, polls and stories, live in `unused/` with their original paths. That folder is excluded from TypeScript, ESLint and Tailwind.
