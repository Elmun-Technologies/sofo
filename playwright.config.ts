import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";
import { TEST_ADMIN_PASSWORD, TEST_ADMIN_USER, TEST_INGEST_TOKEN, TEST_SETUP_TOKEN } from "./tests/e2e/test-environment";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  // Separate from Vitest's *.test.ts / *.spec.ts discovery.
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 30_000,
  outputDir: "artifacts/playwright/results",
  reporter: [["list"], ["html", { outputFolder: "artifacts/playwright/report", open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : undefined,
  },
  projects: [
    { name: "desktop-chromium", testIgnore: ["**/api.e2e.ts", "**/app-api.e2e.ts", "**/mcp.e2e.ts", "**/pd.e2e.ts", "**/us.e2e.ts"], use: { ...devices["Desktop Chrome"], viewport: { width: 1365, height: 900 } } },
    { name: "mobile-chromium", testIgnore: ["**/api.e2e.ts", "**/app-api.e2e.ts", "**/mcp.e2e.ts", "**/pd.e2e.ts", "**/us.e2e.ts"], use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "api", testMatch: ["**/api.e2e.ts", "**/app-api.e2e.ts", "**/mcp.e2e.ts", "**/pd.e2e.ts", "**/us.e2e.ts"] },
  ],
  // Build first. Tests get an isolated sample database, never the production SQLite file.
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: "pnpm exec tsx scripts/selfhost/migrate.ts && pnpm start --hostname 0.0.0.0 --port 3100",
    url: `${baseURL}/tr`,
    // Do not silently reuse a server with different auth secrets or database fixtures.
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      SOFO_SQLITE_PATH: resolve(".cache/e2e/sofo.db"), SOFO_DEMO_DATA: "1",
      SETUP_TOKEN: TEST_SETUP_TOKEN, INGEST_TOKEN: TEST_INGEST_TOKEN,
      ADMIN_USER: TEST_ADMIN_USER, ADMIN_PASSWORD: TEST_ADMIN_PASSWORD,
      ALERTS_SECRET: "", CRON_SECRET: "", TELEGRAM_BOT_TOKEN: "", TELEGRAM_BOT_USERNAME: "",
    },
  },
});
