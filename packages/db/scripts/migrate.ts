import { BunRuntime } from "@effect/platform-bun";
import { Effect } from "effect";

import { Database, migrateDatabase } from "../src/index";

migrateDatabase.pipe(
  Effect.tap(() => Effect.logInfo("Database migrations applied")),
  Effect.provide(Database.layer),
  BunRuntime.runMain,
);
