import { expect, it } from "vitest";
import { topOfDay, type CalendarItem } from "./value-pages";

const item = (key: string, kind: CalendarItem["kind"], popularity: number) => ({ key, kind, popularity }) as CalendarItem;

it("keeps new dubs first, then the most popular, and says when rows were left out", () => {
  const items = [item("leaving", "leaving", 99), item("small", "new", 1), item("big", "new", 50), item("dub", "new_dub", 0)];
  expect(topOfDay(items, 3)).toEqual({ items: [items[3], items[2], items[1]], more: true });
  expect(topOfDay(items, 4).more).toBe(false);
});
