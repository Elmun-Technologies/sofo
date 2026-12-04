import { describe, expect, it } from "vitest";
import { robotsForPage } from "./robots";

describe("robotsForPage", () => {
  it.each([true, false])("keeps demo pages noindex even when indexable=%s", (indexable) => {
    expect(robotsForPage(indexable, true)).toEqual({ index: false, follow: false });
  });

  it("allows live pages that pass the quality gate", () => {
    expect(robotsForPage(true, false)).toBeUndefined();
  });

  it("noindexes filtered or low-quality live pages but allows following their links", () => {
    expect(robotsForPage(false, false)).toEqual({ index: false, follow: true });
  });
});
