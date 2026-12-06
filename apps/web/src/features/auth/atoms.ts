import { SignInInput, SignUpInput } from "@launchkey/auth/policy";
import { Effect, Schema } from "effect";
import { Atom } from "effect/reactivity";

import { AuthClient } from "./auth-client";

export const authRuntime = Atom.runtime(AuthClient.layer);

// Forms pass their raw values; decoding applies the schema's normalization
// (trimming, lowercasing). The form already validated them, so a decode
// failure here is a bug and surfaces as a defect.

export const signInAtom = authRuntime.fn(
  Effect.fn("Auth.signIn")(function* (values: typeof SignInInput.Encoded) {
    const input = yield* Schema.decodeEffect(SignInInput)(values).pipe(Effect.orDie);
    const client = yield* AuthClient;
    yield* client.signIn(input);
  }),
);

export const signUpAtom = authRuntime.fn(
  Effect.fn("Auth.signUp")(function* (values: typeof SignUpInput.Encoded) {
    const input = yield* Schema.decodeEffect(SignUpInput)(values).pipe(Effect.orDie);
    const client = yield* AuthClient;
    yield* client.signUp(input);
  }),
);

export const signOutAtom = authRuntime.fn(
  Effect.fn("Auth.signOut")(function* () {
    const client = yield* AuthClient;
    yield* client.signOut;
  }),
);
