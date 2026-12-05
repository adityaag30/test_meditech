import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

// `next/core-web-vitals` enables only ~6 jsx-a11y rules, and none of the ones that
// catch an interactive control built from a <div>/<span> + onClick — invisible to the
// accessibility tree and unreachable by keyboard. CLAUDE.md treats that as a real
// defect and states that jsx-a11y "ships with Next.js's lint preset"; without the
// block below that claim is not true, so the rule reads as enforced while nothing
// enforces it. The recommended set is enabled here and the load-bearing rules are
// raised to errors.
const eslintConfig = [
  ...compat.extends(
    "next/core-web-vitals",
    "next/typescript",
    "plugin:jsx-a11y/recommended",
  ),
  {
    rules: {
      "jsx-a11y/click-events-have-key-events": "error",
      "jsx-a11y/no-static-element-interactions": "error",
      "jsx-a11y/no-noninteractive-element-interactions": "error",
      "jsx-a11y/interactive-supports-focus": "error",
      "jsx-a11y/label-has-associated-control": "error",
      "jsx-a11y/anchor-is-valid": "error",
      "jsx-a11y/alt-text": "error",
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/role-has-required-aria-props": "error",
    },
  },
];

export default eslintConfig;
