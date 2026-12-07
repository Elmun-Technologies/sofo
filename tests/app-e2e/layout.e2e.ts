import { expect, test, withPrefs } from "./fixtures";

// Runs on the phone and the tablet project: no screen scrolls sideways, posters keep their size.
for (const path of ["/", "/browse", "/dub", "/title/tv/arcane", "/ask", "/me", "/changes"]) {
  test(`layout ${path}: no sideways overflow`, async ({ page }) => {
    await withPrefs(page);
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(scroll).toBeLessThanOrEqual(client + 1);
  });
}

// Tablet: screens live in one centred column (mobile/src/lib/layout.ts APP_MAX_W) and grids get 4 columns.
test("tablet: centred column and 4-column grid", async ({ page }, info) => {
  test.skip(info.project.name !== "tablet", "tablet only");
  await withPrefs(page);
  await page.goto("/browse");
  const posters = page.getByRole("link", { name: /^TR (DUB|SUB), / });
  await expect(posters.first()).toBeVisible();
  const boxes = await Promise.all([0, 1, 2, 3, 4].map((i) => posters.nth(i).boundingBox()));
  const tops = boxes.map((b) => Math.round(b!.y));
  // First four posters share a row, the fifth starts the next one.
  expect(new Set(tops.slice(0, 4)).size).toBe(1);
  expect(tops[4]).toBeGreaterThan(tops[0]!);
  const viewport = page.viewportSize()!;
  const left = Math.min(...boxes.map((b) => b!.x));
  const right = Math.max(...boxes.slice(0, 4).map((b) => b!.x + b!.width));
  expect(right - left).toBeLessThanOrEqual(760);
  // Centred: equal margins either side (± a few px).
  expect(Math.abs(left - (viewport.width - right))).toBeLessThan(8);
});
