// Minimal `react-native` for unit tests of the Android widget tree (vitest runs in Node, no native modules).
export const Platform = { OS: "android", select: (o: Record<string, unknown>) => o.android ?? o.default };
export const NativeModules = { AndroidWidget: {} };
export const TurboModuleRegistry = { getEnforcing: () => ({}), get: () => null };
export const AppRegistry = { registerHeadlessTask: () => undefined, registerComponent: () => undefined };
export const Image = { resolveAssetSource: (x: unknown) => ({ uri: String(x) }) };
export const processColor = (c: unknown) => c;
export const StyleSheet = { create: <T,>(s: T) => s };
export const View = "View";
export const Pressable = "Pressable";
export const Text = "Text";
export default { Platform, NativeModules, TurboModuleRegistry, AppRegistry, Image, processColor, StyleSheet };
