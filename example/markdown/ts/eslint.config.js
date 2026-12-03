import markdown from '@eslint/markdown'
import { munieru } from '@munierujp/eslint-config'
import tsParser from '@typescript-eslint/parser'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  ...munieru({ ts: true }),
  markdown.configs.processor,
  {
    // neostandard skips code blocks, so set the parser for virtual TypeScript files explicitly.
    files: ['**/*.md/*.ts'],
    languageOptions: { parser: tsParser }
  }
])
