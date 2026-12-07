import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Pure logic only (src/lib): screens are checked with tsc, expo lint and the web export.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["src/lib/**/*.test.ts"], environment: "node" },
});
