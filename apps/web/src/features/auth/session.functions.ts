import { Auth, type AuthSession } from "@launchkey/auth";
import { createServerFn } from "@tanstack/react-start";
import {
  appendResponseHeader,
  getRequestHeaders,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { Effect, Option, Schema } from "effect";

import { serverRuntime } from "@/server/runtime.server";

/** The session lookup failed. Carries no detail; the server logs the cause. */
class SessionUnavailable extends Schema.TaggedError<
  SessionUnavailable,
  { readonly brand: unique symbol }
>()("SessionUnavailable", {}) {
  override get message() {
    return "We couldn't check your session. Please try again.";
  }
}

/** Reads the session from the request cookies. `null` when signed out. */
export const getSession = createServerFn({ method: "GET" }).handler(
  (): Promise<AuthSession | null> =>
    serverRuntime.runPromise(
      Effect.gen(function* () {
        const auth = yield* Auth;
        const { session, setCookie } = yield* auth.getSession(getRequestHeaders());
        yield* Effect.sync(() => {
          // The response depends on the visitor's cookies; shared caches must not keep it.
          setResponseHeader("cache-control", "private, no-store");
          // Better Auth renews active sessions; pass the renewed cookie on.
          for (const cookie of setCookie) appendResponseHeader("set-cookie", cookie);
        });
        return Option.getOrNull(session);
      }).pipe(
        Effect.catchTag("AuthError", (error) =>
          Effect.logError("Session lookup failed", error).pipe(
            Effect.andThen(Effect.fail(new SessionUnavailable())),
          ),
        ),
        Effect.withSpan("getSession"),
      ),
    ),
);
