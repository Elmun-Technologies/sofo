/**
 * Android: the app saves the snapshot (the widget's headless task redraws from it when the launcher asks) and
 * redraws every placed widget now. Never throws: a widget must not break the app.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { requestWidgetUpdate } from "react-native-android-widget";
import type { WidgetProps } from "../lib/widget-data";
import { ANDROID_WIDGET_NAME, TonightAndroid } from "./tonight-android";

export const WIDGET_SNAPSHOT_KEY = "sofo.widget.tonight";

export function updateTonightWidget(props: WidgetProps) {
  void (async () => {
    await AsyncStorage.setItem(WIDGET_SNAPSHOT_KEY, JSON.stringify(props));
    await requestWidgetUpdate({ widgetName: ANDROID_WIDGET_NAME, renderWidget: (info) => <TonightAndroid props={props} height={info.height} /> });
  })().catch(() => undefined);
}
