import { assert, layer } from "@effect/vitest";
import { layerTest, signUp } from "@launchkey/auth/testing";
import { Effect, Layer, Option } from "effect";
import { RpcClient, RpcTest } from "effect/rpc";

import { AccountRpcs } from "../account";
import { UserId } from "../current-user";
import { AccountHandlers } from "./account-handlers";
import { AuthMiddlewareLive } from "./auth-middleware";
import { UserRepository } from "./user-repository";

const TestLayer = Layer.mergeAll(AccountHandlers, AuthMiddlewareLive).pipe(
  Layer.provideMerge(UserRepository.layer),
  Layer.provideMerge(layerTest),
);

layer(TestLayer, { timeout: 120_000 })("AccountRpcs with Better Auth and PostgreSQL", (it) => {
  it.effect("returns the profile of the user behind the session cookie", () =>
    Effect.gen(function* () {
      const cookie = yield* signUp({
        name: "Grace Hopper",
        email: "grace@example.com",
        password: "correct-horse-battery",
      });
      const client = yield* RpcTest.makeClient(AccountRpcs);

      const profile = yield* client.GetProfile().pipe(RpcClient.withHeaders({ cookie }));

      assert.strictEqual(profile.name, "Grace Hopper");
      assert.strictEqual(profile.email, "grace@example.com");
    }),
  );

  it.effect("rejects a request without a session cookie", () =>
    Effect.gen(function* () {
      const client = yield* RpcTest.makeClient(AccountRpcs);
      const error = yield* Effect.flip(client.GetProfile());
      assert.strictEqual(error._tag, "Unauthorized");
    }),
  );

  it.effect("finds no profile for an unknown user id", () =>
    Effect.gen(function* () {
      const users = yield* UserRepository;
      const profile = yield* users.findProfile(UserId.make("missing"));
      assert.isTrue(Option.isNone(profile));
    }),
  );
});
