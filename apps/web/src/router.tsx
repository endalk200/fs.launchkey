import type { AuthSession } from "@launchkey/auth";
import { createRouter } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen";

export interface RouterContext {
  /** Last session the root route loaded; reused by link preloads. One per router. */
  readonly sessionCache: { current: AuthSession | null | undefined };
}

export function getRouter() {
  return createRouter({
    routeTree,
    context: { sessionCache: { current: undefined } } satisfies RouterContext,
    scrollRestoration: true,
    defaultPreload: "intent",
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
