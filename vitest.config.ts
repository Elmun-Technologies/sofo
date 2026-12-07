import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

// Keep Vitest's default behavior; only add the tsconfig "@/*" path alias for module resolution.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  // mobile/ is a separate Expo project with its own toolchain.
  test: { exclude: [...configDefaults.exclude, "mobile/**"] },
});
