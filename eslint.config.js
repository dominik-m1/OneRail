import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const parentRestriction = {
  regex: '(^|/)\\.\\.(/|$)',
  message: 'Use @/ aliases instead of parent-directory imports.',
};
const privateFeatures = {
  auth: {
    regex: '^@/features/auth/(?!index$)',
    message: 'Use the public @/features/auth entry point.',
  },
  products: {
    regex: '^@/features/products/(?!ui$|index$)',
    message:
      'Use the public @/features/products or @/features/products/ui entry point.',
  },
};
function importRestrictions(...features) {
  return [
    'error',
    {
      patterns: [
        parentRestriction,
        ...features.map((feature) => privateFeatures[feature]),
      ],
    },
  ];
}

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { import: importPlugin },
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.json' } },
    },
    rules: {
      curly: ['error', 'all'],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      'import/no-duplicates': ['error', { 'prefer-inline': true }],
      'import/no-cycle': 'error',
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            ['parent', 'sibling', 'index'],
          ],
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'sort-imports': ['error', { ignoreDeclarationSort: true }],
      'no-restricted-imports': importRestrictions('auth', 'products'),
    },
  },
  {
    files: ['src/features/auth/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': importRestrictions('products') },
  },
  {
    files: ['src/features/products/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': importRestrictions('auth') },
  },
  {
    files: ['src/**/*.tsx'],
    extends: [
      jsxA11y.flatConfigs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
  },
]);
