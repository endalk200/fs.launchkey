import { useAtom } from "@effect/atom-react";
import { PASSWORD_MIN_LENGTH, SignUpInput } from "@launchkey/auth/policy";
import { FieldDescription, FieldGroup } from "@launchkey/ui/components/field";
import { revalidateLogic } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { Exit, Schema } from "effect";

import { useAppForm } from "@/components/form";

import { signUpAtom } from "./atoms";
import { AuthErrorAlert } from "./auth-error-alert";

const validator = Schema.toStandardSchemaV1(SignUpInput);

export function SignUpForm({
  redirect,
  onSuccess,
}: {
  readonly redirect: string | undefined;
  readonly onSuccess: () => Promise<void>;
}) {
  const [result, signUp] = useAtom(signUpAtom, { mode: "promiseExit" });
  const form = useAppForm({
    defaultValues: { name: "", email: "", password: "" },
    validationLogic: revalidateLogic({ mode: "blur", modeAfterSubmission: "change" }),
    validators: { onDynamic: validator },
    onSubmit: async ({ value }) => {
      const exit = await signUp(value);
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
        <form.AppField name="name">
          {(field) => (
            <field.TextField label="Name" autoComplete="name" placeholder="Ada Lovelace" required />
          )}
        </form.AppField>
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
              autoComplete="new-password"
              description={`At least ${PASSWORD_MIN_LENGTH} characters.`}
              required
            />
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton>Create account</form.SubmitButton>
        </form.AppForm>
        <FieldDescription className="text-center">
          Already have an account?{" "}
          <Link to="/sign-in" search={{ redirect }}>
            Sign in
          </Link>
        </FieldDescription>
      </FieldGroup>
    </form>
  );
}
