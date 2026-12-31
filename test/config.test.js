import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import path from 'node:path'
import test from 'node:test'
import { ESLint } from 'eslint'
import { munieru } from '@munierujp/eslint-config'

test('exposes munieru as a named export for CommonJS consumers', () => {
  const config = createRequire(import.meta.url)('@munierujp/eslint-config')
  assert.deepEqual(Object.keys(config), ['munieru'])
  assert.equal(config.munieru, munieru)
})

const createLinter = (overrideConfig = munieru()) => new ESLint({
  overrideConfigFile: true,
  overrideConfig
})

/**
 * @param {ESLint} linter - The configured linter.
 * @param {string} source - The source to lint.
 * @param {string} filePath - The file path used to select configs.
 * @returns {Promise<import('eslint').ESLint.LintResult>} The lint result.
 */
const lint = async (linter, source, filePath) => {
  const [result] = await linter.lintText(source, { filePath })
  assert.ok(result, `ESLint did not return a result for ${filePath}`)
  assert.equal(result.fatalErrorCount, 0, JSON.stringify(result.messages))
  return result
}

/**
 * @param {import('eslint').ESLint.LintResult} result - The lint result.
 * @returns {(string | null)[]} The reported rule IDs.
 */
const ruleIds = result => result.messages.map(message => message.ruleId)

const documentedTypeScript = `/**
 * Converts a value to a number.
 * @param value - The value to convert.
 * @returns The converted value.
 * @throws When the value is empty.
 */
export function toNumber (value: string): number {
  if (value === '') {
    throw new Error('The value is empty')
  }
  return Number(value)
}
`

const samples = {
  js: "console.log('Hello')\n",
  mjs: "console.log('Hello')\n",
  cjs: "module.exports = 'Hello'\n",
  ts: "const message: string = 'Hello'\nconsole.log(message)\n",
  mts: "const message: string = 'Hello'\nconsole.log(message)\n",
  cts: "const message: string = 'Hello'\nmodule.exports = message\n",
  jsx: 'const element = <div />\nconsole.log(element)\n',
  tsx: "const message: string = 'Hello'\nconst element = <div>{message}</div>\nconsole.log(element)\n"
}

for (const ts of [false, true]) {
  for (const jsx of [false, true]) {
    test(`checks the standard file extensions with ts=${ts} and jsx=${jsx}`, async () => {
      const options = ts || jsx ? { ts, jsx } : undefined
      const config = createLinter(munieru(options))
      const enabled = new Set([
        'js', 'mjs', 'cjs',
        ...(ts ? ['ts', 'mts', 'cts'] : []),
        ...(jsx ? ['jsx'] : []),
        ...(ts && jsx ? ['tsx'] : [])
      ])

      for (const [extension, source] of Object.entries(samples)) {
        const filename = `sample.${extension}`
        if (enabled.has(extension)) {
          const valid = await lint(config, source, filename)
          assert.deepEqual(valid.messages, [])
          const invalid = await lint(config, 'const unused = 1\n', filename)
          const unusedVars = ['ts', 'mts', 'cts', 'tsx'].includes(extension)
            ? '@typescript-eslint/no-unused-vars'
            : 'no-unused-vars'
          assert.ok(ruleIds(invalid).includes(unusedVars))
        } else {
          assert.equal(await config.calculateConfigForFile(filename), undefined)
        }
      }
    })
  }
}

const exampleConfigs = {
  js: 'js',
  jsx: 'js',
  ts: 'ts',
  tsx: 'ts',
  html: 'js',
  'markdown/js': 'js',
  'markdown/ts': 'js',
  'vue/js': 'js',
  'vue/ts': 'js'
}

for (const [name, extension] of Object.entries(exampleConfigs)) {
  test(`loads and lints the ${name} example with its own config`, async () => {
    const eslint = new ESLint()
    const directory = `example/${name}`
    const configPath = path.resolve(directory, `eslint.config.${extension}`)
    const results = await eslint.lintFiles(directory)
    assert.ok(results.length > 1)
    assert.ok(results.some(result => result.filePath === configPath))
    for (const result of results) {
      assert.equal(await eslint.findConfigFile(result.filePath), configPath)
      assert.deepEqual(result.messages, [])
    }
  })
}

const markdownScripts = {
  js: "console.log(parseFloat('1'))",
  ts: "const value: number = parseFloat('1')\nconsole.log(value)"
}

for (const [language, script] of Object.entries(markdownScripts)) {
  test(`reports ${language} code block violations on Markdown lines`, async () => {
    const eslint = new ESLint()
    const source = [
      '# Code blocks',
      '',
      '```' + language,
      script,
      '```',
      '',
      '```text',
      script,
      '```',
      ''
    ].join('\n')
    const result = await lint(eslint, source, `example/markdown/${language}/example.md`)
    const lines = result.messages
      .filter(message => message.ruleId === 'unicorn/prefer-number-properties')
      .map(message => message.line)
    assert.deepEqual(lines, [4])
  })
}

