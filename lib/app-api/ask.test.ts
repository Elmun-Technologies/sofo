import { describe, expect, it } from "vitest";
import { stripTrNoise } from "./ask";

describe("app Ask (TR)", () => {
  it("keeps the title words and drops language/service words, Turkish letters included", () => {
    expect(stripTrNoise("Arcane türkçe dublaj var mı?")).toBe("Arcane");
    expect(stripTrNoise("Vahşi Robot altyazılı netflix")).toBe("Vahşi Robot");
    expect(stripTrNoise("Dublajlı Ters Yüz 2 nerede izlenir")).toBe("Ters Yüz 2");
    // A title that merely contains a noise word as part of a longer word stays whole.
    expect(stripTrNoise("Primeval")).toBe("Primeval");
  });
});
