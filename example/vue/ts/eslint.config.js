import { munieru } from '@munierujp/eslint-config'
import tsParser from '@typescript-eslint/parser'
import { defineConfig } from 'eslint/config'
import vue from 'eslint-plugin-vue'

const vueFiles = ['**/*.vue']

export default defineConfig([
  ...munieru({ ts: true, filesTs: vueFiles }),
  {
    files: vueFiles,
    extends: [vue.configs['flat/recommended']],
    languageOptions: {
      parserOptions: { parser: tsParser }
    }
  }
])
