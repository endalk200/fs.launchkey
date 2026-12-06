import { Alert, AlertDescription } from "@launchkey/ui/components/alert";
import { AsyncResult } from "effect/reactivity";
import { CircleAlertIcon } from "lucide-react";

import type { AuthClientError } from "./auth-client";

/** Renders the failure of the last auth attempt, or nothing. */
export function AuthErrorAlert({
  result,
}: {
  readonly result: AsyncResult.AsyncResult<void, AuthClientError>;
}) {
  // Hide the previous failure while a retry is in flight.
  if (result.waiting) return null;
  const message = AsyncResult.builder(result)
    .onErrorTag("AuthClientError", (error) => error.message)
    .onDefect(() => "Something went wrong. Please try again.")
    .orNull();

  if (message === null) return null;
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
