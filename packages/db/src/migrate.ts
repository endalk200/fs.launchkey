import { fileURLToPath } from "node:url";

import { migrate } from "drizzle-orm/effect-postgres/migrator";
import { Effect } from "effect";

import { Database } from "./database";

export const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url));

/** Applies every pending migration in `packages/db/drizzle`. */
export const migrateDatabase = Effect.gen(function* () {
  const db = yield* Database;
  yield* migrate(db, { migrationsFolder });
}).pipe(Effect.withSpan("Database.migrate"));
