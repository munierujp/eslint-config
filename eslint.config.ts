import { defineConfig } from 'eslint/config'
import jsonc from 'eslint-plugin-jsonc'
import packageJson from 'eslint-plugin-package-json'
import yml from 'eslint-plugin-yml'
import { munieru } from './index.js'

export default defineConfig([
  { ignores: ['coverage/**'] },
  {
    files: [
      '**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}',
      'example/custom/*.{custom-js,custom-ts}'
    ],
    extends: munieru({
      ts: true,
      jsx: true,
      filesJs: ['example/custom/*.custom-js'],
      filesTs: ['example/custom/*.custom-ts']
    })
  },
  {
    files: ['index.d.ts'],
    rules: {
      // Allow the TSDoc tag used by the option declarations.
      'jsdoc/check-tag-names': ['warn', { typed: true, definedTags: ['defaultValue'] }]
    }
  },
  {
    files: ['**/*.json'],
    ignores: ['**/package-lock.json', 'tsconfig.json', '.github/renovate.json'],
    extends: [jsonc.configs['recommended-with-json']]
  },
  {
    files: ['**/*.jsonc', 'tsconfig.json', '.github/renovate.json'],
    extends: [jsonc.configs['recommended-with-jsonc']]
  },
  {
    ...packageJson.configs.recommended,
    files: ['package.json']
  },
  {
    files: ['**/*.{yml,yaml}'],
    extends: [yml.configs.recommended]
  }
])
