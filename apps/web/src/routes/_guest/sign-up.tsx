import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@launchkey/ui/components/card";
import { createFileRoute, useRouter } from "@tanstack/react-router";

import { DEFAULT_AUTHENTICATED_PATH } from "@/features/auth/redirect";
import { SignUpForm } from "@/features/auth/sign-up-form";

export const Route = createFileRoute("/_guest/sign-up")({
  head: () => ({ meta: [{ title: "Create an account · LaunchKey" }] }),
  component: SignUpPage,
});

function SignUpPage() {
  const { redirect } = Route.useSearch();
  const router = useRouter();

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>Enter your details to get started.</CardDescription>
      </CardHeader>
      <CardContent>
        <SignUpForm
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