/** @type {Record<string, [script: string, unusedVarsRule: string]>} */
const vueScripts = {
  js: ['<script setup>\nconst unused = 1', 'no-unused-vars'],
  ts: ['<script setup lang="ts">\nconst unused: number = 1', '@typescript-eslint/no-unused-vars']
}

for (const [language, [script, unusedVarsRule]] of Object.entries(vueScripts)) {
  test(`applies script and template rules to the vue/${language} example`, async () => {
    const eslint = new ESLint()
    const source = `<template>
  <div v-for="item in [1, 2]">{{ item }}</div>
</template>

${script}
</script>
`
    const result = await lint(eslint, source, `example/vue/${language}/HelloMessage.vue`)
    const ids = ruleIds(result)
    assert.ok(ids.includes(unusedVarsRule))
    assert.ok(ids.includes('vue/require-v-for-key'))
  })
}

test('accepts syntax newer than ES2022', async () => {
  const result = await lint(createLinter(), 'const pattern = /[a&&b]/v\nconsole.log(pattern)\n', 'sample.js')
  assert.deepEqual(result.messages, [])
})

test('validates JSDoc in JavaScript without running TSDoc rules', async () => {
  const result = await lint(createLinter(), '/** @type {string} */\nconst message = 1\nconsole.log(message)\n', 'sample.js')
  assert.deepEqual(result.messages, [])
  const invalid = await lint(createLinter(), '/** @type {UnknownType} */\nconst message = 1\nconsole.log(message)\n', 'sample.js')
  assert.ok(ruleIds(invalid).includes('jsdoc/no-undefined-types'))
  const missingType = await lint(createLinter(), '/** @throws When parsing fails. */\nexport const parse = () => {}\n', 'sample.js')
  assert.ok(ruleIds(missingType).includes('jsdoc/require-throws-type'))
})

test('accepts TSDoc throws descriptions without JSDoc type annotations', async () => {
  const result = await lint(createLinter(munieru({ ts: true })), documentedTypeScript, 'sample.ts')
  assert.deepEqual(result.messages, [])
})

test('accepts @defaultValue only in TSDoc and still reports misspelled tags', async () => {
  const linter = createLinter(munieru({ ts: true }))
  const source = `export interface Options {
  /** @defaultValue false */
  jsx?: boolean
}
`
  for (const filePath of ['options.ts', 'options.d.ts']) {
    const valid = await lint(linter, source, filePath)
    assert.deepEqual(valid.messages, [])
    const invalid = await lint(linter, source.replace('@defaultValue', '@defaultVaule'), filePath)
    assert.ok(invalid.messages.some(message => message.ruleId === 'tsdoc/syntax' && message.severity === 1))
  }
  const js = await lint(linter, '/** @defaultValue false */\nexport const isEnabled = false\n', 'options.js')
  assert.ok(ruleIds(js).includes('jsdoc/check-tag-names'))
})

test('accepts grouped TSDoc modifiers, block spacing and decorators in code examples', async () => {
  const linter = createLinter(munieru({ ts: true }))
  const source = `/**
 * A service.
 *
 * @remarks
 * \`\`\`ts
 * @injectable()
 * class Service {}
 * \`\`\`
 *
 * @public @sealed
 */
export interface Service {
  /** @readonly */
  name: string
  /** @internal @virtual */
  run(): void
  /** @override */
  stop(): void
}
`
  for (const filePath of ['service.ts', 'service.d.ts']) {
    const result = await lint(linter, source, filePath)
    assert.deepEqual(result.messages, [])
  }
})

test('accepts JSX pragmas recognized by the TSDoc parser', async () => {
  const linter = createLinter(munieru({ ts: true, jsx: true }))
  for (const pragmas of ['@jsxRuntime automatic\n * @jsxImportSource preact', '@jsx h\n * @jsxFrag Fragment']) {
    const result = await lint(linter, `/**\n * ${pragmas}\n */\nexport const view = <div />\n`, 'view.tsx')
    assert.deepEqual(result.messages, [])
  }
})

test('accepts TSDoc type parameters, destructuring and linked return descriptions', async () => {
  const linter = createLinter(munieru({ ts: true }))
  const source = `/**
 * @typeParam T - The wrapped type.
 * @param options - The wrapper.
 * @returns {@link Wrapper}
 */
export function unwrap<T> ({ value }: Wrapper<T>): T {
  return value
}
`
  const result = await lint(linter, source, 'sample.ts')
  assert.deepEqual(result.messages, [])
})

