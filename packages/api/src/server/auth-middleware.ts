import { Auth } from "@launchkey/auth";
import { Effect, Layer, Option } from "effect";

import { AuthMiddleware, CurrentUser, UserId } from "../current-user";
import { InternalServerError, Unauthorized } from "../errors";

export const AuthMiddlewareLive = Layer.effect(
  AuthMiddleware,
  Effect.gen(function* () {
    const auth = yield* Auth;

    return AuthMiddleware.of((effect, { headers }) =>
      Effect.gen(function* () {
        const session = yield* auth
          .readSession(new Headers(headers))
          .pipe(
            Effect.catchTag("AuthError", (error) =>
              Effect.logError("Failed to resolve session", error).pipe(
                Effect.andThen(Effect.fail(new InternalServerError())),
              ),
            ),
          );
        if (Option.isNone(session)) {
          return yield* new Unauthorized();
        }
        const { user } = session.value;
        return yield* Effect.provideService(effect, CurrentUser, {
          id: UserId.make(user.id),
          email: user.email,
        });
      }),
    );
  }),
);
