import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  ...tseslint.configs.recommended,
  {
    rules: {
      // Shared code must stay platform-neutral: no UI frameworks, no
      // platform-specific Supabase clients.
      "no-restricted-imports": [
        "error",
        {
          paths: ["react", "react-dom", "react-native", "next", "@supabase/ssr"],
          patterns: ["next/*", "expo*", "react-native*", "@/*"],
        },
      ],
    },
  },
]);
