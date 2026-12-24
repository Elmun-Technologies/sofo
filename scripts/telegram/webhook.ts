/**
 * Registers the bot webhook once (or after a domain / secret change):
 *   pnpm telegram:webhook            → <NEXT_PUBLIC_SITE_URL>/api/telegram
 *   pnpm telegram:webhook -- --delete  back to hourly polling by the alert dispatcher
 * Needs TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET. Neither is ever printed.
 */
const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() ?? "";
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
const remove = process.argv.includes("--delete");

async function call(method: string, body: object) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(20_000) });
  const json = (await res.json()) as { ok: boolean; description?: string };
  if (!json.ok) throw new Error(`${method}: ${json.description ?? res.status}`);
}

async function main() {
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  if (remove) {
    await call("deleteWebhook", {});
    return console.log("[telegram] webhook removed");
  }
  if (!/^[A-Za-z0-9_-]{32,256}$/.test(secret)) throw new Error("TELEGRAM_WEBHOOK_SECRET must be 32-256 characters: A-Z a-z 0-9 _ -");
  if (!site.startsWith("https://")) throw new Error("NEXT_PUBLIC_SITE_URL must be the public https address");
  const url = new URL("/api/telegram", site).toString();
  await call("setWebhook", { url, secret_token: secret, allowed_updates: ["message"], max_connections: 10 });
  await call("setMyCommands", { commands: [{ command: "help", description: "How to ask" }, { command: "stop", description: "Turn alerts off" }] });
  console.log(`[telegram] webhook set: ${url}`);
}

main().catch((err) => {
  console.error("[telegram]", (err instanceof Error ? err.message : String(err)).replaceAll(token || "\u0000", "***"));
  process.exit(1);
});

export {};
