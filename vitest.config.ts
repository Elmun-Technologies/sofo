import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Keep Vitest's default behavior; only add the tsconfig "@/*" path alias for module resolution.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
});
