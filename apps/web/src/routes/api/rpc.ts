import { Auth } from "@launchkey/auth";
import { createFileRoute } from "@tanstack/react-router";
import { Effect } from "effect";

import { rpcHandler, serverRuntime } from "@/server/runtime.server";

export const Route = createFileRoute("/api/rpc")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // The session cookie is `SameSite=Lax`; this also turns away
        // cross-origin requests from sibling subdomains.
        const origin = await serverRuntime.runPromise(
          Auth.use((auth) => Effect.succeed(auth.origin)),
        );
        if (request.headers.get("origin") !== origin) {
          return new Response("Forbidden", { status: 403 });
        }
        return rpcHandler.handler(request);
      },
    },
  },
});
