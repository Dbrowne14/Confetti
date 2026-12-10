import { defineConfig } from "vitest/config";

// Pure logic only: no DOM, no React, no Next.js.
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
