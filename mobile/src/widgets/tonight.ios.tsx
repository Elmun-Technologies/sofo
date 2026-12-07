/**
 * iOS home-screen widget "Tonight on Sofo" (expo-widgets, SwiftUI). The app writes a snapshot each time the
 * Tonight answer loads live (`updateTonightWidget`); the widget never fetches by itself, so it shows exactly what
 * the app last checked, with the time. Tapping a row opens that title (`sofo://title/…`), the rest opens the app.
 *
 * The `'widget'` function is serialised into the widget extension: it may use only its props, its environment
 * and the SwiftUI globals — no imports, no outer constants.
 */
import { HStack, Link, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { containerBackground, font, foregroundStyle, lineLimit, padding, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import type { WidgetProps } from "../lib/widget-data";

function TonightLayout(props: WidgetProps, env: WidgetEnvironment) {
  "widget";
  const family = env.widgetFamily ?? "systemMedium";
  const max = family === "systemSmall" ? 1 : family === "systemLarge" ? 6 : 3;
  const items = props.items.slice(0, max);
  return (
    <VStack alignment="leading" spacing={6} modifiers={[containerBackground("#0A0B0D", "widget"), widgetURL(props.url)]}>
      <HStack spacing={6}>
        <Text modifiers={[font({ size: 13, weight: "heavy" }), foregroundStyle("#FF8A5C"), lineLimit(1)]}>{props.heading}</Text>
        <Spacer />
      </HStack>
      {items.length === 0 ? (
        <Text modifiers={[font({ size: 13 }), foregroundStyle("#B6BAC4"), lineLimit(3)]}>{props.footer}</Text>
      ) : (
        items.map((item) => (
          <Link key={item.url} destination={item.url}>
            <VStack alignment="leading" spacing={1}>
              <HStack spacing={6}>
                <Text modifiers={[font({ size: 15, weight: "bold" }), foregroundStyle("#FFFFFF"), lineLimit(1)]}>{item.name}</Text>
                <Spacer />
                {item.badge ? (
                  <Text modifiers={[font({ size: 10, weight: "heavy" }), foregroundStyle("#7FB0FF"), lineLimit(1)]}>{item.badge}</Text>
                ) : (
                  <Spacer />
                )}
              </HStack>
              <Text modifiers={[font({ size: 12 }), foregroundStyle("#959BA7"), lineLimit(1)]}>{item.line}</Text>
            </VStack>
          </Link>
        ))
      )}
      <Spacer />
      {items.length > 0 ? (
        <Text modifiers={[font({ size: 10 }), foregroundStyle("#959BA7"), lineLimit(1), padding({ top: 2 })]}>{props.footer}</Text>
      ) : null}
    </VStack>
  );
}

const TonightWidget = createWidget<WidgetProps>("SofoTonight", TonightLayout, {
  heading: "Tonight on Sofo",
  items: [],
  footer: "Open Sofo to load tonight's picks",
  url: "sofo://",
});

/** Writes the snapshot the widget shows. Never throws: a widget must not break the app. */
export function updateTonightWidget(props: WidgetProps) {
  try {
    TonightWidget.updateSnapshot(props);
  } catch {
    // No widget extension in this build (Expo Go, simulator without the target) — nothing to update.
  }
}
