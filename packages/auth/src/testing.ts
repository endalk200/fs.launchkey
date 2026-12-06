import { layerTest as layerTestDatabase } from "@launchkey/db/testing";
import { ConfigProvider, Effect, Layer } from "effect";

import { Auth } from "./auth";

export const TEST_BASE_URL = "http://localhost:3000";

/**
 * `Auth` on a migrated throwaway database. Also exposes that `Database`.
 * Rate limiting is off unless a test asks for it.
 */
export const layerTestWith = (options: { readonly rateLimit: boolean }) =>
  Auth.layer.pipe(
    Layer.provide(
      ConfigProvider.layerAdd(
        ConfigProvider.fromUnknown({
          BETTER_AUTH_SECRET: "test-secret-that-is-at-least-32-characters-long",
          BETTER_AUTH_URL: TEST_BASE_URL,
          AUTH_RATE_LIMIT: String(options.rateLimit),
        }),
      ),
    ),
    Layer.provideMerge(layerTestDatabase),
  );

export const layerTest = layerTestWith({ rateLimit: false });

/** Calls a Better Auth endpoint the way the browser would. */
export const request = (
  path: string,
  init: { body?: unknown; cookie?: string; peerAddress?: string } = {},
) =>
  Auth.use((auth) =>
    auth.handler(
      new Request(`${TEST_BASE_URL}/api/auth${path}`, {
        method: init.body === undefined ? "GET" : "POST",
        headers: {
          origin: TEST_BASE_URL,
          "content-type": "application/json",
          ...(init.cookie === undefined ? {} : { cookie: init.cookie }),
        },
        ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
      }),
      init.peerAddress ?? "127.0.0.1",
    ),
  );

/** Collapses `Set-Cookie` headers into a `Cookie` request header. */
export const cookieHeader = (response: Response): string =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");

/** Signs up a new user and returns the session cookie. */
export const signUp = Effect.fn("testing.signUp")(function* (user: {
  readonly name: string;
  readonly email: string;
  readonly password: string;
}) {
  const response = yield* request("/sign-up/email", { body: user });
  if (!response.ok) {
    return yield* Effect.die(new Error(`Sign-up failed with status ${response.status}`));
  }
  return cookieHeader(response);
});
