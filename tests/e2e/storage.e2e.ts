import { test, expect } from "@playwright/test";

for (const failure of ["blocked", "quota"] as const) {
  test(`UI stays usable when localStorage is ${failure}`, async ({ page, baseURL }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const origin = new URL(baseURL!).origin;
    await page.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.addInitScript((mode) => {
      if (mode === "blocked") {
        Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Storage blocked", "SecurityError"); } });
      } else {
        Storage.prototype.setItem = () => { throw new DOMException("Storage full", "QuotaExceededError"); };
      }
    }, failure);
    await page.goto("/tr/film/vahsi-robot");
    // Onboarding only opens on the edition home; a title page shows just the cookie choice.
    await page.getByRole("button", { name: "Only essential", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("region", { name: "Your privacy" })).toBeHidden();
    await page.getByRole("button", { name: "My list", exact: true }).click();
    await expect(page.getByRole("button", { name: "In my list", exact: true })).toHaveAttribute("aria-pressed", "true");
    // Client navigation retains the memory fallback even when durable persistence is unavailable.
    await page.getByRole("banner").getByRole("link", { name: "My list", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "My list", exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: /^Vahşi Robot/ })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("invalid preference, recent-search and consent values recover safely", async ({ page, baseURL }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const origin = new URL(baseURL!).origin;
  await page.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("sofo:prefs:v1", "null");
    localStorage.setItem("sofo:recent-searches:v1", '[42,null]');
    localStorage.setItem("sofo:consent:v1", '{"analytics":"yes"}');
  });
  await page.goto("/tr/ara");
  await page.getByRole("button", { name: "Only essential", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  const search = page.getByRole("main").getByRole("combobox").first();
  await search.fill("vahsi robot");
  await expect(page.getByRole("option").filter({ hasText: "Vahşi Robot" }).first()).toBeVisible();
  expect(errors).toEqual([]);
});
