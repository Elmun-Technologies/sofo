/**
 * Renders the default social card (public/og-default.png, 1200×630) with the same
 * next/og (satori) stack and brand fonts as the per-title OG route. Run manually:
 *   PRISMA_SCHEMA_ENGINE_BINARY=/bin/true PRISMA_QUERY_ENGINE_BINARY=/bin/true \
 *     pnpm exec tsx scripts/seo/og-default.tsx
 * The output is committed; the script only needs re-running after a deliberate brand change.
 */
import { readFile, writeFile } from "node:fs/promises";
import { ImageResponse } from "next/og";

type FontDef = { name: string; data: ArrayBuffer; weight: 700 | 800 | 900; style: "normal" };

async function font(file: string, name: string, weight: FontDef["weight"]): Promise<FontDef> {
  const buf = await readFile(`${process.cwd()}/public/fonts/${file}`);
  return { name, weight, style: "normal", data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer };
}

const ink = "#0A0A0D";
const orange = "#FF5A1F";
const text = "#FFFFFF";
const text2 = "#A1A1AD";

async function main() {
  const image = new ImageResponse(
    (
      <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
        backgroundColor: ink,
        padding: "80px 96px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <svg width={96 * 2.72} height={96} viewBox="0 22 332 122"><g fill="none" stroke={text} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"><path d="M18 40H88L18 120H88" /><path d="M128 40V88a35 35 0 0 0 70 0V40" /><path d="M238 40V88a35 35 0 0 0 70 0V40" /></g><circle cx="167" cy="84" r="11" fill={orange} /><circle cx="277" cy="84" r="11" fill={orange} /></svg>
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 40,
          fontSize: 52,
          fontWeight: 700,
          color: text,
          fontFamily: "Manrope",
          letterSpacing: "-0.02em",
        }}
      >
        Nerede izlenir? Türkçe dublaj ve altyazı
      </div>
      <div style={{ display: "flex", marginTop: 16, fontSize: 34, fontWeight: 700, color: text2, fontFamily: "Manrope" }}>
        Yasal platformlardaki film ve diziler — fiyatlar, altyazı ve tarihçe
      </div>
    </div>
      ),
      { width: 1200, height: 630, fonts: [await font("Nunito-900.ttf", "Nunito", 900), await font("Manrope-700.ttf", "Manrope", 700), await font("Manrope-800.ttf", "Manrope", 800)] },
    );

  const buf = Buffer.from(await image.arrayBuffer());
  await writeFile(`${process.cwd()}/public/og-default.png`, buf);
  console.log(`public/og-default.png written (${buf.length} bytes)`);
}

main();
