import { expect, test } from "@playwright/test";

test("introduces the product and links to sign-up", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Ship your product, not your setup." }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL("/sign-up");
  await expect(page.getByText("Enter your details to get started.")).toBeVisible();
});

test("shows a not-found page for unknown routes", async ({ page }) => {
  await page.goto("/does-not-exist");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
