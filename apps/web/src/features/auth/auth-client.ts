import type { SignInInput, SignUpInput } from "@launchkey/auth/policy";
import { createAuthClient } from "better-auth/client";
import { Context, Effect, Layer, Schema } from "effect";

export class AuthClientError extends Schema.TaggedError<
  AuthClientError,
  { readonly brand: unique symbol }
>()("AuthClientError", {
  code: Schema.String,
  message: Schema.String,
}) {}

interface BetterAuthError {
  readonly status: number;
  readonly code?: string | undefined;
  readonly message?: string | undefined;
}

/** Turns a Better Auth error response into a message fit for the UI. */
export const toAuthClientError = (error: BetterAuthError): AuthClientError => {
  const code = error.code ?? `HTTP_${error.status}`;
  if (error.status === 429) {
    return new AuthClientError({
      code,
      message: "Too many attempts. Wait a moment and try again.",
    });
  }
  if (code === "INVALID_EMAIL_OR_PASSWORD") {
    return new AuthClientError({ code, message: "Incorrect email or password." });
  }
  if (code.startsWith("USER_ALREADY_EXISTS")) {
    return new AuthClientError({ code, message: "An account with this email already exists." });
  }
  if (error.status >= 500 || !error.message) {
    return new AuthClientError({ code, message: "Something went wrong. Please try again." });
  }
  return new AuthClientError({ code, message: error.message });
};

const networkError = () =>
  new AuthClientError({
    code: "NETWORK_ERROR",
    message: "We couldn't reach the server. Check your connection and try again.",
  });

const run = (
  operation: string,
  request: (signal: AbortSignal) => Promise<{ readonly error: BetterAuthError | null }>,
) =>
  Effect.tryPromise({ try: request, catch: networkError }).pipe(
    Effect.flatMap(({ error }) =>
      error === null ? Effect.void : Effect.fail(toAuthClientError(error)),
    ),
    Effect.withSpan(`AuthClient.${operation}`),
  );

/** The browser side of Better Auth, as Effects with typed failures. */
export class AuthClient extends Context.Service<
  AuthClient,
  {
    readonly signIn: (input: SignInInput) => Effect.Effect<void, AuthClientError>;
    readonly signUp: (input: SignUpInput) => Effect.Effect<void, AuthClientError>;
    readonly signOut: Effect.Effect<void, AuthClientError>;
  }
>()("@launchkey/web/AuthClient") {
  static readonly layer = Layer.sync(this, () => {
    const client = createAuthClient();

    return AuthClient.of({
      signIn: (input) =>
        run("signIn", (signal) => client.signIn.email({ ...input, fetchOptions: { signal } })),
      signUp: (input) =>
        run("signUp", (signal) => client.signUp.email({ ...input, fetchOptions: { signal } })),
      signOut: run("signOut", (signal) => client.signOut({ fetchOptions: { signal } })),
    });
  });
}
