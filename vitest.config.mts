import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@rules": path.resolve(__dirname, "packages/rules"),
      "server-only": path.resolve(__dirname, "test/server-only.ts"),
    },
  },
  test: { include: ["packages/**/*.test.ts", "src/**/*.test.ts", "test/**/*.test.ts"], testTimeout: 60000, hookTimeout: 120000 },
});
