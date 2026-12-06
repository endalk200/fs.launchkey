import { Avatar, AvatarFallback } from "@launchkey/ui/components/avatar";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { Logo } from "@/components/logo";
import { initials } from "@/features/account/initials";
import { SignOutButton } from "@/features/auth/sign-out-button";

/**
 * Layout for signed-in pages. This guard is navigation UX only; the RPC
 * server checks the session on every call.
 */
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context, location }) => {
    if (context.session === null) {
      throw redirect({ to: "/sign-in", search: { redirect: location.href } });
    }
    return { session: context.session };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { session } = Route.useRouteContext();

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-6">
          <Logo />
          <div className="flex min-w-0 items-center gap-3">
            <Avatar size="sm">
              <AvatarFallback>{initials(session.user.name)}</AvatarFallback>
            </Avatar>
            <span className="hidden truncate text-sm font-medium sm:inline">
              {session.user.name}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
