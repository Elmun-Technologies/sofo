import { expect, readPrefs, test, withPrefs } from "./fixtures";

test("onboarding: country, services, alerts → Tonight; choices stay on the device", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Get started", { exact: true })).toBeVisible();
  await page.getByText("Get started", { exact: true }).click();
  await page.getByRole("radio", { name: /Türkiye/ }).click();
  await page.getByText("Continue", { exact: true }).click();
  await page.getByRole("checkbox", { name: /Netflix/ }).click();
  await page.getByText("Continue", { exact: true }).click();
  // Web build: the alerts step says the inbox only (no phone notifications on the web).
  await expect(page.getByText(/Alerts appear in the Alerts tab/)).toBeVisible();
  await page.getByText("Not now", { exact: true }).click();

  await expect(page.getByText(/Sample data/).first()).toBeVisible();
  const prefs = await readPrefs(page);
  expect(prefs).toMatchObject({ onboarded: true, edition: "tr", services: ["netflix"], alerts: false, notify: false });
});

test("Tonight → title: short answer, checked date, legal watch links, confirmed languages only", async ({ page }) => {
  await withPrefs(page);
  await page.goto("/");
  const card = page.getByRole("link", { name: /Arcane/ }).first();
  await card.click();
  await expect(page).toHaveURL(/\/title\/tv\/arcane/);
  await expect(page.getByText("SHORT ANSWER", { exact: false }).first()).toBeVisible();
  await expect(page.getByText(/Arcane is on Netflix/).first()).toBeVisible();
  await expect(page.getByText(/^Checked /).first()).toBeVisible();
  const body = await page.innerText("body");
  expect(body.toLowerCase()).not.toContain("not available");
  // Season chips (series) and the dub chip only where the service lists it.
  await expect(page.getByRole("tab", { name: /^Season 2/ })).toBeVisible();
});

test("save → My list and Alerts read the saved id from the device", async ({ page }) => {
  await withPrefs(page);
  await page.goto("/title/tv/arcane");
  await page.getByRole("button", { name: "Save to My list" }).click();
  await expect(page.getByRole("button", { name: "Remove from My list" })).toBeVisible();
  const saved = (await readPrefs(page))?.saved ?? [];
  expect(saved).toHaveLength(1);

  await page.goto("/list");
  await expect(page.getByRole("link", { name: /Arcane/ }).first()).toBeVisible();
  await page.goto("/alerts");
  // Either real changes on Arcane or the quiet state — never an error.
  await expect(page.getByText(/All quiet|Today|This week|Earlier/i).first()).toBeVisible();
});

test("Ask: a Turkish question gets the title's short answer and its legal service", async ({ page }) => {
  await withPrefs(page);
  await page.goto("/ask");
  await page.getByLabel("Ask about a film or series").fill("Arcane türkçe dublaj var mı?");
  await expect(page.getByText(/Arcane is on Netflix/).first()).toBeVisible();
  await expect(page.getByText(/Watch on Netflix/).first()).toBeVisible();
});

test("Browse filters: Türkçe dublaj shows only confirmed-dub cards; Series narrows the grid", async ({ page }) => {
  await withPrefs(page);
  await page.goto("/browse");
  await page.getByRole("checkbox", { name: "Türkçe dublaj" }).click();
  await expect(page.getByRole("checkbox", { name: "Türkçe dublaj" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("link", { name: /^TR DUB/ }).first()).toBeVisible();
  const labels = await page.locator('[role="link"][aria-label]').evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""));
  const posterLabels = labels.filter((l) => /\d{4} · /.test(l));
  expect(posterLabels.length).toBeGreaterThan(0);
  for (const l of posterLabels) expect(l).toMatch(/^TR DUB/);
  await page.getByRole("checkbox", { name: "Series" }).click();
  await expect(page.getByText(/Every title in/).first()).toBeVisible();
});

test("links: a title link in another edition opens that edition; never checked there → not checked, never 'not available'", async ({ page }) => {
  await withPrefs(page, { edition: "us" });
  await page.goto("/title/tv/arcane?edition=tr");
  await expect(page.getByText(/Arcane is on Netflix/).first()).toBeVisible();
  // Badges follow the TR answer, not the US prefs.
  await expect(page.getByText("ES AUDIO", { exact: true })).toHaveCount(0);

  await page.goto("/title/movie/vahsi-robot?edition=us");
  await expect(page.getByText("Sofo hasn’t checked this yet")).toBeVisible();
  expect((await page.innerText("body")).toLowerCase()).not.toContain("not available");
});

test("offline: an opened title shows the saved copy with a note; a new one says offline", async ({ page, context }) => {
  await withPrefs(page);
  await page.goto("/title/tv/arcane");
  await expect(page.getByText(/Arcane is on Netflix/).first()).toBeVisible();
  await context.route("**/api/app/v1/**", (r) => r.abort("internetdisconnected"));
  await page.reload();
  await expect(page.getByText(/You’re offline/).first()).toBeVisible();
  await expect(page.getByText(/Arcane is on Netflix/).first()).toBeVisible();
  await page.goto("/title/movie/vahsi-robot");
  await expect(page.getByText(/offline/i).first()).toBeVisible();
});

test("share: the card shows checked facts and downloads as a PNG on the web", async ({ page }) => {
  await withPrefs(page);
  await page.goto("/share/tv/arcane");
  await expect(page.getByText("Türkçe dublaj on Netflix")).toBeVisible();
  await expect(page.getByText(/legal services only/)).toBeVisible();
  await expect(page.getByText("SAMPLE DATA")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /^Share image/ }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("arcane.png");
});
