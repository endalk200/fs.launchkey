import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@launchkey/ui/components/card";
import { createFileRoute, useRouter } from "@tanstack/react-router";

import { DEFAULT_AUTHENTICATED_PATH } from "@/features/auth/redirect";
import { SignInForm } from "@/features/auth/sign-in-form";

export const Route = createFileRoute("/_guest/sign-in")({
  head: () => ({ meta: [{ title: "Sign in · LaunchKey" }] }),
  component: SignInPage,
});

function SignInPage() {
  const { redirect } = Route.useSearch();
  const router = useRouter();

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in to your account to continue.</CardDescription>
      </CardHeader>
      <CardContent>
        <SignInForm
          redirect={redirect}
          onSuccess={async () => {
            await router.invalidate();
            await router.navigate({ href: redirect ?? DEFAULT_AUTHENTICATED_PATH, replace: true });
          }}
        />
      </CardContent>
    </Card>
  );
}
