import { Schema } from "effect";

// Errors that cross the RPC boundary. They carry no internal detail; the
// server logs the underlying cause before failing with one of these.

export class Unauthorized extends Schema.TaggedError<
  Unauthorized,
  { readonly brand: unique symbol }
>()("Unauthorized", {}) {
  override get message() {
    return "You need to sign in to continue.";
  }
}

export class InternalServerError extends Schema.TaggedError<
  InternalServerError,
  { readonly brand: unique symbol }
>()("InternalServerError", {}) {
  override get message() {
    return "Something went wrong on our side. Please try again.";
  }
}
