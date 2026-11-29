import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  pack: {
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    exports: true,
    publint: true,
    attw: true,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      reporter: ['text', 'lcov'],
    },
  },
  fmt: {
    singleQuote: true,
  },
  lint: {
    jsPlugins: [
      { name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
      { name: '@stylistic', specifier: '@stylistic/eslint-plugin' },
    ],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      curly: ['error', 'all'],
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
        { blankLine: 'always', prev: 'directive', next: '*' },
        { blankLine: 'always', prev: ['block-like', 'multiline-expression'], next: '*' },
        { blankLine: 'always', prev: '*', next: ['block-like', 'multiline-expression'] },
        { blankLine: 'always', prev: 'import', next: '*' },
        { blankLine: 'any', prev: 'import', next: 'import' },
      ],
    },
    options: { typeAware: true, typeCheck: true },
  },
});
