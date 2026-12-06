import { Badge } from "@launchkey/ui/components/badge";
import { buttonVariants } from "@launchkey/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@launchkey/ui/components/card";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRightIcon, FlaskConicalIcon, LockKeyholeIcon, WaypointsIcon } from "lucide-react";

import { Logo } from "@/components/logo";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

const features = [
  {
    icon: WaypointsIcon,
    title: "Typed end to end",
    description: "Effect Schema contracts shared by the RPC server, the client, and the forms.",
  },
  {
    icon: LockKeyholeIcon,
    title: "Auth included",
    description: "Email and password sign-in with Better Auth, sessions stored in PostgreSQL.",
  },
  {
    icon: FlaskConicalIcon,
    title: "Tested in CI",
    description: "Unit, integration, and browser tests run on every pull request.",
  },
] as const;

function LandingPage() {
  const { session } = Route.useRouteContext();

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
          <Logo />
          <nav className="flex items-center gap-2">
            {session === null ? (
              <>
                <Link to="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                  Sign in
                </Link>
                <Link to="/sign-up" className={buttonVariants({ size: "sm" })}>
                  Get started
                </Link>
              </>
            ) : (
              <Link to="/home" className={buttonVariants({ size: "sm" })}>
                Open app
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-24 text-center">
          <Badge variant="secondary">Full-stack starter</Badge>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Ship your product, not your setup.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            LaunchKey is a monorepo with the stack, the tooling, and the auth already wired up.
            Start a new app from a repository that already builds, tests, and signs users in.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to={session === null ? "/sign-up" : "/home"}
              className={buttonVariants({ size: "lg" })}
            >
              {session === null ? "Create an account" : "Open app"}
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-5xl gap-4 px-6 pb-24 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader>
                <Icon className="mb-2 text-muted-foreground" aria-hidden />
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto w-full max-w-5xl px-6 py-6 text-sm text-muted-foreground">
          Built with LaunchKey.
        </div>
      </footer>
    </div>
  );
}
