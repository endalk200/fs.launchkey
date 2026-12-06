import { Database, type PersistenceError, persistenceError, schema } from "@launchkey/db";
import { eq } from "drizzle-orm";
import { Context, DateTime, Effect, Layer, Option } from "effect";

import { Profile } from "../account";
import { UserId } from "../current-user";

export class UserRepository extends Context.Service<
  UserRepository,
  {
    readonly findProfile: (id: UserId) => Effect.Effect<Option.Option<Profile>, PersistenceError>;
  }
>()("@launchkey/api/UserRepository") {
  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const db = yield* Database;

      const findProfile = Effect.fn("UserRepository.findProfile")(function* (id: UserId) {
        const rows = yield* db
          .select({
            id: schema.user.id,
            name: schema.user.name,
            email: schema.user.email,
            createdAt: schema.user.createdAt,
          })
          .from(schema.user)
          .where(eq(schema.user.id, id))
          .limit(1);

        return Option.map(Option.fromUndefinedOr(rows[0]), (row) =>
          Profile.make({
            id: UserId.make(row.id),
            name: row.name,
            email: row.email,
            createdAt: DateTime.fromDateUnsafe(row.createdAt),
          }),
        );
      }, persistenceError("UserRepository.findProfile"));

      return UserRepository.of({ findProfile });
    }),
  );
}
