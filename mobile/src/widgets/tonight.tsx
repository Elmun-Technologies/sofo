/**
 * Android and web: no home-screen widget yet (expo-widgets' Android support cannot open the app on tap).
 * Same API as `tonight.ios.tsx`, so callers need no platform checks.
 */
import type { WidgetProps } from "../lib/widget-data";

export function updateTonightWidget(_props: WidgetProps) {}
