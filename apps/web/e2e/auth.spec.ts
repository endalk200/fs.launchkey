import { expect, signUp, test } from "./fixtures";

test("signs up and loads the profile over RPC", async ({ page, user }) => {
  await signUp(page, user);

  await expect(page.getByRole("heading", { name: `Welcome, ${user.name}` })).toBeVisible();
  const profile = page.getByText("Your profile").locator("xpath=ancestor::*[@data-slot='card']");
  await expect(profile.getByText(user.email)).toBeVisible();
});

test("signs out and protects the home page", async ({ page, user }) => {
  await signUp(page, user);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();

  await page.goto("/home");
  await expect(page).toHaveURL("/sign-in?redirect=%2Fhome");
});

test("signs in and returns to the requested page", async ({ page, user }) => {
  await signUp(page, user);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/");

  await page.goto("/home");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL("/home");
  await expect(page.getByRole("heading", { name: `Welcome, ${user.name}` })).toBeVisible();
});

test("rejects a wrong password", async ({ page, user }) => {
  await signUp(page, user);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/");

  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("alert")).toHaveText("Incorrect email or password.");
  await expect(page).toHaveURL("/sign-in");
});

test("validates the form before calling the server", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByText("Enter your name")).toBeVisible();
  await expect(page.getByText("Enter your email address")).toBeVisible();
  await expect(page.getByText("Use at least 8 characters")).toBeVisible();
});

test("rejects a second account with the same email", async ({ page, browser, user }) => {
  await signUp(page, user);

  const other = await browser.newPage();
  await other.goto("/sign-up");
  await other.getByLabel("Name").fill("Someone Else");
  await other.getByLabel("Email").fill(user.email);
  await other.getByLabel("Password").fill("another-password");
  await other.getByRole("button", { name: "Create account" }).click();

  await expect(other.getByRole("alert")).toHaveText("An account with this email already exists.");
  await other.close();
});

test("sends signed-in users away from the auth pages", async ({ page, user }) => {
  await signUp(page, user);

  await page.goto("/sign-in");
  await expect(page).toHaveURL("/home");
});

test("ignores an off-site redirect after signing in", async ({ page, user }) => {
  await signUp(page, user);

  await page.goto("/sign-in?redirect=https%3A%2F%2Fexample.org%2Fphish");
  await expect(page).toHaveURL("/home");
});

test("rejects RPC calls from another origin", async ({ page, user }) => {
  await signUp(page, user);

  const response = await page.request.post("/api/rpc", {
    headers: { origin: "https://example.org", "content-type": "application/ndjson" },
    data: '{"_tag":"Request","id":"1","tag":"GetProfile","payload":null,"headers":[]}\n',
  });
  expect(response.status()).toBe(403);
});

test("ignores a redirect whose dot segments collapse to another host", async ({ page, user }) => {
  await signUp(page, user);

  await page.goto("/sign-in?redirect=%2Fa%2F..%2F%2Fexample.org");
  await expect(page).toHaveURL("/home");
});
