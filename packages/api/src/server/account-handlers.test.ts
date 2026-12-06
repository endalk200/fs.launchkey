import { assert, describe, it } from "@effect/vitest";
import { Auth, AuthError, type AuthSession } from "@launchkey/auth";
import { PersistenceError } from "@launchkey/db";
import { DateTime, Effect, Layer, Option } from "effect";
import { RpcClient, RpcTest } from "effect/rpc";

import { AccountRpcs, Profile } from "../account";
import { UserId } from "../current-user";
import { AccountHandlers } from "./account-handlers";
import { AuthMiddlewareLive } from "./auth-middleware";
import { UserRepository } from "./user-repository";

const VALID_COOKIE = "session=valid";

const session: AuthSession = {
  user: { id: "user-1", name: "Ada Lovelace", email: "ada@example.com", image: null },
  expiresAt: new Date("2030-01-01T00:00:00Z"),
};

const profile = Profile.make({
  id: UserId.make("user-1"),
  name: "Ada Lovelace",
  email: "ada@example.com",
  createdAt: DateTime.makeUnsafe("2026-01-01T00:00:00Z"),
});

const fakeAuth = (readSession: Auth["Service"]["readSession"]) =>
  Layer.succeed(
    Auth,
    Auth.of({
      origin: "http://localhost:3000",
      handler: () => Effect.die("not used"),
      getSession: () => Effect.die("not used"),
      readSession,
    }),
  );

const cookieAuth = fakeAuth((headers) =>
  Effect.succeed(headers.get("cookie") === VALID_COOKIE ? Option.some(session) : Option.none()),
);

const fakeUsers = (findProfile: UserRepository["Service"]["findProfile"]) =>
  Layer.succeed(UserRepository, UserRepository.of({ findProfile }));

const profileFound = fakeUsers((id) =>
  Effect.succeed(id === profile.id ? Option.some(profile) : Option.none()),
);

const getProfile = (options: {
  readonly auth: Layer.Layer<Auth>;
  readonly users: Layer.Layer<UserRepository>;
  readonly cookie?: string;
}) =>
  Effect.gen(function* () {
    const client = yield* RpcTest.makeClient(AccountRpcs);
    return yield* client
      .GetProfile()
      .pipe(RpcClient.withHeaders(options.cookie === undefined ? {} : { cookie: options.cookie }));
  }).pipe(
    Effect.provide(
      Layer.mergeAll(AccountHandlers, AuthMiddlewareLive).pipe(
        Layer.provide([options.auth, options.users]),
      ),
    ),
  );

describe("AccountRpcs.GetProfile", () => {
  it.effect("returns the signed-in user's profile", () =>
    Effect.gen(function* () {
      const result = yield* getProfile({
        auth: cookieAuth,
        users: profileFound,
        cookie: VALID_COOKIE,
      });
      assert.deepStrictEqual(result, profile);
    }),
  );

  it.effect("fails with Unauthorized without a session", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(getProfile({ auth: cookieAuth, users: profileFound }));
      assert.strictEqual(error._tag, "Unauthorized");
    }),
  );

  it.effect("fails with ProfileNotFound when the user row is gone", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        getProfile({
          auth: cookieAuth,
          users: fakeUsers(() => Effect.succeedNone),
          cookie: VALID_COOKIE,
        }),
      );
      assert.strictEqual(error._tag, "ProfileNotFound");
    }),
  );

  it.effect("hides persistence failures behind InternalServerError", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        getProfile({
          auth: cookieAuth,
          users: fakeUsers(() =>
            Effect.fail(new PersistenceError({ operation: "findProfile", cause: "boom" })),
          ),
          cookie: VALID_COOKIE,
        }),
      );
      assert.deepStrictEqual(Object.keys(error), ["_tag"]);
      assert.strictEqual(error._tag, "InternalServerError");
    }),
  );

  it.effect("hides session lookup failures behind InternalServerError", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        getProfile({
          auth: fakeAuth(() =>
            Effect.fail(new AuthError({ operation: "getSession", cause: "boom" })),
          ),
          users: profileFound,
          cookie: VALID_COOKIE,
        }),
      );
      assert.strictEqual(error._tag, "InternalServerError");
    }),
  );
});
