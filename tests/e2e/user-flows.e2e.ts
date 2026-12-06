import { resolve } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { openSqliteFile } from "../../lib/sqlite-file";
import { TEST_ADMIN_PASSWORD, TEST_ADMIN_USER } from "./test-environment";

const pageErrors = new WeakMap<Page, string[]>();

// Third-party images/analytics are not needed to verify our own UI and may be unavailable offline.
test.beforeEach(async ({ page, baseURL, context }) => {
  const errors: string[] = [];
  pageErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  const origin = new URL(baseURL!).origin;
  await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
});

test.afterEach(async ({ page }) => {
  expect(pageErrors.get(page), "no uncaught client errors").toEqual([]);
});

async function returningVisitor(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("sofo:prefs:v1")) {
      localStorage.setItem("sofo:prefs:v1", JSON.stringify({ onboarded: true, audio: "dub", services: [] }));
    }
    if (!localStorage.getItem("sofo:consent:v1")) {
      localStorage.setItem("sofo:consent:v1", JSON.stringify({ analytics: false, decidedAt: new Date().toISOString(), version: 1 }));
    }
  });
}

test("first visit: cookie choice first, then onboarding; skip and reject analytics", async ({ page }) => {
  await page.goto("/tr");
  const dialog = page.getByRole("dialog", { name: "Where do you watch?" });
  // Never two overlays at once: onboarding waits for the cookie decision.
  await expect(page.getByRole("region", { name: "Your privacy" })).toBeVisible();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Only essential", exact: true }).click();
  await expect(page.getByRole("region", { name: "Your privacy" })).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("sofo:consent:v1")!).analytics)).toBe(false);
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("a search landing on a title page is never blocked by onboarding", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("sofo:consent:v1", JSON.stringify({ analytics: false, decidedAt: new Date().toISOString(), version: 1 }));
  });
  await page.goto("/tr/film/vahsi-robot");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Vahşi Robot");
  await page.waitForTimeout(300);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("keyboard search opens a suggested title", async ({ page, isMobile }) => {
  await returningVisitor(page);
  await page.goto(isMobile ? "/tr/ara" : "/tr");
  const search = isMobile ? page.getByRole("main").getByRole("combobox").first() : page.locator("header").getByRole("combobox");
  await search.fill("vahsi robot");
  const suggestion = page.getByRole("option").filter({ hasText: "Vahşi Robot" }).first();
  await expect(suggestion).toBeVisible();
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/tr\/film\/vahsi-robot$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Vahşi Robot");
});

test("search suggestions preserve the selected audio filter", async ({ page }) => {
  await returningVisitor(page);
  await page.goto("/tr/ara?q=dune&audio=sub");
  const response = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/search" && new URL(r.url()).searchParams.get("q") === "arcane");
  await page.getByRole("main").getByRole("combobox").first().fill("arcane");
  const result = await response;
  expect(new URL(result.url()).searchParams.get("audio")).toBe("sub");
  await page.getByRole("main").getByRole("combobox").first().press("Escape");
  await page.getByRole("main").getByRole("link", { name: "türkçe dublaj", exact: true }).click();
  await expect(page).toHaveURL(/audio=dub/);
  const refined = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/search" && new URL(r.url()).searchParams.get("q") === "arcane");
  await page.getByRole("main").getByRole("combobox").first().fill("arcane");
  // A cached subtitle query must not be reused for the same text with a dub filter.
  expect(new URL((await refined).url()).searchParams.get("audio")).toBe("dub");
});

