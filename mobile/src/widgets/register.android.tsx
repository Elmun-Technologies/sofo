/**
 * Android: the launcher wakes this headless task when a Sofo widget is added, resized or due for an update.
 * It draws the last snapshot the app saved (never fetches, so it never shows unchecked data).
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { registerWidgetTaskHandler } from "react-native-android-widget";
import { EMPTY_WIDGET, type WidgetProps } from "../lib/widget-data";
import { TonightAndroid } from "./tonight-android";
import { WIDGET_SNAPSHOT_KEY } from "./tonight.android";

registerWidgetTaskHandler(async ({ widgetInfo, widgetAction, renderWidget }) => {
  if (widgetAction === "WIDGET_DELETED" || widgetAction === "WIDGET_CLICK") return;
  let props: WidgetProps = EMPTY_WIDGET;
  try {
    const raw = await AsyncStorage.getItem(WIDGET_SNAPSHOT_KEY);
    const parsed = raw ? (JSON.parse(raw) as WidgetProps) : null;
    if (parsed && Array.isArray(parsed.items) && typeof parsed.heading === "string") props = parsed;
  } catch {
    // Unreadable snapshot → empty state ("Open Sofo …").
  }
  renderWidget(<TonightAndroid props={props} height={widgetInfo.height} />);
});
