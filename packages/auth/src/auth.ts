import { DatabaseUrl, schema } from "@launchkey/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { drizzle } from "drizzle-orm/node-postgres";
import { Context, Effect, Layer, Option, Redacted, Schema } from "effect";
import { Pool } from "pg";

import { AuthConfig } from "./config";
import { DisplayName, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./policy";

export interface SessionUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly image: string | null;
}

export interface AuthSession {
  readonly user: SessionUser;
  readonly expiresAt: Date;
}

export class AuthError extends Schema.TaggedError<AuthError, { readonly brand: unique symbol }>()(
  "AuthError",
  {
    operation: Schema.String,
    cause: Schema.Defect(),
  },
) {}

/**
 * Better Auth reads the client IP for rate limiting from this header only.
 * `Auth.handler` overwrites it, so a client cannot choose its own bucket.
 */
const CLIENT_IP_HEADER = "x-launchkey-client-ip";

const decodeDisplayName = Schema.decodeUnknownOption(DisplayName);

// Better Auth's endpoints accept any name string, so the shared rule is also
// enforced here for accounts created or renamed through the API directly.
const normalizeName = (name: unknown): string =>
  Option.getOrElse(decodeDisplayName(name), () => {
    throw new APIError("BAD_REQUEST", { message: "Enter a valid name." });
  });

// Better Auth's adapter awaits Promise-based queries, so it gets its own small
// `pg` pool instead of the Effect SQL client used by repositories.
const makeBetterAuth = Effect.gen(function* () {
  const config = yield* AuthConfig;
  const databaseUrl = yield* DatabaseUrl;
  const context = yield* Effect.context();

  const pool = yield* Effect.acquireRelease(
    Effect.sync(() => {
      const client = new Pool({
        connectionString: Redacted.value(databaseUrl),
        max: 5,
        connectionTimeoutMillis: 5_000,
        idleTimeoutMillis: 30_000,
      });
      // An idle connection that drops (e.g. a database restart) emits `error`
      // on the pool; without a listener it would crash the process.
      client.on("error", (error) => {
        Effect.runForkWith(context)(
          Effect.logWarning("Idle Better Auth database connection failed", error),
        );
      });
      return client;
    }),
    (client) => Effect.promise(() => client.end()),
  );

  return betterAuth({
    appName: "LaunchKey",
    baseURL: config.baseUrl.origin,
    secret: Redacted.value(config.secret),
    trustedOrigins: [config.baseUrl.origin],
    database: drizzleAdapter(drizzle({ client: pool }), {
      provider: "pg",
      schema,
      transaction: true,
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({ data: { ...user, name: normalizeName(user.name) } }),
        },
        update: {
          before: async (user) =>
            user.name === undefined
              ? undefined
              : { data: { ...user, name: normalizeName(user.name) } },
        },
      },
    },
    rateLimit: { enabled: config.rateLimit },
    advanced: { ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] } },
    telemetry: { enabled: false },
  });
});

const toAuthSession = (result: {
  readonly user: { id: string; name: string; email: string; image?: string | null | undefined };
  readonly session: { expiresAt: Date };
}): AuthSession => ({
  user: {
    id: result.user.id,
    name: result.user.name,
    email: result.user.email,
    image: result.user.image ?? null,
  },
  expiresAt: result.session.expiresAt,
});

/** Better Auth behind an Effect interface. */
export class Auth extends Context.Service<
  Auth,
  {
    /** The app's public origin. Requests from any other origin are untrusted. */
    readonly origin: string;
    /**
     * Serves Better Auth's HTTP API (`/api/auth/*`). `peerAddress` is the
     * socket's remote address, used as the rate-limit key unless the app
     * trusts a proxy.
     */
    readonly handler: (
      request: Request,
      peerAddress: string | undefined,
    ) => Effect.Effect<Response>;
    /**
     * Resolves the session behind the request's cookies and extends it when it
     * is due. Send `setCookie` back to the browser, or the extension is lost.
     */
    readonly getSession: (headers: Headers) => Effect.Effect<
      {
        readonly session: Option.Option<AuthSession>;
        readonly setCookie: ReadonlyArray<string>;
      },
      AuthError
    >;
    /** Resolves the session without extending it, for callers that can't set cookies. */
    readonly readSession: (
      headers: Headers,
    ) => Effect.Effect<Option.Option<AuthSession>, AuthError>;
  }
>()("@launchkey/auth/Auth") {
  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const config = yield* AuthConfig;
      const auth = yield* makeBetterAuth;

      const clientIp = (request: Request, peerAddress: string | undefined) => {
        if (!config.trustProxy) return peerAddress;
        const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
        return forwarded === undefined || forwarded === "" ? peerAddress : forwarded;
      };

      const handler = (request: Request, peerAddress: string | undefined) =>
        Effect.promise(() => {
          const headers = new Headers(request.headers);
          headers.delete(CLIENT_IP_HEADER);
          const ip = clientIp(request, peerAddress);
          if (ip !== undefined) headers.set(CLIENT_IP_HEADER, ip);
          return auth.handler(new Request(request, { headers }));
        });

      const getSession = Effect.fn("Auth.getSession")(function* (headers: Headers) {
        const result = yield* Effect.tryPromise({
          try: () => auth.api.getSession({ headers, returnHeaders: true }),
          catch: (cause) => new AuthError({ operation: "getSession", cause }),
        });
        return {
          session: Option.map(Option.fromNullishOr(result.response), toAuthSession),
          setCookie: result.headers.getSetCookie(),
        };
      });

      const readSession = Effect.fn("Auth.readSession")(function* (headers: Headers) {
        const result = yield* Effect.tryPromise({
          try: () => auth.api.getSession({ headers, query: { disableRefresh: true } }),
          catch: (cause) => new AuthError({ operation: "readSession", cause }),
        });
        return Option.map(Option.fromNullishOr(result), toAuthSession);
      });

      return Auth.of({ origin: config.baseUrl.origin, handler, getSession, readSession });
    }),
  ).pipe(Layer.provide(AuthConfig.layer));
}
