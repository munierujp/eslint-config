import { munieru } from '@munierujp/eslint-config'
import html from 'eslint-plugin-html'

const htmlFiles = ['**/*.html']

export default [
  ...munieru({ filesJs: htmlFiles }),
  {
    files: htmlFiles,
    plugins: { html }
  }
]
