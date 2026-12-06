<div align="center">

<img src="docs/assets/logo/launchkey.png" width="88" height="88" alt="">

# LaunchKey

**The starting point for every full-stack app I build next.**

One Bun monorepo with the stack, the tooling, and the auth already wired up.<br>
Clone it, rename it, and spend day one on your product instead of your setup.

![Runtime: Bun](https://img.shields.io/badge/runtime-Bun-f9f1e1?logo=bun&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Effect](https://img.shields.io/badge/Effect-111111)
![TanStack Start](https://img.shields.io/badge/TanStack_Start-FF4154)
![Better Auth](https://img.shields.io/badge/Better_Auth-000000)
![Turborepo](https://img.shields.io/badge/Turborepo-EF4444?logo=turborepo&logoColor=white)

</div>

## Why

Every new project starts the same way: pick a runtime, set up a monorepo, wire a linter and a formatter, add auth, and decide how errors and state flow through the app. That work takes days, and none of it is the product.

LaunchKey makes those decisions once. A new app starts from a repository that already builds, tests, and signs users in.

## The stack

| Layer           | Choice                                                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Runtime         | [Bun](https://bun.sh)                                                                                                      |
| Monorepo        | [Turborepo](https://turborepo.com)                                                                                         |
| Language        | [TypeScript 7](https://www.typescriptlang.org)                                                                             |
| Core library    | [Effect 4](https://effect.website), including Effect RPC and Effect Atom                                                   |
| Web framework   | [TanStack Start](https://tanstack.com/start) on [Nitro](https://nitro.build)                                               |
| Forms           | [TanStack Form](https://tanstack.com/form) with Effect Schema validation                                                   |
| UI              | [shadcn/ui](https://ui.shadcn.com) on Base UI and Tailwind CSS 4                                                           |
| Database        | PostgreSQL with [Drizzle ORM](https://orm.drizzle.team) on Effect SQL                                                      |
| Authentication  | [Better Auth](https://www.better-auth.com), email and password                                                             |
| Lint and format | [Oxlint](https://oxc.rs/docs/guide/usage/linter) with Effect rules, and [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) |
| Tests           | [Vitest](https://vitest.dev), [Testcontainers](https://testcontainers.com), [Playwright](https://playwright.dev)           |

## Get started

You need [Bun](https://bun.sh) 1.4.4 or later, Node.js 24 for the test runners, and Docker.

1. Install the dependencies. The `prepare` script patches TypeScript and Oxlint with the Effect diagnostics.

   ```sh
   bun install
   ```

2. Create `.env` at the repository root and set `BETTER_AUTH_SECRET` to the output of `openssl rand -base64 32`.

   ```sh
   cp .env.example .env
   ```

3. Start PostgreSQL and apply the migrations.

   ```sh
   bun run db:up
   bun run db:migrate
   ```

4. Start the app at <http://localhost:3000>.

   ```sh
   bun run dev
   ```

## Repository layout

```text
apps/web            TanStack Start app: routes, forms, server routes for auth and RPC
packages/api        RPC contract (client-safe) and its server: handlers, auth middleware, repositories
packages/auth       Better Auth as an Effect service, plus the credential rules shared with the forms
packages/db         Drizzle schema, migrations, and the Effect `Database` service
packages/ui         shadcn/ui components and the Tailwind theme
packages/tsconfig   Shared TypeScript settings
```

A request for the profile on `/home` travels through every layer:

```text
ProfileCard ─ useAtomValue(profileAtom)                     apps/web
  └─ ApiClient.query("GetProfile")         Effect Atom + RPC client
       └─ POST /api/rpc                    TanStack Start server route
            └─ AuthMiddleware              Better Auth session → CurrentUser
                 └─ GetProfile handler     packages/api
                      └─ UserRepository    Drizzle on Effect SQL → PostgreSQL
```

## Scripts

Run these from the repository root.

| Script                     | What it does                                                              |
| -------------------------- | ------------------------------------------------------------------------- |
| `bun run dev`              | Starts the app with hot reload.                                           |
| `bun run build`            | Builds the app into `apps/web/.output`.                                   |
| `bun run start`            | Serves the production build with Bun.                                     |
| `bun run check`            | Runs the format check, lint, typecheck, and unit tests.                   |
| `bun run format`           | Formats every file with Oxfmt.                                            |
| `bun run lint`             | Lints with type-aware Oxlint and the Effect rules.                        |
| `bun run typecheck`        | Typechecks every workspace.                                               |
| `bun run test`             | Runs the unit and component tests.                                        |
| `bun run test:integration` | Runs the tests that need PostgreSQL. Each starts a throwaway container.   |
| `bun run test:e2e`         | Builds the app and runs Playwright against it. Needs a migrated database. |
| `bun run db:up`            | Starts PostgreSQL with Docker Compose.                                    |
| `bun run db:generate`      | Writes a migration from changes to `packages/db/src/schema.ts`.           |
| `bun run db:migrate`       | Applies pending migrations to `DATABASE_URL`.                             |

## Tests

- **Unit tests** sit next to the code as `*.test.ts` or `*.test.tsx`. They use fakes, so they need no database.
- **Integration tests** are named `*.integration.test.ts`. They start PostgreSQL with Testcontainers and run real migrations.
- **End-to-end tests** live in `apps/web/e2e` and drive the production build in Chromium.

Before the first end-to-end run, install Chromium with `bunx playwright install chromium` from `apps/web`.

CI runs all three on every pull request. See `.github/workflows/ci.yml`.

## Add UI components

Run the shadcn CLI from `apps/web`. It writes the component into `packages/ui`.

```sh
cd apps/web
bunx --bun shadcn@latest add dialog
```

Import components from `@launchkey/ui/components/<name>`.
