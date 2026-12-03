**English** | [日本語](README.ja.md)

[![npm version](https://img.shields.io/npm/v/@munierujp/eslint-config)](https://www.npmjs.com/package/@munierujp/eslint-config)
[![typecheck](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml)
[![eslint](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml)
[![secretlint](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml)
[![lockfile-lint](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml)
[![actionlint](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml)
[![ESLint config by munieru](https://img.shields.io/badge/ESLint-munieru-4B32C3)](https://github.com/munierujp/eslint-config)

# @munierujp/eslint-config

ESLint flat config by Munieru

## ✅ Requirements

- Node.js `^22.22.2 || >=24.15.0`
- ESLint `^10.4.0`
- TypeScript `>=4.8.4 <6.1.0` ([supported range](https://typescript-eslint.io/users/dependency-versions/#typescript))

## ⬇️ Installation

npm:

```sh
npm i -D @munierujp/eslint-config
```

Yarn:

```sh
yarn add -D @munierujp/eslint-config
```

pnpm:

```sh
pnpm add -D @munierujp/eslint-config
```

Use your existing ESLint installation if it meets the requirements above. The preset includes the plugins. TypeScript and related dependencies may be installed even when TypeScript linting is disabled.

## 📖 Usage

Choose the format of your ESLint configuration file. [ESLint configuration file guide](https://eslint.org/docs/latest/use/configure/configuration-files)

### JavaScript configuration

#### ES modules

Use `eslint.config.js` (if `type` in `package.json` is `"module"`) or `eslint.config.mjs`.

```javascript
import { munieru } from '@munierujp/eslint-config'

const config = munieru()

export default config
```

#### CommonJS

Use `eslint.config.js` (if `type` in `package.json` is `"commonjs"` or is omitted) or `eslint.config.cjs`.

```javascript
const { munieru } = require('@munierujp/eslint-config')

module.exports = munieru()
```

### TypeScript configuration

On Node.js, the default TypeScript config loader uses [`jiti`](https://github.com/unjs/jiti) 2.2.0 or later. [ESLint TypeScript configuration files](https://eslint.org/docs/latest/use/configure/configuration-files#typescript-configuration-files)

```sh
npm install -D jiti
```

#### Native loading on Node.js

You can also use [ESLint’s experimental native loading](https://eslint.org/docs/latest/use/configure/configuration-files#native-typescript-support) without `jiti`. The supported Node.js versions enable type stripping by default. [Node.js type stripping](https://nodejs.org/api/typescript.html#type-stripping)

```sh
npx eslint --flag unstable_native_nodejs_ts_config .
```

#### ES modules

Use `eslint.config.ts` (if `type` in `package.json` is `"module"`) or `eslint.config.mts`.

```javascript
import { munieru } from '@munierujp/eslint-config'

export default munieru()
```

#### CommonJS

Use `eslint.config.ts` (if `type` in `package.json` is `"commonjs"` or is omitted) or `eslint.config.cts`. Load the preset with [`createRequire(__filename)`](https://nodejs.org/api/module.html#modulecreaterequirefilename) from `node:module`.

```javascript
const { createRequire } = require('node:module')
const { munieru } = createRequire(__filename)('@munierujp/eslint-config')

module.exports = munieru()
```

## ⚙️ Options and customization

Use `ts: true` to lint `.ts`, `.mts`, and `.cts` files with any supported configuration format, including `eslint.config.mjs`.

Run `npx eslint .`. The preset applies JSDoc checks to JavaScript and TSDoc checks to TypeScript. Documentation issues are warnings. TypeScript linting works without type information or a `tsconfig.json`.

By default, `munieru()` lints `.js`, `.mjs`, and `.cjs`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `ts` | `boolean` | `false` | Enable TypeScript syntax and rules. Defaults to `false`. |
| `jsx` | `boolean` | `false` | Enable `.jsx` and, when `ts` is enabled, `.tsx`. Defaults to `false`. |
| `filesJs` | `string[]` | `[]` | Additional files to which JavaScript and JSDoc rules apply. |
| `filesTs` | `string[]` | `[]` | Additional files for TypeScript and TSDoc rules when `ts` is enabled. |

Runnable examples are available for [JavaScript](example/js/), [TypeScript](example/ts/), [JSX](example/jsx/), and [TSX](example/tsx/).

For example, this configuration applies the JavaScript and TypeScript rules to two custom extensions. The globs match the files in [the custom file patterns example](example/custom/).

```javascript
import { munieru } from '@munierujp/eslint-config'

export default munieru({
  ts: true,
  filesJs: ['example/custom/*.custom-js'],
  filesTs: ['example/custom/*.custom-ts']
})
```

To run the examples, follow the [development setup](CONTRIBUTING.md#-development-environment) and run these commands from the repository root:

```sh
npx eslint --config example/js/config.cjs example/js
npx eslint --config example/ts/config.mjs example/ts
npx eslint --config example/jsx/config.mjs example/jsx
npx eslint --config example/tsx/config.mjs example/tsx
npx eslint --config example/custom/config.mjs example/custom
```

Append your own flat configs after `...munieru()` to override rules or add ignore patterns.

```javascript
import { munieru } from '@munierujp/eslint-config'

const config = [
  { ignores: ['dist/**'] },
  ...munieru({ ts: true }),
  { files: ['**/*.ts'], rules: { 'no-console': 'warn' } }
]

export default config
```

### Apply the preset to specific files

In `eslint.config.mjs`, use `defineConfig()` with `files` and `extends` to apply the preset only to JavaScript files under `src/`. [ESLint guide to combining config arrays](https://eslint.org/docs/latest/use/configure/combine-configs#apply-a-config-array)

```javascript
import { defineConfig } from 'eslint/config'
import { munieru } from '@munierujp/eslint-config'

export default defineConfig([
  {
    files: ['src/**/*.{js,mjs,cjs}'],
    extends: munieru()
  }
])
```

## 🧩 Included configs and plugins

| Package | Purpose |
| --- | --- |
| [neostandard](https://github.com/neostandard/neostandard) | Base JavaScript / TypeScript rules and code style. |
| [@eslint-community/eslint-plugin-eslint-comments](https://github.com/eslint-community/eslint-plugin-eslint-comments) | Checks for ESLint directive comments. |
| [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc) | JSDoc checks for JavaScript and TSDoc-compatible checks for TypeScript. |
| [eslint-plugin-tsdoc](https://github.com/microsoft/tsdoc/tree/main/eslint-plugin) | TSDoc syntax checks for TypeScript. |
| [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS) | Checks for potential bugs and code complexity. |
| [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) | Additional best-practice checks. |

See [`package.json`](package.json) for the current dependency version ranges and [`package-lock.json`](package-lock.json) for the exact versions used in repository checks.

neostandard also includes [typescript-eslint](https://github.com/typescript-eslint/typescript-eslint), [@stylistic/eslint-plugin](https://github.com/eslint-stylistic/eslint-stylistic), [eslint-plugin-n](https://github.com/eslint-community/eslint-plugin-n), and [eslint-plugin-promise](https://github.com/eslint-community/eslint-plugin-promise).

## 🏷️ Badge

Add this badge to your project’s README to show that it uses `@munierujp/eslint-config`.

[![ESLint config by munieru](https://img.shields.io/badge/ESLint-munieru-4B32C3)](https://github.com/munierujp/eslint-config)

### Markdown

```md
[![ESLint config by munieru](https://img.shields.io/badge/ESLint-munieru-4B32C3)](https://github.com/munierujp/eslint-config)
```

### HTML

```html
<a href="https://github.com/munierujp/eslint-config">
  <img src="https://img.shields.io/badge/ESLint-munieru-4B32C3" alt="ESLint config by munieru">
</a>
```

## 🧑‍💻 Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for environment setup, checks, and release steps.
