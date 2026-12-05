import {defineConfig} from "vitest/config";

// Only the project's own tests: tools/ and .agents/ hold third-party code with their own suites.
export default defineConfig({test: {include: ["src/**/*.test.ts"]}});
