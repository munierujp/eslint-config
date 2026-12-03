import { munieru } from '@munierujp/eslint-config'
import { defineConfig } from 'eslint/config'
import vue from 'eslint-plugin-vue'

const vueFiles = ['**/*.vue']

export default defineConfig([
  ...munieru({ filesJs: vueFiles }),
  {
    files: vueFiles,
    extends: [vue.configs['flat/recommended']]
  }
])
