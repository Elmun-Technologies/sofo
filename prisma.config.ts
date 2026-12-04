/**
 * Prisma 7 config: schema location plus the SQLite connection for CLI-side commands (migrate diff).
 * Runtime never uses this — lib/db.ts connects through driver adapters (D1 binding or a file).
 */
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url: "file:./prisma/dev-cli.db" },
});
