import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { Logo } from "@/components/logo";
import { DEFAULT_AUTHENTICATED_PATH, validateAuthSearch } from "@/features/auth/redirect";

/** Layout for pages that only make sense when signed out. */
export const Route = createFileRoute("/_guest")({
  validateSearch: validateAuthSearch,
  beforeLoad: ({ context, search }) => {
    if (context.session !== null) {
      throw redirect({ href: search.redirect ?? DEFAULT_AUTHENTICATED_PATH });
    }
  },
  component: GuestLayout,
});

function GuestLayout() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="self-center">
          <Logo />
        </div>
        <Outlet />
      </div>
    </div>
  );
}
