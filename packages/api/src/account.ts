import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";

import { AuthMiddleware, UserId } from "./current-user";
import { InternalServerError } from "./errors";

export class Profile extends Schema.Class<Profile, { readonly brand: unique symbol }>(
  "@launchkey/api/Profile",
)({
  id: UserId,
  name: Schema.String,
  email: Schema.String,
  createdAt: Schema.DateTimeUtc,
}) {}

export class ProfileNotFound extends Schema.TaggedError<
  ProfileNotFound,
  { readonly brand: unique symbol }
>()("ProfileNotFound", {}) {
  override get message() {
    return "We couldn't find your profile.";
  }
}

export class AccountRpcs extends RpcGroup.make(
  Rpc.make("GetProfile", {
    success: Profile,
    error: Schema.Union([ProfileNotFound, InternalServerError]),
  }),
).middleware(AuthMiddleware) {}
