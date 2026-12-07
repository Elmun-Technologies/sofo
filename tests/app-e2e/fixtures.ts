import { test as base, expect, type Page } from "@playwright/test";

export type Prefs = { onboarded: boolean; edition: "tr" | "us"; services: string[]; lens: boolean; saved: number[]; alerts: boolean; alertsSeenAt: string | null; notify: boolean };
export const PREFS: Prefs = { onboarded: true, edition: "tr", services: ["netflix"], lens: true, saved: [], alerts: true, alertsSeenAt: null, notify: false };

/** Seed the app's on-device prefs (AsyncStorage = localStorage on the web) before it loads. */
export async function withPrefs(page: Page, patch: Partial<Prefs> = {}) {
  await page.addInitScript((v) => {
    if (!sessionStorage.getItem("prefs-seeded")) {
      localStorage.setItem("sofo.prefs.v1", v);
      sessionStorage.setItem("prefs-seeded", "1");
    }
  }, JSON.stringify({ ...PREFS, ...patch }));
}

export const readPrefs = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("sofo.prefs.v1") ?? "null") as Prefs | null);

/** Every test fails on an uncaught error in the app. */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await use(errors);
      expect(errors, "uncaught errors in the app").toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
