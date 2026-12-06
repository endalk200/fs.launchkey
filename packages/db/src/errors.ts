import { Effect, Schema } from "effect";

/** A query failed. `operation` names the repository method for diagnostics. */
export class PersistenceError extends Schema.TaggedError<
  PersistenceError,
  { readonly brand: unique symbol }
>()("PersistenceError", {
  operation: Schema.String,
  cause: Schema.Defect(),
}) {}

export const persistenceError = (operation: string) =>
  Effect.mapError((cause: unknown) => new PersistenceError({ operation, cause }));
