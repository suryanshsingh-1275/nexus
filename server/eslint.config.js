{
  "root": true,
  "plugins": ["@eslint/js", "typescript-eslint"],
  "files": ["src/**/*.ts"],
  "languageOptions": {
    "parserOptions": {
      "project": "tsconfig.json",
      "sourceType": "module"
    }
  },
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unused-vars": "warn",
    "@typescript-eslint/strict-boolean-expressions": "off",
    "no-console": "warn"
  },
  "ignores": ["node_modules", "dist", "prisma/migrations"]
}
