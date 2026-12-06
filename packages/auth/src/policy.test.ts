import { describe, expect, it } from "@effect/vitest";
import { Exit, Schema } from "effect";

import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, SignInInput, SignUpInput } from "./policy";

const decodeSignUp = Schema.decodeUnknownExit(SignUpInput);
const decodeSignIn = Schema.decodeUnknownExit(SignInInput);

const valid = { name: "Ada Lovelace", email: "ada@example.com", password: "correct-horse" };

describe("SignUpInput", () => {
  it("normalizes the email and trims the name", () => {
    const exit = decodeSignUp({ ...valid, name: "  Ada  ", email: "  Ada@Example.COM " });
    expect(exit).toStrictEqual(Exit.succeed({ ...valid, name: "Ada", email: "ada@example.com" }));
  });

  it.each([
    ["a blank name", { name: "   " }],
    ["a malformed email", { email: "ada@" }],
    ["a short password", { password: "x".repeat(PASSWORD_MIN_LENGTH - 1) }],
    ["a long password", { password: "x".repeat(PASSWORD_MAX_LENGTH + 1) }],
  ])("rejects %s", (_, override) => {
    expect(Exit.isFailure(decodeSignUp({ ...valid, ...override }))).toBe(true);
  });

  it("accepts passwords at both length limits", () => {
    for (const length of [PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH]) {
      expect(Exit.isSuccess(decodeSignUp({ ...valid, password: "x".repeat(length) }))).toBe(true);
    }
  });
});

describe("SignInInput", () => {
  it("does not apply the sign-up password policy", () => {
    // Existing accounts may predate a stricter policy; the server decides.
    expect(Exit.isSuccess(decodeSignIn({ email: "ada@example.com", password: "short" }))).toBe(
      true,
    );
  });

  it("requires a password", () => {
    expect(Exit.isFailure(decodeSignIn({ email: "ada@example.com", password: "" }))).toBe(true);
  });
});
