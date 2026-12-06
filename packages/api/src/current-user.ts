import { Context, Schema } from "effect";
import { RpcMiddleware } from "effect/rpc";

import { InternalServerError, Unauthorized } from "./errors";

export const UserId = Schema.String.pipe(Schema.brand("UserId"));
export type UserId = typeof UserId.Type;

/** The signed-in user, provided to handlers by `AuthMiddleware`. */
export class CurrentUser extends Context.Service<
  CurrentUser,
  { readonly id: UserId; readonly email: string }
>()("@launchkey/api/CurrentUser") {}

/** Resolves the Better Auth session cookie into `CurrentUser`. */
export class AuthMiddleware extends RpcMiddleware.Service<
  AuthMiddleware,
  { provides: CurrentUser }
>()("@launchkey/api/AuthMiddleware", {
  error: Schema.Union([Unauthorized, InternalServerError]),
}) {}
