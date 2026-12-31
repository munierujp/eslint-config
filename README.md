**English** | [日本語](README.ja.md)

[![npm version](https://img.shields.io/npm/v/@munierujp/eslint-config)](https://www.npmjs.com/package/@munierujp/eslint-config)
[![typecheck](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml)
[![eslint](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml)
[![secretlint](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml)
[![lockfile-lint](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml)
[![actionlint](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml)

# @munierujp/eslint-config

ESLint flat config by Munieru

## ✨ Concept

- Uses [neostandard](https://github.com/neostandard/neostandard) for consistent JavaScript and TypeScript style, and adds recommended plugin rules to catch potential bugs and check documentation comments.
- Supports the latest JavaScript syntax available in ESLint and relaxes selected rules where flexibility helps readability.

## ✅ Requirements

- Node.js `^22.20.0 || >=24.15.0`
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

## ⚙️ Configuration files

Choose the format of your ESLint configuration file. See the [ESLint configuration file guide](https://eslint.org/docs/latest/use/configure/configuration-files) for the available formats.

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

On Node.js, the default TypeScript config loader uses [`jiti`](https://github.com/unjs/jiti) 2.2.0 or later. See the ESLint guide to [TypeScript configuration files](https://eslint.org/docs/latest/use/configure/configuration-files#typescript-configuration-files) for setup details.

```sh
npm install -D jiti
```

#### Native loading on Node.js

You can also use [ESLint’s experimental native loading](https://eslint.org/docs/latest/use/configure/configuration-files#native-typescript-support) without `jiti`. The supported Node.js versions enable type stripping by default. See the [Node.js type stripping](https://nodejs.org/api/typescript.html#type-stripping) documentation for details.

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

Use `eslint.config.ts` (if `type` in `package.json` is `"commonjs"` or is omitted) or `eslint.config.cts`. Load the config with [`createRequire(__filename)`](https://nodejs.org/api/module.html#modulecreaterequirefilename) from `node:module`.

```javascript
const { createRequire } = require('node:module')
const { munieru } = createRequire(__filename)('@munierujp/eslint-config')

module.exports = munieru()
```

## 📖 Usage

Run ESLint from your project root.

```sh
npx eslint .
```

By default, `@munierujp/eslint-config` lints `.js`, `.mjs`, and `.cjs`.

To run ESLint as an npm script, add a `lint` entry to `scripts` in `package.json`.

```json
{
  "scripts": {
    "lint": "eslint ."
  }
}
```

Run the script from your project root.

```sh
npm run lint
```

## ⚙️ Options and customization

Pass options to `munieru()` to configure which files and syntax to lint.

### `ts`

Enables TypeScript syntax and rules for `.ts`, `.mts`, and `.cts` files.

| Type | Default |
| --- | --- |
| `boolean` | `false` |

See the [TypeScript configuration example](example/ts/eslint.config.ts).

### `jsx`

Enables linting for `.jsx` files. With `ts: true`, also enables linting for `.tsx` files.

| Type | Default |
| --- | --- |
| `boolean` | `false` |

See the [JSX](example/jsx/eslint.config.js) and [TSX](example/tsx/eslint.config.ts) configuration examples.

### `filesJs`

Adds glob patterns for files that should receive JavaScript and JSDoc rules.

| Type | Default |
| --- | --- |
| `string[]` | `[]` |

See the [HTML configuration example](example/html/eslint.config.js) for how to lint JavaScript inside `.html` files.

### `filesTs`

Adds glob patterns for files that should receive TypeScript and TSDoc rules. This option takes effect when `ts: true`.

| Type | Default |
| --- | --- |
| `string[]` | `[]` |

See the [Vue with TypeScript configuration example](example/vue/ts/eslint.config.js) for how to lint TypeScript inside `.vue` files.

### Override rules and ignore files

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

### Apply the config to specific files

Use `files` to choose which paths receive the config. This example uses `defineConfig()` and `extends` in `eslint.config.mjs` to apply it to JavaScript files under `src/`. See the [ESLint guide to combining config arrays](https://eslint.org/docs/latest/use/configure/combine-configs#apply-a-config-array) for more details.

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

## 📂 Examples

- [JavaScript](example/js/)
- [TypeScript](example/ts/)
- [JSX](example/jsx/)
- [TSX](example/tsx/)
- [JavaScript in HTML](example/html/)
- [JavaScript code blocks in Markdown](example/markdown/js/)
- [TypeScript code blocks in Markdown](example/markdown/ts/)
- [Vue with JavaScript](example/vue/js/)
- [Vue with TypeScript](example/vue/ts/)

To run the examples, follow the [development setup](CONTRIBUTING.md#-development-environment) and run these commands from the repository root.

```sh
npx eslint example/js
npx eslint example/ts
npx eslint example/jsx
npx eslint example/tsx
npx eslint example/html
npx eslint example/markdown/js
npx eslint example/markdown/ts
npx eslint example/vue/js
npx eslint example/vue/ts
```

## 🧩 Included configs and plugins

- [neostandard](https://github.com/neostandard/neostandard) — Base JavaScript / TypeScript rules and code style.
- [@eslint-community/eslint-plugin-eslint-comments](https://github.com/eslint-community/eslint-plugin-eslint-comments) — Checks for ESLint directive comments.
- [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc) — JSDoc checks for JavaScript and TSDoc-compatible checks for TypeScript.
- [eslint-plugin-tsdoc](https://tsdoc.org/pages/packages/eslint-plugin-tsdoc/) — Checks TSDoc tag names and syntax in TypeScript. For example, `tsdoc/syntax` accepts `@typeParam` and `@defaultValue` and warns about misspelled tags.
- [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS) — Checks for potential bugs and code complexity.
- [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) — Additional best-practice checks.

## 🧑‍💻 Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for environment setup, checks, and release steps.
