import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Pure logic only (validation, formatting). No DOM, no Next.js runtime.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
