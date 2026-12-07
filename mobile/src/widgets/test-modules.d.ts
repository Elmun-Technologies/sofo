// Unit tests only: vitest aliases this to react-native-android-widget/src/api/build-widget-tree.ts.
declare module "react-native-android-widget/build-widget-tree" {
  export function buildWidgetTree(jsxTree: React.JSX.Element): unknown;
}
