/**
 * Browser tests of the mobile app's web export (tests/app-e2e) against a demo site.
 *
 *   cd mobile && EXPO_PUBLIC_SOFO_API=http://127.0.0.1:3300 npx expo export --platform web --output-dir dist && cd ..
 *   pnpm build && pnpm test:app
 *
 * The site runs on its own sample database (.cache/app-e2e), like the site's E2E. Native-only parts
 * (background notifications, view-shot on a phone, universal links) are not covered here.
 */
import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

export const APP_API = "http://127.0.0.1:3300";

export default defineConfig({
  testDir: "./tests/app-e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  globalSetup: "./tests/app-e2e/global-setup.ts",
  outputDir: "artifacts/playwright/app-results",
  reporter: [["list"], ["html", { outputFolder: "artifacts/playwright/app-report", open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3301",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : undefined,
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "tablet", testMatch: "**/layout.e2e.ts", use: { viewport: { width: 1024, height: 1366 }, hasTouch: true, isMobile: true } },
  ],
  webServer: [
    {
      command: "pnpm exec tsx scripts/selfhost/migrate.ts && pnpm start --hostname 127.0.0.1 --port 3300",
      url: `${APP_API}/robots.txt`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: { SOFO_SQLITE_PATH: resolve(".cache/app-e2e/sofo.db"), SOFO_DEMO_DATA: "1", ALERTS_SECRET: "", CRON_SECRET: "", TELEGRAM_BOT_TOKEN: "" },
    },
    { command: "node scripts/e2e/serve-spa.mjs mobile/dist 3301", url: "http://127.0.0.1:3301/", reuseExistingServer: false, timeout: 15_000 },
  ],
});
