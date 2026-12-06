import { Auth } from "@launchkey/auth";
import { createFileRoute } from "@tanstack/react-router";
import { getRequestIP } from "@tanstack/react-start/server";

import { serverRuntime } from "@/server/runtime.server";

const handle = ({ request }: { request: Request }) =>
  serverRuntime.runPromise(Auth.use((auth) => auth.handler(request, getRequestIP())));

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: handle,
      POST: handle,
    },
  },
});
