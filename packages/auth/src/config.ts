import { Config, Context, Effect, Layer, Schema } from "effect";

const Secret = Config.schema(
  Schema.Redacted(
    Schema.String.check(
      Schema.isMinLength(32, { message: "BETTER_AUTH_SECRET must be at least 32 characters" }),
    ),
  ),
  "BETTER_AUTH_SECRET",
);

const BaseUrl = Config.schema(Schema.URLFromString, "BETTER_AUTH_URL");

export class AuthConfig extends Context.Service<
  AuthConfig,
  {
    readonly secret: Config.Success<typeof Secret>;
    /** Public origin of the app; also the only trusted origin. */
    readonly baseUrl: URL;
    /** Throttle sign-in, sign-up, and other auth endpoints per client IP. */
    readonly rateLimit: boolean;
    /** Take the client IP from `X-Forwarded-For`. Enable only behind a proxy that sets it. */
    readonly trustProxy: boolean;
  }
>()("@launchkey/auth/AuthConfig") {
  static readonly layer = Layer.effect(
    this,
    Effect.all({
      secret: Secret,
      baseUrl: BaseUrl,
      rateLimit: Config.Boolean("AUTH_RATE_LIMIT").pipe(Config.withDefault(true)),
      trustProxy: Config.Boolean("TRUST_PROXY").pipe(Config.withDefault(false)),
    }),
  );
}
