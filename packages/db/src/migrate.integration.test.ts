import { assert, layer } from "@effect/vitest";
import { sql } from "drizzle-orm";
import { Effect } from "effect";

import { Database } from "./database";
import { migrateDatabase } from "./migrate";
import { layerTest } from "./testing";

layer(layerTest, { timeout: 120_000 })("migrateDatabase", (it) => {
  it.effect("creates the Better Auth tables", () =>
    Effect.gen(function* () {
      const db = yield* Database;
      const rows = yield* db.execute<{ table_name: string }>(
        sql`
        select table_name from information_schema.tables
        where table_schema = 'public' order by table_name
      `,
        "objects",
      );
      assert.deepStrictEqual(
        rows.map((row) => row.table_name),
        ["account", "session", "user", "verification"],
      );
    }),
  );

  it.effect("is a no-op when every migration is already applied", () =>
    Effect.gen(function* () {
      yield* migrateDatabase;
      yield* migrateDatabase;
    }),
  );
});
