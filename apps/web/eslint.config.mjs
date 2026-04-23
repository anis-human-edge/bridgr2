import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const noInlineHexRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow inline hex colour values in JSX. Use CSS variables from globals.css.",
    },
    messages: {
      noHex: "Inline hex colour '{{value}}' is not allowed. Use a CSS variable from globals.css or a Tailwind token instead.",
    },
    schema: [],
  },
  create(context) {
    return {
      Literal(node) {
        if (typeof node.value !== "string") return;
        if (/^#[0-9a-fA-F]{3,8}$/.test(node.value)) {
          context.report({ node, messageId: "noHex", data: { value: node.value } });
        }
      },
      TemplateLiteral(node) {
        for (const quasi of node.quasis) {
          if (/#[0-9a-fA-F]{3,8}/.test(quasi.value.raw)) {
            context.report({
              node: quasi,
              messageId: "noHex",
              data: { value: quasi.value.raw.match(/#[0-9a-fA-F]{3,8}/)[0] },
            });
          }
        }
      },
    };
  },
};

const bridgrPlugin = {
  rules: {
    "no-inline-hex": noInlineHexRule,
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    plugins: {
      bridgr: bridgrPlugin,
    },
    rules: {
      "bridgr/no-inline-hex": "error",
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    files: ["emails/**/*.tsx", "emails/**/*.ts", "app/print/**/*.tsx"],
    rules: {
      "bridgr/no-inline-hex": "off",
    },
  },
]);

export default eslintConfig;
