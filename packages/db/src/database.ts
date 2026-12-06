import { PgClient } from "@effect/sql-pg";
import * as PgDrizzle from "drizzle-orm/effect-postgres";
import { Config, Context, Duration, type Effect, Layer } from "effect";

export const DatabaseUrl = Config.Redacted("DATABASE_URL");

const makeDatabase = PgDrizzle.makeWithDefaults();

export type DatabaseClient = Effect.Success<typeof makeDatabase>;

/**
 * Drizzle on top of Effect SQL. Queries are Effects: `yield* db.select().from(user)`.
 */
export class Database extends Context.Service<Database, DatabaseClient>()(
  "@launchkey/db/Database",
) {
  static readonly layer = Layer.effect(this, makeDatabase).pipe(
    Layer.provide(
      PgClient.layerConfig({
        url: DatabaseUrl,
        maxConnections: Config.Int("DATABASE_POOL_MAX").pipe(Config.withDefault(10)),
        connectTimeout: Config.succeed(Duration.seconds(5)),
        idleTimeout: Config.succeed(Duration.seconds(30)),
        acquireTimeout: Config.succeed(Duration.seconds(10)),
      }),
    ),
  );
}
