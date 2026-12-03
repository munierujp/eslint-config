import markdown from '@eslint/markdown'
import { munieru } from '@munierujp/eslint-config'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  ...munieru(),
  markdown.configs.processor
])
