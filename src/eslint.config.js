// Coding guide 1.4 (docs/07-coding-guide).
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { blockKindCompare } from './eslint-rules/block-kind-compare.js';

const configFiles = ['**/*.config.{js,ts,cjs,mjs}', '**/.dependency-cruiser.cjs'];

// Tool config files use a default export; the rule is turned off for them below.
export default tseslint.config(
  {
    ignores: [
      '**/node_modules/',
      '**/dist/',
      '**/coverage/',
      '**/coverage-e2e/',
      '**/coverage-e2e-raw/',
      '**/test-results/',
      '**/playwright-report/',
      'packages/fonts/assets/',
      // Built by skills/ariadne-nsd/scripts/build.mjs.
      'skills/*/plugin/skills/*/scripts/',
      // The promo video's recording script (apps/web/promo/README.md): not part of the app or its checks.
      'apps/web/promo/',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Coding guide 4: `type` by default, `ReadonlyArray<T>` for model fields.
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/array-type': ['error', { default: 'array', readonly: 'generic' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      eqeqeq: 'error',
      'no-console': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportDefaultDeclaration',
          message: 'Use named exports only (coding guide 3.2).',
        },
      ],
    },
  },
  {
    files: ['packages/editor/**/*.{ts,tsx}', 'apps/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    // QA-13 (coding guide 8): screen text comes from a message catalog. Words written right in
    // the JSX (text, or a title · aria-label · placeholder · alt attribute) are not translated.
    // Text that is never translated (a product name, file extensions) goes in a named constant.
    files: ['packages/editor/src/**/*.tsx', 'apps/**/src/**/*.tsx'],
    ignores: ['**/*.test.tsx', '**/test-support.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportDefaultDeclaration',
          message: 'Use named exports only (coding guide 3.2).',
        },
        {
          selector: 'JSXText[value=/[A-Za-z0-9가-힣]/]',
          message: 'Screen text comes from a message catalog (coding guide 8, QA-13).',
        },
        {
          selector: 'JSXElement > JSXExpressionContainer > Literal[value=/[A-Za-z0-9가-힣]/]',
          message: 'Screen text comes from a message catalog (coding guide 8, QA-13).',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(title|aria-label|placeholder|alt)$/] > Literal[value=/[A-Za-z0-9가-힣]/]',
          message: 'Screen text comes from a message catalog (coding guide 8, QA-13).',
        },
      ],
    },
  },
  {
    // ADR-0055: outside the block kind table, the drawing and the format modules, a block's kind is
    // compared with one kind that has a feature of its own, never with two or with a plain kind.
    files: ['packages/*/src/**/*.{ts,tsx}', 'apps/*/src/**/*.{ts,tsx}'],
    ignores: [
      '**/*.test.{ts,tsx}',
      '**/*.bench.ts',
      '**/*test-support*',
      '**/test-setup.ts',
      '**/testing.ts',
      '**/testing/**',
      // The fixtures and expected values of the table tests of the interaction rules.
      'packages/editor/src/rules/**',
      '**/legacy/**',
      '**/scripts/**',
      '**/e2e/**',
    ],
    plugins: { ariadne: { rules: { 'block-kind-compare': blockKindCompare } } },
    rules: { 'ariadne/block-kind-compare': 'error' },
  },
  {
    // `doc-shots` prints what it took. Turned off here and not with disable comments, because
    // Obsidian's community plugin review reads the whole repository and rejects those comments.
    files: ['**/*.test.{ts,tsx}', '**/*.bench.ts', '**/e2e/**', '**/doc-shots/**', '**/scripts/**'],
    rules: { 'no-console': 'off' },
  },
  {
    // The developer console is the only log an Obsidian plugin has. Allowed here and not with a
    // disable comment, because Obsidian's community plugin review rejects those for `no-console`.
    files: ['apps/obsidian/src/**/*.ts'],
    rules: { 'no-console': ['error', { allow: ['warn'] }] },
  },
  {
    // Tool config files must use a default export.
    files: configFiles,
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    files: ['**/*.{js,cjs,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
);
