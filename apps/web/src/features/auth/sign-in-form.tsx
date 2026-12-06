import { useAtom } from "@effect/atom-react";
import { SignInInput } from "@launchkey/auth/policy";
import { FieldDescription, FieldGroup } from "@launchkey/ui/components/field";
import { revalidateLogic } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { Exit, Schema } from "effect";

import { useAppForm } from "@/components/form";

import { signInAtom } from "./atoms";
import { AuthErrorAlert } from "./auth-error-alert";

const validator = Schema.toStandardSchemaV1(SignInInput);

export function SignInForm({
  redirect,
  onSuccess,
}: {
  readonly redirect: string | undefined;
  readonly onSuccess: () => Promise<void>;
}) {
  const [result, signIn] = useAtom(signInAtom, { mode: "promiseExit" });
  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    validationLogic: revalidateLogic({ mode: "blur", modeAfterSubmission: "change" }),
    validators: { onDynamic: validator },
    onSubmit: async ({ value }) => {
      const exit = await signIn(value);
      if (Exit.isSuccess(exit)) await onSuccess();
    },
  });

  return (
    <form
      // Before hydration the browser submits natively; POST keeps the
      // password out of the URL.
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <AuthErrorAlert result={result} />
        <form.AppField name="email">
          {(field) => (
            <field.TextField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          )}
        </form.AppField>
        <form.AppField name="password">
          {(field) => (
            <field.TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              required
            />
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton>Sign in</form.SubmitButton>
        </form.AppForm>
        <FieldDescription className="text-center">
          Don&apos;t have an account?{" "}
          <Link to="/sign-up" search={{ redirect }}>
            Sign up
          </Link>
        </FieldDescription>
      </FieldGroup>
    </form>
  );
}
