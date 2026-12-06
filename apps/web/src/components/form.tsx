import { Button } from "@launchkey/ui/components/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@launchkey/ui/components/field";
import { Input } from "@launchkey/ui/components/input";
import { Spinner } from "@launchkey/ui/components/spinner";
import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import type { ComponentProps, ReactNode } from "react";

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

type TextFieldProps = {
  readonly label: string;
  readonly description?: ReactNode;
} & Omit<ComponentProps<typeof Input>, "id" | "name" | "value" | "onChange" | "onBlur">;

function TextField({ label, description, ...inputProps }: TextFieldProps) {
  const field = useFieldContext<string>();
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
  const descriptionId = description === undefined ? undefined : `${field.name}-description`;
  const errorId = `${field.name}-error`;
  const describedBy = [descriptionId, isInvalid ? errorId : undefined].filter(Boolean).join(" ");

  return (
    <Field data-invalid={isInvalid || undefined}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Input
        {...inputProps}
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy === "" ? undefined : describedBy}
      />
      {description !== undefined && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {isInvalid && <FieldError id={errorId} errors={field.state.meta.errors} />}
    </Field>
  );
}

function SubmitButton({ children }: { readonly children: ReactNode }) {
  const form = useFormContext();
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting && <Spinner data-icon="inline-start" />}
          {children}
        </Button>
      )}
    </form.Subscribe>
  );
}

/** TanStack Form bound to the shadcn field components. */
export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField },
  formComponents: { SubmitButton },
});
