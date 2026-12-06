import { Effect, Option } from "effect";

import { AccountRpcs, ProfileNotFound } from "../account";
import { CurrentUser } from "../current-user";
import { InternalServerError } from "../errors";
import { UserRepository } from "./user-repository";

export const AccountHandlers = AccountRpcs.toLayer(
  Effect.gen(function* () {
    const users = yield* UserRepository;

    return AccountRpcs.of({
      GetProfile: Effect.fn("AccountRpcs.GetProfile")(
        function* () {
          const currentUser = yield* CurrentUser;
          const profile = yield* users.findProfile(currentUser.id);
          if (Option.isNone(profile)) {
            return yield* new ProfileNotFound();
          }
          return profile.value;
        },
        Effect.catchTag("PersistenceError", (error) =>
          Effect.logError("GetProfile failed", error).pipe(
            Effect.andThen(Effect.fail(new InternalServerError())),
          ),
        ),
      ),
    });
  }),
);