test('requires parameter and return docs unless inherited with TSDoc', async () => {
  const linter = createLinter(munieru({ ts: true }))
  const fn = 'export function copy (value: string): string {\n  return value\n}\n'
  const inherited = await lint(linter, '/** {@inheritDoc original} */\n' + fn, 'sample.ts')
  assert.deepEqual(inherited.messages, [])
  const missing = await lint(linter, '/** See {@link original}. */\n' + fn, 'sample.ts')
  assert.ok(ruleIds(missing).includes('jsdoc/require-param'))
  assert.ok(ruleIds(missing).includes('jsdoc/require-returns'))
  const invalid = await lint(linter, '/**\n * @param other - Input.\n * @returns\n */\n' + fn, 'sample.ts')
  assert.ok(ruleIds(invalid).includes('jsdoc/check-param-names'))
  assert.ok(ruleIds(invalid).includes('jsdoc/require-returns-description'))
  const typed = await lint(linter, '/**\n * @param value - Input.\n * @returns {string} Output.\n */\n' + fn, 'sample.ts')
  assert.ok(ruleIds(typed).includes('jsdoc/no-types'))
})

test('validates TypeScript documentation with TSDoc', async () => {
  const result = await lint(createLinter(munieru({ ts: true })), '/** @notATsdocTag */\nexport const message = 1\n', 'sample.ts')
  assert.ok(ruleIds(result).includes('tsdoc/syntax'))
})

test('checks directive comments and reports unused disables', async () => {
  const linter = createLinter()
  const unlimited = await lint(linter, '/* eslint-disable */\nconsole.log(1)\n', 'sample.js')
  assert.ok(ruleIds(unlimited).includes('@eslint-community/eslint-comments/no-unlimited-disable'))
  const unused = await lint(linter, '// eslint-disable-next-line no-debugger\nconsole.log(1)\n', 'sample.js')
  assert.ok(unused.messages.some(message => message.message.includes('Unused eslint-disable') && message.severity === 1))
})

test('enables Unicorn and SonarJS checks', async () => {
  const linter = createLinter()
  const unicorn = await lint(linter, 'console.log(parseFloat("10"))\n', 'sample.js')
  assert.ok(ruleIds(unicorn).includes('unicorn/prefer-number-properties'))
  const sonar = await lint(linter, 'if (process.argv[2]) { console.log(1) } else { console.log(1) }\n', 'sample.js')
  assert.ok(ruleIds(sonar).includes('sonarjs/no-all-duplicated-branches'))
})

test('allows imports without enforcing ordering or multiline formatting', async () => {
  const linter = createLinter()
  const result = await lint(linter, "import { z, a } from 'z'\nimport b from 'a'\nconsole.log(z, a, b)\n", 'sample.js')
  assert.deepEqual(result.messages, [])
})

test('accepts CommonJS exports and requires', async () => {
  for (const extension of ['cjs', 'cts']) {
    const linter = createLinter(munieru({ ts: extension === 'cts' }))
    const result = await lint(linter, "const path = require('node:path')\nmodule.exports = path\n", `sample.${extension}`)
    assert.deepEqual(result.messages, [])
    const resolved = await linter.calculateConfigForFile(`sample.${extension}`)
    assert.equal(resolved.languageOptions.sourceType, 'commonjs')
  }
})

test('applies JavaScript and JSDoc rules to additional files', async () => {
  const linter = createLinter(munieru({ filesJs: ['**/*.custom-js'] }))
  const valid = await lint(linter, "console.log('Hello')\n", 'sample.custom-js')
  assert.deepEqual(valid.messages, [])

  const invalid = await lint(linter, '/** @type {UnknownType} */\nconst unused = 1\n', 'sample.custom-js')
  const ids = ruleIds(invalid)
  assert.ok(ids.includes('jsdoc/no-undefined-types'))
  assert.ok(ids.includes('no-unused-vars'))
})

test('applies TypeScript and TSDoc rules to additional files', async () => {
  const filesTs = ['**/*.custom-ts']
  const withoutTypeScript = createLinter(munieru({ filesTs }))
  assert.equal(await withoutTypeScript.calculateConfigForFile('sample.custom-ts'), undefined)

  const linter = createLinter(munieru({ ts: true, filesTs }))
  const valid = await lint(linter, documentedTypeScript, 'sample.custom-ts')
  assert.deepEqual(valid.messages, [])

  const invalid = await lint(linter, '/** @notATsdocTag */\nconst unused: number = 1\n', 'sample.custom-ts')
  const ids = ruleIds(invalid)
  assert.ok(ids.includes('@typescript-eslint/no-unused-vars'))
  assert.ok(ids.includes('tsdoc/syntax'))
})

test('keeps forEach and abbreviations allowed with Unicorn v73', async () => {
  const result = await lint(createLinter(), 'const urls = [1, 2]\nurls.forEach(url => console.log(url))\n', 'sample.js')
  assert.deepEqual(result.messages, [])
})

test('checks TODO conditions without compatibility fixes', async () => {
  const result = await lint(createLinter(), '// TODO [>=0.0.0]: Refactor this code.\nconsole.log(1)\n', 'sample.js')
  assert.ok(ruleIds(result).includes('unicorn/expiring-todo-comments'))
})
