// @ts-check

import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import { defineConfig } from 'eslint/config'
import jsdoc from 'eslint-plugin-jsdoc'
import sonarjs from 'eslint-plugin-sonarjs'
import tsdoc from 'eslint-plugin-tsdoc'
import unicorn from 'eslint-plugin-unicorn'
import { neostandard } from 'neostandard'

// Keep the function contexts used by eslint-plugin-jsdoc when filtering comments.
const functions = 'ArrowFunctionExpression, FunctionDeclaration, FunctionExpression, TSDeclareFunction'
const functionContext = `:matches(${functions})`
// TSDoc inherits both parameter and return documentation from the referenced declaration.
const ownDocs = String.raw`JsdocBlock:not([description=/^\s*\{@inheritDoc\b/])`
// The JSDoc parser treats a leading {@link ...} as a braced return type.
const withoutReturnLink = String.raw`JsdocBlock:not(:has(JsdocTag[tag="returns"][rawType=/^@link\b/]))`

/**
 * @param {import('./index.d.ts').Options} [options] - Options for file matching, TypeScript, and JSX support.
 * @returns {import('eslint').Linter.Config[]} A flat config array to combine with the project's ESLint configuration.
 */
export function munieru ({ filesJs = [], filesTs = [], ts = false, jsx = false } = {}) {
  const jsFiles = ['**/*.{js,mjs,cjs}', ...(jsx ? ['**/*.jsx'] : []), ...filesJs]
  const tsFiles = ts
    ? ['**/*.{ts,mts,cts}', ...(jsx ? ['**/*.tsx'] : []), ...filesTs]
    : []

  return defineConfig([
    {
      name: '@munierujp/eslint-config/base',
      files: [...jsFiles, ...tsFiles],
      extends: [
        ...neostandard({ ts, files: filesJs, filesTs: tsFiles, noJsx: !jsx }),
        comments.recommended,
        sonarjs.configs.recommended,
        unicorn.configs.recommended
      ],
      // Override neostandard's ES2022 setting to allow the latest syntax ESLint supports.
      languageOptions: { ecmaVersion: 'latest' },
      rules: {
        // Reviewed the Unicorn rule overrides through v80.
        // Filename casing depends on the contents, such as lower camel case for functions and upper camel case for classes.
        'unicorn/filename-case': 'off',
        // Allow Array.prototype.forEach() when it suits the iteration.
        'unicorn/no-for-each': 'off',
        // Allow explicit undefined values.
        'unicorn/no-useless-undefined': 'off',
        // Allow numeric separators such as 1_000 where they improve readability.
        'unicorn/numeric-separators-style': 'off',
        // Allow different DOM lookup methods depending on the selector.
        'unicorn/prefer-query-selector': 'off',
        // Allow Array.from() where it makes sense.
        'unicorn/prefer-spread': 'off',
        // Allow common abbreviations to keep names concise.
        'unicorn/name-replacements': 'off',
        // Allow short block comments and JSDoc on a single line.
        'unicorn/single-line-block-comment-style': 'off',
        // Allow the leading asterisks commonly used in JSDoc and TSDoc.
        'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
        // Use braces around switch cases only when needed.
        'unicorn/switch-case-braces': ['error', 'avoid'],
        // Allow repeated string literals when a shared constant would add little value.
        'sonarjs/no-duplicate-string': 'off'
      }
    },
    {
      name: '@munierujp/eslint-config/jsdoc',
      files: jsFiles,
      extends: [jsdoc.configs['flat/recommended']]
    },
    ...(ts
      ? [{
          name: '@munierujp/eslint-config/tsdoc',
          files: tsFiles,
          extends: [jsdoc.configs['flat/recommended-tsdoc']],
          plugins: { tsdoc },
          // In "@internal @virtual" the second modifier is not a JSDoc namepath.
          settings: { jsdoc: { structuredTags: { internal: { name: 'text' } } } },
          rules: /** @satisfies {import('eslint').Linter.RulesRecord} */ ({
            // Let TSDoc validate tag names, inline syntax and grouped modifiers.
            'tsdoc/syntax': 'warn',
            'jsdoc/check-tag-names': 'off',
            'jsdoc/escape-inline-tags': 'off',
            'jsdoc/empty-tags': 'off',
            'jsdoc/tag-lines': 'off',
            // TSDoc rejects dotted @param names such as options.name.
            'jsdoc/check-param-names': ['warn', { checkDestructured: false }],
            'jsdoc/require-param': ['warn', {
              checkDestructured: false,
              contexts: [{ context: functionContext, comment: ownDocs }]
            }],
            'jsdoc/require-returns': ['warn', {
              contexts: [{ context: functionContext, comment: ownDocs }]
            }],
            'jsdoc/require-returns-description': ['warn', {
              contexts: [{ context: functionContext, comment: withoutReturnLink }]
            }],
            'jsdoc/no-types': ['warn', {
              contexts: [{ context: `:matches(${functions}, ClassDeclaration, TSMethodSignature)`, comment: withoutReturnLink }]
            }]
          })
        }]
      : []),
    {
      name: '@munierujp/eslint-config/commonjs',
      files: [ts ? '**/*.{cjs,cts}' : '**/*.cjs'],
      // Override neostandard's module setting to parse these files as CommonJS.
      languageOptions: { sourceType: 'commonjs' },
      rules: {
        // Allow CommonJS files to keep using CommonJS syntax.
        'unicorn/prefer-module': 'off'
      }
    }
  ])
}