test("save and remove a title persists across reloads", async ({ page }) => {
  await returningVisitor(page);
  await page.goto("/tr/film/vahsi-robot");
  await page.getByRole("button", { name: "My list", exact: true }).click();
  await expect(page.getByRole("button", { name: "In my list", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/tr/listem");
  await expect(page.getByRole("main").getByRole("link", { name: /^Vahşi Robot/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("main").getByRole("link", { name: /^Vahşi Robot/ })).toBeVisible();
  await page.goto("/tr/film/vahsi-robot");
  await page.getByRole("button", { name: "In my list", exact: true }).click();
  await page.goto("/tr/listem");
  await expect(page.getByRole("main").getByRole("link", { name: /^Vahşi Robot/ })).toHaveCount(0);
});

test("catalogue filter navigation works on desktop and mobile", async ({ page, isMobile }) => {
  await returningVisitor(page);
  await page.goto("/tr/filmler");
  if (isMobile) {
    await page.getByRole("button", { name: "Filters", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Filters", exact: true });
    await dialog.getByRole("button", { name: "Netflix", exact: true }).click();
    await dialog.getByRole("button", { name: "Show results", exact: true }).click();
    await expect(dialog).toBeHidden();
  } else {
    await page.locator("aside").getByRole("link").filter({ hasText: "Netflix" }).click();
  }
  await expect(page).toHaveURL(/service=netflix/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Netflix");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Netflix");
});

test("catalogue menus support keyboard dismissal and focus restore", async ({ page, isMobile }) => {
  await returningVisitor(page);
  await page.goto("/tr/filmler");
  const trigger = isMobile ? page.getByRole("button", { name: "Filters", exact: true }) : page.getByRole("button", { name: "Catalogue", exact: true });
  await trigger.click();
  if (isMobile) await expect(page.getByRole("dialog", { name: "Filters", exact: true })).toBeVisible();
  else await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  if (isMobile) await expect(page.getByRole("dialog")).toBeHidden();
  else await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("valid JSON with an invalid saved-list shape does not crash the app", async ({ page }) => {
  await returningVisitor(page);
  await page.addInitScript(() => localStorage.setItem("sofo:watchlist:v1", '{"outdated":true}'));
  await page.goto("/tr/listem");
  await expect(page.getByRole("heading", { level: 1, name: "My list", exact: true })).toBeVisible();
  await expect(page.getByText(/Application error/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Watchlist/ })).toBeVisible();
});

test("saved titles synchronize between two browser tabs", async ({ page, context, isMobile }) => {
  await returningVisitor(page);
  await page.goto("/tr/film/vahsi-robot");
  const other = await context.newPage();
  other.on("pageerror", (error) => pageErrors.get(page)!.push(error.message));
  await other.goto("/tr/listem");
  await expect(other.getByRole("button", { name: /Watchlist/ })).toBeVisible();
  await page.getByRole("button", { name: "My list", exact: true }).click();
  await expect(other.getByRole("main").getByRole("link", { name: /^Vahşi Robot/ })).toBeVisible();
  await other.getByRole("button", { name: isMobile ? "Remove Vahşi Robot" : "Remove from My list", exact: true }).click();
  await expect(page.getByRole("button", { name: "My list", exact: true })).toHaveAttribute("aria-pressed", "false");
  await other.close();
});

test.describe("public error report", () => {
  test("report dialog submits and stores a title-level report", async ({ page }) => {
    await returningVisitor(page);
    await page.goto("/tr/film/vahsi-robot");
    await page.getByRole("button", { name: "Something wrong? Tell us" }).click();
    const dialog = page.getByRole("dialog");
    const titleId = Number(await dialog.locator('input[name="titleId"]').inputValue());
    const note = `tarayici-sinov-${Date.now()}`;
    await dialog.locator('textarea[name="note"]').fill(note);
    await dialog.getByRole("button", { name: "Send report" }).click();
    await expect(dialog).toContainText("Thanks — we'll re-check this within 24 hours.");
    const file = openSqliteFile(resolve(".cache/e2e/sofo.db"));
    try {
      expect((await file.db.prepare("SELECT title_id, kind, status FROM error_report WHERE note = ?").bind(note).all<{ title_id: number; kind: string; status: string }>()).results).toEqual([{ title_id: titleId, kind: "not_on_service", status: "open" }]);
    } finally {
      file.close();
    }
  });
});

test.describe("admin list editor", () => {
  test.use({ httpCredentials: { username: TEST_ADMIN_USER, password: TEST_ADMIN_PASSWORD } });

  test("create list, add two titles, move and remove one", async ({ page }) => {
    const name = `Sinov siyahısı ${Date.now()}`;
    await page.goto("/admin/lists");
    await page.locator("#new-list").fill(name);
    await page.getByRole("button", { name: "Create list" }).click();
    await expect(page).toHaveURL(/\/admin\/lists\/\d+$/);
    // The admin editor search is a raw substring match: Turkish characters must be typed as-is.
    for (const query of ["arcane", "vahşi robot"]) {
      await page.locator("#q").fill(query);
      await page.getByRole("button", { name: "Search" }).click();
      await page.getByRole("button", { name: "Add" }).first().click();
    }
    await expect(page.getByText("Items · 2")).toBeVisible();
    await page.locator("ol > li").nth(1).getByRole("button", { name: /Move up/ }).click();
    await expect(page.locator("ol > li").first()).toContainText("Vahşi Robot");
    await page.locator("ol > li").first().getByRole("button", { name: /Remove from list/ }).click();
    await expect(page.getByText("Items · 1")).toBeVisible();
    const file = openSqliteFile(resolve(".cache/e2e/sofo.db"));
    try {
      expect((await file.db.prepare("SELECT li.title_id FROM list l JOIN list_item li ON li.list_id = l.id WHERE l.name = ?").bind(name).all<{ title_id: number }>()).results).toEqual([{ title_id: 2 }]);
      expect((await file.db.prepare("SELECT is_published FROM list WHERE name = ?").bind(name).all<{ is_published: number }>()).results).toEqual([{ is_published: 0 }]);
    } finally {
      file.close();
    }
  });


  test("list editor keyboard: Enter creates, focus stays on moved row, status is announced", async ({ page }) => {
    const name = `Klaviatura siyahısı ${Date.now()}`;
    await page.goto("/admin/lists");
    // Keyboard-only flow: Enter submits the create form without touching the pointer.
    await page.locator("#new-list").fill(name);
    await page.locator("#new-list").press("Enter");
    await expect(page).toHaveURL(/\/admin\/lists\/\d+$/);
    // The auto-slug toggle is a real labeled checkbox now (was an unnamed input inside a label for a different control).
    await expect(page.getByRole("checkbox", { name: "auto from title" })).toBeVisible();
    // Three items: the focus assertion needs a middle row (edge rows keep one direction invisible).
    for (const [query, count] of [["arcane", 1], ["vahşi robot", 2], ["inside out", 3]] as const) { // third add = Inside Out (id 31)
      await page.locator("#q").fill(query);
      await page.locator("#q").press("Enter"); // GET form submits on Enter like a keyboard user would
      await page.getByRole("button", { name: "Add" }).first().click();
      // The row leaves the results as soon as the list revalidates — the Items counter is the durable signal.
      await expect(page.getByText(`Items · ${count}`)).toBeVisible();
    }
    // Accessible names carry the titleId, so screen readers can tell identical icon buttons apart.
    const arcaneRow = () => page.locator("ol > li", { hasText: "Arcane" });
    await arcaneRow().getByRole("button", { name: /Move down/ }).click();
    await expect(arcaneRow().getByRole("status")).toContainText("Moved"); // moveListItem now announces (was silent null)
    await expect(page.locator("ol > li").first()).toContainText("Vahşi Robot");
    // React keeps the pressed DOM node when it reorders keyed rows, so focus stays put (middle row: button stays visible).
    await expect(arcaneRow().getByRole("button", { name: /Move down/ })).toBeFocused();
    const remove = page.locator("ol > li").last().getByRole("button", { name: /Remove from list/ });
    await remove.click();
    // The removed row (and its form's status) unmounts on revalidation — the counter is the durable signal.
    await expect(page.getByText("Items · 2")).toBeVisible();
    const file = openSqliteFile(resolve(".cache/e2e/sofo.db"));
    try {
      expect((await file.db.prepare("SELECT li.title_id FROM list l JOIN list_item li ON li.list_id = l.id WHERE l.name = ? ORDER BY li.position").bind(name).all<{ title_id: number }>()).results).toEqual([{ title_id: 1 }, { title_id: 2 }]); // "vahşi robot" first result = The Wild Robot (tr name "Vahşi Robot", id 1); last row (Inside Out) removed
    } finally {
      file.close();
    }
  });

  test("report queue marks a seeded report fixed", async ({ page }) => {
    const note = `navbat-sinov-${Date.now()}`;
    const file = openSqliteFile(resolve(".cache/e2e/sofo.db"));
    let rowId = 0;
    try {
      const result = (await file.db.prepare("INSERT INTO error_report (title_id, kind, note, status, created_at) VALUES (29, 'other', ?, 'open', datetime('now'))").bind(note).run()) as unknown as { lastInsertRowid: number };
      rowId = Number(result.lastInsertRowid);
    } finally {
      file.close();
    }
    expect(rowId, "seeded report row").toBeGreaterThan(0);
    await page.goto("/admin/qa");
    const row = page.locator("tr", { hasText: note }).first();
    await row.getByRole("button", { name: "Fixed" }).click();
    await expect(row.getByRole("status")).toContainText("Marked fixed");
    const reopened = openSqliteFile(resolve(".cache/e2e/sofo.db"));
    try {
      expect((await reopened.db.prepare("SELECT status, resolved_at IS NOT NULL AS has_ts FROM error_report WHERE id = ?").bind(rowId).all<{ status: string; has_ts: number }>()).results).toEqual([{ status: "fixed", has_ts: 1 }]);
    } finally {
      reopened.close();
    }
  });
});

test.describe("public accessibility", () => {
  test("skip link is the first tab stop and lands focus on main content", async ({ page, isMobile }) => {
    await returningVisitor(page);
    await page.goto("/tr");
    const skip = page.getByRole("link", { name: "İçeriğe geç" });
    await expect(skip).toBeAttached();
    await skip.focus();
    await expect(skip).toBeVisible();
    await skip.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
    // Landmarks exist for screen-reader navigation: desktop renders the "Main" nav, mobile the bottom "Tabs".
    await expect(page.getByRole("navigation", { name: isMobile ? "Tabs" : "Main" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Footer" })).toBeAttached();
  });

  test("nav announces the current page and the report dialog carries an accessible name", async ({ page, isMobile }) => {
    await returningVisitor(page);
    await page.goto("/tr/filmler");
    if (!isMobile) {
      await expect(page.getByRole("navigation", { name: "Main" }).locator('[aria-current="page"]')).toHaveCount(1);
    }
    await page.goto("/tr/film/vahsi-robot");
    await page.getByRole("button", { name: "Something wrong? Tell us" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    // The native <dialog> had no accessible name before — screen readers announced it as empty.
    await expect(dialog).toHaveAccessibleName(/What.s wrong with/);
  });
});
