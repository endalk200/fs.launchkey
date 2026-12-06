import { RegistryProvider } from "@effect/atom-react";
import { Button, buttonVariants } from "@launchkey/ui/components/button";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import { getSession } from "@/features/auth/session.functions";
import type { RouterContext } from "@/router";

import appCss from "@launchkey/ui/globals.css?url";

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async ({ cause, context }) => {
    // Hovering a link preloads it; don't hit the database for that. Real
    // navigations and `router.invalidate()` still fetch a fresh session.
    const cached = context.sessionCache.current;
    if (cause === "preload" && cached !== undefined) return { session: cached };
    const session = await getSession();
    context.sessionCache.current = session;
    return { session };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "LaunchKey" },
      {
        name: "description",
        content: "A full-stack starter with authentication, typed RPC, and CI already wired up.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

function RootDocument({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-svh antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { session } = Route.useRouteContext();
  // A new registry per user, so atoms never show a previous account's data.
  return (
    <RegistryProvider key={session?.user.id ?? "anonymous"}>
      <Outlet />
    </RegistryProvider>
  );
}

function StatusPage({
  title,
  description,
  children,
}: {
  readonly title: string;
  readonly description: string;
  readonly children: ReactNode;
}) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <div className="flex gap-2">{children}</div>
    </main>
  );
}

function NotFound() {
  return (
    <StatusPage title="Page not found" description="The page you're looking for doesn't exist.">
      <Link to="/" className={buttonVariants()}>
        Go home
      </Link>
    </StatusPage>
  );
}

function RootError() {
  const router = useRouter();
  return (
    <StatusPage title="Something went wrong" description="An unexpected error occurred.">
      {/* Reruns the route loaders; resetting the boundary alone would rethrow. */}
      <Button onClick={() => void router.invalidate()}>Try again</Button>
      <Link to="/" className={buttonVariants({ variant: "outline" })}>
        Go home
      </Link>
    </StatusPage>
  );
}
