import { Atom } from "effect/reactivity";

import { ApiClient } from "@/lib/api-client";

// The RPC goes through the browser's cookies, so SSR renders the loading
// state and the client fetches after hydration.
export const profileAtom = ApiClient.query("GetProfile", undefined).pipe(
  Atom.withServerValueInitial,
);
