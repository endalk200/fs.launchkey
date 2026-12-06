import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env["PORT"] ?? 3000);
const baseURL = `http://localhost:${port}`;
const isCI = process.env["CI"] !== undefined;

/**
 * Runs against the production build (`bun run build` first). Needs a migrated
 * database at `DATABASE_URL`; see the README.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "bun run start",
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 60_000,
    // Every test signs in from the same address; rate limiting would throttle the suite.
    env: { PORT: String(port), AUTH_RATE_LIMIT: "false" },
  },
});
