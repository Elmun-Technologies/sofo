import { describe, expect, it } from "vitest";
import { computeShortAnswer, type AnswerOffer } from "../short-answer";
import { answerSentence, pdAnswerSentence } from "./answer";

const offer = (over: Partial<AnswerOffer> = {}): AnswerOffer => ({
  serviceSlug: "netflix", serviceName: "Netflix", type: "subscription", price: null, currency: null,
  url: "https://www.netflix.com/title/1", audio: "unknown", subtitle: "unknown", ...over,
});

describe("answerSentence", () => {
  it("names the service and the confirmed audio", () => {
    const a = computeShortAnswer([offer({ audio: "confirmed_yes" })]);
    expect(answerSentence("Arcane", a, "Turkish", "Türkiye")).toBe("Arcane is on Netflix (subscription) in Türkiye with Turkish audio.");
  });

  it("never claims audio that is only subtitled or unknown", () => {
    const sub = answerSentence("Dune", computeShortAnswer([offer({ subtitle: "confirmed_yes" })]), "Turkish", "Türkiye");
    expect(sub).toContain("Turkish subtitles; Turkish audio is not confirmed");
    const unknown = answerSentence("Dune", computeShortAnswer([offer({ type: "ads", serviceName: "Tubi" })]), "Spanish", "United States");
    expect(unknown).toBe("Dune is on Tubi (free with ads) in United States; Spanish audio and subtitles are not confirmed by the service.");
  });

  it("rent-only and none", () => {
    const rent = answerSentence("Up", computeShortAnswer([offer({ type: "rent", price: 3.99, currency: "USD", serviceName: "Apple TV" })]), "English", "United States");
    expect(rent).toBe("Up is not included in any subscription in United States; it can be rented on Apple TV from 3.99 USD.");
    expect(answerSentence("Up", computeShortAnswer([]), "English", "United States")).toMatch(/^No legal streaming/);
  });
});

describe("pdAnswerSentence", () => {
  it("free now vs. the date it becomes free", () => {
    expect(pdAnswerSentence("Nosferatu", 1922, true, new Date("2018-01-01T00:00:00Z"))).toBe(
      "Nosferatu (1922) is in the public domain in the United States: it can be watched free and legally, streamed from the Internet Archive.",
    );
    const later = pdAnswerSentence("Svengali", 1931, false, new Date("2027-01-01T00:00:00Z"));
    expect(later).toContain("enters the public domain in the United States on 2027-01-01");
    expect(later).not.toMatch(/free and legally/);
  });
});
