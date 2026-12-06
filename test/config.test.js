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

test('checks JavaScript, TypeScript, JSX, and TSX files by default', async () => {
  const linter = createLinter()

  for (const [extension, source] of Object.entries(samples)) {
    const filename = `sample.${extension}`
    const valid = await lint(linter, source, filename)
    assert.deepEqual(valid.messages, [])
    const invalid = await lint(linter, 'const unused = 1\n', filename)
    const unusedVars = ['ts', 'mts', 'cts', 'tsx'].includes(extension)
      ? '@typescript-eslint/no-unused-vars'
      : 'no-unused-vars'
    assert.ok(ruleIds(invalid).includes(unusedVars))
  }
})

test('can use global ignores to exclude standard TypeScript file extensions', async () => {
  const linter = createLinter([
    { ignores: ['**/*.{ts,mts,cts,tsx}'] },
    ...munieru()
  ])

  for (const extension of ['ts', 'mts', 'cts', 'tsx']) {
    assert.equal(await linter.calculateConfigForFile(`sample.${extension}`), undefined)
  }
  const result = await lint(linter, samples.jsx, 'sample.jsx')
  assert.deepEqual(result.messages, [])
})

test('applies neostandard style rules to JavaScript and JSX', async () => {
  const linter = createLinter(munieru({
    filesJs: ['**/*.custom-js', '**/*.ts', '**/*.custom-ts'],
    filesTs: ['**/*.custom-ts']
  }))

  for (const extension of ['jsx', 'custom-js']) {
    const config = await linter.calculateConfigForFile(`sample.${extension}`)
    assert.equal(config.rules['@stylistic/jsx-quotes'][0], 2)
  }

  const jsConfig = await linter.calculateConfigForFile('sample.js')
  assert.equal(jsConfig.rules['@stylistic/semi'][0], 2)
  assert.equal(jsConfig.rules['@stylistic/jsx-quotes'], undefined)

  for (const extension of ['ts', 'mts', 'cts', 'tsx', 'custom-ts']) {
    const config = await linter.calculateConfigForFile(`sample.${extension}`)
    assert.equal(config.rules['@stylistic/jsx-quotes'], undefined)
    assert.equal(config.rules['@stylistic/semi'], undefined)
    assert.equal(config.rules['@typescript-eslint/no-unused-vars'][0], 2)
  }
})

test('can use global ignores to exclude JSX and TSX files', async () => {
  const linter = createLinter([
    { ignores: ['**/*.{jsx,tsx}'] },
    ...munieru()
  ])

  for (const extension of ['jsx', 'tsx']) {
    assert.equal(await linter.calculateConfigForFile(`sample.${extension}`), undefined)
  }
  const result = await lint(linter, samples.ts, 'sample.ts')
  assert.deepEqual(result.messages, [])
})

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

test('enables recommended rules for JavaScript and TypeScript', async () => {
  const linter = createLinter()
  const js = await lint(linter, 'console.log((globalThis.value?.items).length)\n', 'sample.js')
  const ts = await lint(linter, 'export type Value = any\n', 'sample.ts')
  assert.ok(ruleIds(js).includes('no-unsafe-optional-chaining'))
  assert.ok(ruleIds(ts).includes('@typescript-eslint/no-explicit-any'))
})

test('reports unused function parameters in TypeScript', async () => {
  const result = await lint(createLinter(), 'export const toValue = (unused: string): number => 1\n', 'sample.ts')
  assert.ok(ruleIds(result).includes('@typescript-eslint/no-unused-vars'))
})

test('allows leading union and intersection operators in TypeScript', async () => {
  const linter = createLinter(munieru({ filesTs: ['**/*.custom-ts'] }))
  const source = [
    'export type Status =',
    "  | 'loading'",
    "  | 'ready'",
    'export type Ready = { status: Status }',
    '  & { time: number }',
    ''
  ].join('\n')

  for (const file of ['sample.ts', 'sample.tsx', 'sample.custom-ts']) {
    const result = await lint(linter, source, file)
    assert.deepEqual(result.messages, [])
  }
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
  const result = await lint(createLinter(), documentedTypeScript, 'sample.ts')
  assert.deepEqual(result.messages, [])
})

test('validates TypeScript documentation with TSDoc', async () => {
  const result = await lint(createLinter(), '/** @notATsdocTag */\nexport const message = 1\n', 'sample.ts')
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
  const linter = createLinter()
  for (const extension of ['cjs', 'cts']) {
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
  const defaultLinter = createLinter()
  assert.equal(await defaultLinter.calculateConfigForFile('sample.custom-ts'), undefined)

  const linter = createLinter(munieru({ filesTs: ['**/*.custom-ts'] }))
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
