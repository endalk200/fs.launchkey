import { assert, layer } from "@effect/vitest";
import { Effect, Option, Schema } from "effect";

import { Auth } from "./auth";
import { layerTest, layerTestWith, request, signUp } from "./testing";

const credentials = (email: string) => ({
  name: "Ada Lovelace",
  email,
  password: "correct-horse-battery",
});

layer(layerTest, { timeout: 120_000 })("Auth", (it) => {
  it.effect("signs up a user and resolves their session from the cookie", () =>
    Effect.gen(function* () {
      const auth = yield* Auth;
      const cookie = yield* signUp(credentials("signup@example.com"));

      const { session, setCookie } = yield* auth.getSession(new Headers({ cookie }));

      // A fresh session is not due for renewal, so no cookie needs rewriting.
      assert.deepStrictEqual(setCookie, []);
      assert.isTrue(Option.isSome(session));
      const { user } = Option.getOrThrow(session);
      assert.strictEqual(user.email, "signup@example.com");
      assert.strictEqual(user.name, "Ada Lovelace");
    }),
  );

  it.effect("returns no session for a missing or forged cookie", () =>
    Effect.gen(function* () {
      const auth = yield* Auth;
      assert.isTrue(Option.isNone(yield* auth.readSession(new Headers())));
      assert.isTrue(
        Option.isNone(
          yield* auth.readSession(new Headers({ cookie: "better-auth.session_token=forged" })),
        ),
      );
    }),
  );

  it.effect("rejects a wrong password", () =>
    Effect.gen(function* () {
      yield* signUp(credentials("wrong-password@example.com"));

      const response = yield* request("/sign-in/email", {
        body: { email: "wrong-password@example.com", password: "not-the-password" },
      });

      assert.strictEqual(response.status, 401);
      const body = yield* Effect.promise(() => response.json()).pipe(
        Effect.flatMap(Schema.decodeUnknownEffect(Schema.Struct({ code: Schema.String }))),
      );
      assert.strictEqual(body.code, "INVALID_EMAIL_OR_PASSWORD");
    }),
  );

  it.effect("rejects a second account with the same email", () =>
    Effect.gen(function* () {
      yield* signUp(credentials("duplicate@example.com"));

      const response = yield* request("/sign-up/email", {
        body: credentials("duplicate@example.com"),
      });

      assert.strictEqual(response.status, 422);
    }),
  );

  it.effect("revokes the session on sign-out", () =>
    Effect.gen(function* () {
      const auth = yield* Auth;
      const cookie = yield* signUp(credentials("signout@example.com"));

      const response = yield* request("/sign-out", { body: {}, cookie });
      assert.strictEqual(response.status, 200);

      assert.isTrue(Option.isNone(yield* auth.readSession(new Headers({ cookie }))));
    }),
  );

  it.effect("normalizes the name on the server", () =>
    Effect.gen(function* () {
      const auth = yield* Auth;
      const cookie = yield* signUp({ ...credentials("trimmed@example.com"), name: "  Ada  " });
      const session = Option.getOrThrow(yield* auth.readSession(new Headers({ cookie })));
      assert.strictEqual(session.user.name, "Ada");
    }),
  );

  it.effect("rejects a blank name that bypassed the form", () =>
    Effect.gen(function* () {
      const response = yield* request("/sign-up/email", {
        body: { ...credentials("blank-name@example.com"), name: "   " },
      });
      assert.strictEqual(response.status, 400);
    }),
  );
});

const signInStatus = (peerAddress: string) =>
  request("/sign-in/email", {
    body: { email: "nobody@example.com", password: "wrong-password" },
    peerAddress,
  }).pipe(Effect.map((response) => response.status));

layer(layerTestWith({ rateLimit: true }), { timeout: 120_000 })("Auth rate limiting", (it) => {
  it.effect("throttles sign-in attempts per client, not globally", () =>
    Effect.gen(function* () {
      const statuses = [];
      for (let i = 0; i < 4; i++) statuses.push(yield* signInStatus("203.0.113.1"));

      assert.strictEqual(statuses.at(-1), 429);
      assert.strictEqual(yield* signInStatus("203.0.113.2"), 401);
    }),
  );
});
