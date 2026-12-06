import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/render";

import { authRuntime } from "./atoms";
import { AuthClient, AuthClientError } from "./auth-client";
import { SignInForm } from "./sign-in-form";

const fakeAuthClient = (signIn: AuthClient["Service"]["signIn"]) =>
  Layer.succeed(
    AuthClient,
    AuthClient.of({
      signIn,
      signUp: () => Effect.die("not used"),
      signOut: Effect.die("not used"),
    }),
  );

const renderForm = async (client: Layer.Layer<AuthClient>) => {
  const onSuccess = vi.fn<() => Promise<void>>(() => Promise.resolve());
  await renderWithProviders(<SignInForm redirect={undefined} onSuccess={onSuccess} />, {
    initialValues: [[authRuntime.layer, client]],
  });
  return { onSuccess, user: userEvent.setup() };
};

describe("SignInForm", () => {
  it("shows field errors and does not submit invalid input", async () => {
    const signIn = vi.fn<AuthClient["Service"]["signIn"]>(() => Effect.void);
    const { user, onSuccess } = await renderForm(fakeAuthClient(signIn));

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Enter your email address")).toBeDefined();
    expect(screen.getByText("Enter your password")).toBeDefined();
    expect(screen.getByLabelText("Email").getAttribute("aria-invalid")).toBe("true");
    expect(signIn).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("submits normalized credentials and reports success", async () => {
    const signIn = vi.fn<AuthClient["Service"]["signIn"]>(() => Effect.void);
    const { user, onSuccess } = await renderForm(fakeAuthClient(signIn));

    await user.type(screen.getByLabelText("Email"), "  Ada@Example.com ");
    await user.type(screen.getByLabelText("Password"), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(signIn).toHaveBeenCalledWith({ email: "ada@example.com", password: "correct-horse" });
  });

  it("shows the server's error and stays on the form", async () => {
    const { user, onSuccess } = await renderForm(
      fakeAuthClient(() =>
        Effect.fail(
          new AuthClientError({
            code: "INVALID_EMAIL_OR_PASSWORD",
            message: "Incorrect email or password.",
          }),
        ),
      ),
    );

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Incorrect email or password.",
    );
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
