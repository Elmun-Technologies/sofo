"use no memo"; // widget components are called as plain functions (no hooks, no React Compiler)

/**
 * Android home-screen widget "Tonight on Sofo" (react-native-android-widget, drawn as native RemoteViews).
 * Same data and rules as the iOS widget: what the app last checked, with the time; a row opens the title
 * (`sofo://title/…` → `+native-intent`), the rest of the widget opens the app.
 */
import { FlexWidget, TextWidget } from "react-native-android-widget";
import type { WidgetProps } from "../lib/widget-data";

export const ANDROID_WIDGET_NAME = "SofoTonight";

/** Rows that fit: ~44 dp each under a ~56 dp header and footer. */
export function rowsFor(heightDp: number) {
  return Math.max(1, Math.min(6, Math.floor((heightDp - 56) / 44)));
}

export function TonightAndroid({ props, height }: { props: WidgetProps; height: number }) {
  const items = props.items.slice(0, rowsFor(height));
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: props.url }}
      style={{ height: "match_parent", width: "match_parent", flexDirection: "column", backgroundColor: "#0A0B0D", borderRadius: 22, padding: 14 }}
    >
      <TextWidget text={props.heading} maxLines={1} truncate="END" style={{ fontSize: 13, fontWeight: "800", color: "#FF8A5C" }} />
      {items.length === 0 ? (
        <TextWidget text={props.footer} maxLines={3} style={{ fontSize: 13, color: "#B6BAC4", marginTop: 8 }} />
      ) : (
        items.map((item) => (
          <FlexWidget
            key={item.url}
            clickAction="OPEN_URI"
            clickActionData={{ uri: item.url }}
            style={{ width: "match_parent", flexDirection: "column", marginTop: 8 }}
          >
            <FlexWidget style={{ width: "match_parent", flexDirection: "row", alignItems: "center" }}>
              <FlexWidget style={{ flex: 1 }}>
                <TextWidget text={item.name} maxLines={1} truncate="END" style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }} />
              </FlexWidget>
              {item.badge ? <TextWidget text={item.badge} maxLines={1} style={{ fontSize: 10, fontWeight: "800", color: "#7FB0FF", marginLeft: 6 }} /> : null}
            </FlexWidget>
            <TextWidget text={item.line} maxLines={1} truncate="END" style={{ fontSize: 12, color: "#959BA7" }} />
          </FlexWidget>
        ))
      )}
      <FlexWidget style={{ flex: 1 }} />
      {items.length > 0 ? <TextWidget text={props.footer} maxLines={1} truncate="END" style={{ fontSize: 10, color: "#959BA7" }} /> : null}
    </FlexWidget>
  );
}
