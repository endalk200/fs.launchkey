import { expect, type Page, test as base } from "@playwright/test";

export interface TestUser {
  readonly name: string;
  readonly email: string;
  readonly password: string;
}

const newUser = (): TestUser => ({
  name: "Ada Lovelace",
  email: `ada-${crypto.randomUUID()}@example.com`,
  password: "correct-horse-battery",
});

export const signUp = async (page: Page, user: TestUser) => {
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill(user.name);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/home");
};

export const test = base.extend<{ user: TestUser }>({
  // A fresh, not-yet-registered user per test keeps tests independent.
  // oxlint-disable-next-line no-empty-pattern -- Playwright requires a destructuring pattern.
  user: async ({}, use) => {
    await use(newUser());
  },
});

export { expect };
