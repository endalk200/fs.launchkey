import { createFileRoute } from "@tanstack/react-router";

import { ProfileCard } from "@/features/account/profile-card";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "Home · LaunchKey" }] }),
  component: HomePage,
});

function HomePage() {
  const { session } = Route.useRouteContext();

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {session.user.name}</h1>
        <p className="text-muted-foreground">
          You&apos;re signed in. Build your product from here.
        </p>
      </div>
      <ProfileCard />
    </>
  );
}
