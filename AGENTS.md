# LaunchKey

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `endalk200/fs.launchkey`. See `docs/agents/issue-tracker.md`.

### Skill labels

Each Triage and Wayfinder role uses a label with the same name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and one `docs/adr/` at the repository root. See `docs/agents/domain.md`.

## Working in this repo

- Run `bun run check` before handing work back. Run `bun run test:integration` when you touch `packages/db`, `packages/auth`, or `packages/api`, and `bun run test:e2e` when you change a user flow.
- Before writing Effect code, read the `effect` skill. Effect diagnostics come from Oxlint (`bun run lint`), not from `tsc`.
- `effecttsgo/unstable-api-usage` is off on purpose: RPC, Atom, and the HTTP modules are marked unstable, and the stack depends on them.
- Keep `packages/api/src/index.ts` and everything it imports safe for the browser. Server code goes under `packages/api/src/server`, and app-only server modules end in `.server.ts`.
- Better Auth uses its own `pg` pool because its adapter awaits Promises. Repositories use the Effect `Database` service instead.
- Errors that cross the RPC boundary carry no internal detail. Log the cause on the server, then fail with `InternalServerError`.
- Add shadcn components with the CLI from `apps/web` (see the README). For a link that looks like a button, put `buttonVariants()` on `<Link>`; Base UI's `Button` gives a rendered link the `button` role.
- Change the database by editing `packages/db/src/schema.ts`, then run `bun run db:generate`. Never edit a committed migration.
