import { expect, test } from "@playwright/test";

test("Ask zuu turns a sentence into visible filters and results", async ({ page }) => {
  await page.goto("/tr/sor");
  const main = page.getByRole("main");
  await main.getByRole("textbox").fill("Netflix'te animasyon filmi");
  await main.getByRole("button", { name: "Find" }).click();
  await expect(page).toHaveURL(/\/tr\/sor\?q=/);
  await expect(main.getByText("On Netflix")).toBeVisible();
  await expect(main.locator('a[href^="/tr/film/"]').first()).toBeVisible();
});

test("widget page previews the card and shows its code", async ({ page }) => {
  await page.goto("/tr/widget?q=vahsi");
  const card = page.frameLocator('iframe[title^="Preview"]');
  await expect(card.getByRole("heading", { level: 1 })).toContainText("Vahşi Robot");
  await expect(card.getByText(/^Checked /)).toBeVisible();
  await expect(page.getByLabel("HTML")).toHaveValue(/<iframe src="https?:\/\/[^"]+\/embed\/tr\/movie\/vahsi-robot"/);
});
