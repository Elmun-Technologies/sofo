import { describe, expect, it } from "vitest";
// The library's own JSX → native tree conversion (what `renderWidget` sends to Android).
// eslint-disable-next-line import/no-unresolved -- vitest alias (vitest.config.ts) to the library's source; typed below
import { buildWidgetTree } from "react-native-android-widget/build-widget-tree";
import { EMPTY_WIDGET, type WidgetProps } from "../lib/widget-data";
import { rowsFor, TonightAndroid } from "./tonight-android";

const props: WidgetProps = {
  heading: "Tonight on your services",
  footer: "Checked by Sofo · 21:05",
  url: "sofo://",
  items: Array.from({ length: 6 }, (_, i) => ({ name: `Title ${i}`, line: "Netflix · 2024", badge: i % 2 ? "TR DUB" : null, url: `sofo://title/movie/t-${i}?edition=tr` })),
};

// Every clickable node with its URI, in tree order.
function uris(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== "object") return out;
  const n = node as { props?: { clickAction?: string; clickActionData?: { uri?: string } }; children?: unknown[] };
  if (n.props?.clickAction === "OPEN_URI" && n.props.clickActionData?.uri) out.push(n.props.clickActionData.uri);
  for (const c of n.children ?? []) uris(c, out);
  return out;
}
function texts(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== "object") return out;
  const n = node as { type?: string; props?: { text?: string }; children?: unknown[] };
  if (n.type === "TextWidget" && n.props?.text) out.push(n.props.text);
  for (const c of n.children ?? []) texts(c, out);
  return out;
}

describe("Android Tonight widget", () => {
  it("fits rows to the widget height", () => {
    expect([80, 110, 150, 200, 400].map(rowsFor)).toEqual([1, 1, 2, 3, 6]);
  });

  it("builds a native tree: the widget opens the app, each row opens its title", () => {
    const tree = buildWidgetTree(<TonightAndroid props={props} height={200} />);
    expect(uris(tree)).toEqual(["sofo://", "sofo://title/movie/t-0?edition=tr", "sofo://title/movie/t-1?edition=tr", "sofo://title/movie/t-2?edition=tr"]);
    const t = texts(tree);
    expect(t[0]).toBe("Tonight on your services");
    expect(t).toContain("TR DUB");
    expect(t.at(-1)).toBe("Checked by Sofo · 21:05");
  });

  it("empty state says to open the app", () => {
    const tree = buildWidgetTree(<TonightAndroid props={EMPTY_WIDGET} height={110} />);
    expect(texts(tree)).toEqual(["Tonight on Sofo", "Open Sofo to load tonight's picks"]);
    expect(uris(tree)).toEqual(["sofo://"]);
  });
});
