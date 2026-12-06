import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { ConfigProvider, Context, Effect, Layer } from "effect";

import { Database } from "./database";
import { migrateDatabase } from "./migrate";

const POSTGRES_IMAGE = "postgres:19-alpine";

/** A throwaway PostgreSQL server for integration tests. Requires Docker. */
export class PostgresContainer extends Context.Service<
  PostgresContainer,
  { readonly url: string }
>()("@launchkey/db/testing/PostgresContainer") {
  static readonly layer = Layer.effect(
    this,
    Effect.acquireRelease(
      Effect.promise(() => new PostgreSqlContainer(POSTGRES_IMAGE).start()),
      (container) => Effect.promise(() => container.stop()),
    ).pipe(Effect.map((container) => ({ url: container.getConnectionUri() }))),
  );
}

/**
 * Points `DATABASE_URL` at the container so every layer that reads it
 * (Effect SQL and Better Auth) connects to the same database.
 */
export const layerTestConfig = Layer.unwrap(
  PostgresContainer.use(({ url }) =>
    Effect.succeed(
      ConfigProvider.layerAdd(ConfigProvider.fromUnknown({ DATABASE_URL: url }), {
        asPrimary: true,
      }),
    ),
  ),
).pipe(Layer.provideMerge(PostgresContainer.layer));

/** A migrated `Database` backed by a fresh container. */
export const layerTest = Layer.effectDiscard(migrateDatabase).pipe(
  Layer.provideMerge(Database.layer),
  Layer.provideMerge(layerTestConfig),
);
