import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Pure logic only (src/lib) plus the Android widget tree (src/widgets, built by the widget library's own
// TypeScript source against a `react-native` stub): screens are checked with tsc, expo lint and the web export.
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: here("./src/") },
      { find: /^react-native-android-widget$/, replacement: here("./node_modules/react-native-android-widget/src/index.ts") },
      { find: /^react-native-android-widget\/build-widget-tree$/, replacement: here("./node_modules/react-native-android-widget/src/api/build-widget-tree.ts") },
      { find: /^react-native$/, replacement: here("./src/widgets/rn-stub.test-helper.ts") },
    ],
  },
  test: { include: ["src/lib/**/*.test.ts", "src/widgets/**/*.test.tsx"], environment: "node" },
});
