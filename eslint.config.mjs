import js from "@eslint/js";
import tseslint from "typescript-eslint";
import remotion from "@remotion/eslint-plugin";

export default [
  { ignores: ["node_modules/**", "build/**", "out/**", "tools/**", ".remotion/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: remotion.flatPlugin.plugins,
    rules: {
      ...remotion.flatPlugin.rules,
      "no-restricted-globals": [
        "error",
        { name: "setTimeout", message: "Timers break deterministic rendering: use frame-based logic." },
        { name: "setInterval", message: "Timers break deterministic rendering: use frame-based logic." },
        { name: "requestAnimationFrame", message: "Use useCurrentFrame()." },
      ],
      "no-restricted-properties": [
        "error",
        { object: "Math", property: "random", message: "Use random('seed') from remotion (deterministic)." },
      ],
    },
  },
];
