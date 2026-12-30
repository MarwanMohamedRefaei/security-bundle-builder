import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    // Features stay independent; shared code belongs in components, state or lib.
    files: ['src/features/builder/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['@/features/review/**'] }] },
  },
  {
    files: ['src/features/review/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['@/features/builder/**'] }] },
  },
  // Last, so formatting is left to Prettier.
  prettier,
]);
