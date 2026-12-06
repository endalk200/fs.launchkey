import { Schema, SchemaTransformation } from "effect";

// Credential rules shared by the Better Auth server config and the browser
// forms, so both sides apply the same limits.

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const NAME_MAX_LENGTH = 100;

export const Email = Schema.Trim.pipe(
  Schema.decodeTo(Schema.String, SchemaTransformation.toLowerCase()),
).check(
  Schema.isNonEmpty({ message: "Enter your email address" }),
  Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: "Enter a valid email address" }),
);

export const Password = Schema.String.check(
  Schema.isMinLength(PASSWORD_MIN_LENGTH, {
    message: `Use at least ${PASSWORD_MIN_LENGTH} characters`,
  }),
  Schema.isMaxLength(PASSWORD_MAX_LENGTH, {
    message: `Use at most ${PASSWORD_MAX_LENGTH} characters`,
  }),
);

export const DisplayName = Schema.Trim.check(
  Schema.isNonEmpty({ message: "Enter your name" }),
  Schema.isMaxLength(NAME_MAX_LENGTH, { message: `Use at most ${NAME_MAX_LENGTH} characters` }),
);

export const SignInInput = Schema.Struct({
  email: Email,
  password: Schema.String.check(Schema.isNonEmpty({ message: "Enter your password" })),
});
export type SignInInput = typeof SignInInput.Type;

export const SignUpInput = Schema.Struct({
  name: DisplayName,
  email: Email,
  password: Password,
});
export type SignUpInput = typeof SignUpInput.Type;
