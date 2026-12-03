[English](README.md) | **日本語**

[![npm version](https://img.shields.io/npm/v/@munierujp/eslint-config)](https://www.npmjs.com/package/@munierujp/eslint-config)
[![typecheck](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml)
[![eslint](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml)
[![secretlint](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml)
[![lockfile-lint](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml)
[![actionlint](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml)
[![ESLint config by munieru](https://img.shields.io/badge/ESLint-munieru-4B32C3)](https://github.com/munierujp/eslint-config)

# @munierujp/eslint-config

ムニエルによるESLint Flat Configです。

## ✅ 動作要件

- Node.js `^22.22.2 || >=24.15.0`
- ESLint `^10.4.0`
- TypeScript `>=4.8.4 <6.1.0`（[対応範囲](https://typescript-eslint.io/users/dependency-versions/#typescript)）

## ⬇️ インストール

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

既存のESLintが上記の要件を満たしていれば、そのまま利用できます。プラグインはパッケージに含まれています。TypeScriptの検査が無効な場合も、依存関係としてTypeScript関連のパッケージがインストールされることがあります。

## 📖 使い方

利用先に合うESLint設定ファイルの形式を選びます。[ESLintの設定ファイルガイド](https://eslint.org/docs/latest/use/configure/configuration-files)

### JavaScript形式の設定ファイル

#### ES Modules

`eslint.config.js`（`package.json`の`type`が`"module"`の場合）または`eslint.config.mjs`に記述します。

```javascript
import { munieru } from '@munierujp/eslint-config'

const config = munieru()

export default config
```

#### CommonJS

`eslint.config.js`（`package.json`の`type`が`"commonjs"`または未指定の場合）または`eslint.config.cjs`に記述します。

```javascript
const { munieru } = require('@munierujp/eslint-config')

module.exports = munieru()
```

### TypeScript形式の設定ファイル

Node.jsでTypeScript形式の設定ファイルを読み込む標準の手順では、[`jiti`](https://github.com/unjs/jiti) 2.2.0以降を使います。[ESLintのTypeScript設定ファイル](https://eslint.org/docs/latest/use/configure/configuration-files#typescript-configuration-files)

```sh
npm install -D jiti
```

#### Node.jsのネイティブ読み込み

[ESLintの実験的なネイティブ読み込み](https://eslint.org/docs/latest/use/configure/configuration-files#native-typescript-support)を有効にすると、`jiti`なしでも使えます。対応するNode.jsでは型の除去が既定で有効です。[Node.jsの型の除去](https://nodejs.org/api/typescript.html#type-stripping)

```sh
npx eslint --flag unstable_native_nodejs_ts_config .
```

#### ES Modules

`eslint.config.ts`（`package.json`の`type`が`"module"`の場合）または`eslint.config.mts`に記述します。

```javascript
import { munieru } from '@munierujp/eslint-config'

export default munieru()
```

#### CommonJS

`eslint.config.ts`（`package.json`の`type`が`"commonjs"`または未指定の場合）または`eslint.config.cts`に記述します。`node:module`の[`createRequire(__filename)`](https://nodejs.org/api/module.html#modulecreaterequirefilename)でプリセットを読み込みます。

```javascript
const { createRequire } = require('node:module')
const { munieru } = createRequire(__filename)('@munierujp/eslint-config')

module.exports = munieru()
```

## ⚙️ オプションとカスタマイズ

`.ts`・`.mts`・`.cts`を検査するには`ts: true`を指定します。`eslint.config.mjs`など、対応するどの形式の設定ファイルでも使えます。

`npx eslint .`で実行します。JavaScriptにはJSDoc、TypeScriptにはTSDocに対応した検査を適用します。ドキュメントの問題は警告として報告します。TypeScriptの検査に型情報や`tsconfig.json`は不要です。

`munieru()`の標準の検査対象は`.js`・`.mjs`・`.cjs`です。

| オプション | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `ts` | `boolean` | `false` | TypeScriptの構文とルールを有効にします。既定値は`false`です。 |
| `jsx` | `boolean` | `false` | `.jsx`を有効にします。`ts`が有効な場合は`.tsx`も有効にします。既定値は`false`です。 |
| `filesJs` | `string[]` | `[]` | JavaScriptとJSDocのルールを適用する追加ファイル。 |
| `filesTs` | `string[]` | `[]` | `ts`が有効な場合に、TypeScriptとTSDocのルールを適用する追加ファイル。 |

実行できるサンプルは[JavaScript](example/js/)・[TypeScript](example/ts/)・[JSX](example/jsx/)・[TSX](example/tsx/)を参照してください。

次の設定では、JavaScriptとTypeScriptのルールを独自の拡張子に適用します。パターンは[追加ファイルのサンプル](example/custom/)に対応しています。

```javascript
import { munieru } from '@munierujp/eslint-config'

export default munieru({
  ts: true,
  filesJs: ['example/custom/*.custom-js'],
  filesTs: ['example/custom/*.custom-ts']
})
```

サンプルを試すには、[開発環境](CONTRIBUTING.ja.md#-開発環境)を準備してからリポジトリのルートで実行します。

```sh
npx eslint --config example/js/config.cjs example/js
npx eslint --config example/ts/config.mjs example/ts
npx eslint --config example/jsx/config.mjs example/jsx
npx eslint --config example/tsx/config.mjs example/tsx
npx eslint --config example/custom/config.mjs example/custom
```

ルールの上書きや除外パターンの追加には、独自のFlat Configを組み合わせます。ルールを上書きする設定は`...munieru()`の後に配置してください。

```javascript
import { munieru } from '@munierujp/eslint-config'

const config = [
  { ignores: ['dist/**'] },
  ...munieru({ ts: true }),
  { files: ['**/*.ts'], rules: { 'no-console': 'warn' } }
]

export default config
```

### プリセットを特定のファイルに適用する

`eslint.config.mjs`で`defineConfig()`と`files`・`extends`を使うと、プリセットを`src/`配下のJavaScriptファイルに絞って適用できます。[ESLintの設定配列の組み合わせ方](https://eslint.org/docs/latest/use/configure/combine-configs#apply-a-config-array)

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

## 🧩 使用している設定とプラグイン

| パッケージ | 役割 |
| --- | --- |
| [neostandard](https://github.com/neostandard/neostandard) | JavaScript・TypeScriptの基本ルールとコードスタイル。 |
| [@eslint-community/eslint-plugin-eslint-comments](https://github.com/eslint-community/eslint-plugin-eslint-comments) | ESLintの制御コメントを検査。 |
| [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc) | JavaScriptのJSDocと、TypeScriptのTSDocに対応した検査。 |
| [eslint-plugin-tsdoc](https://github.com/microsoft/tsdoc/tree/main/eslint-plugin) | TypeScriptのTSDoc構文を検査。 |
| [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS) | バグの候補やコードの複雑さを検査。 |
| [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) | ベストプラクティスに関する追加の検査。 |

現在の依存バージョンの範囲は[`package.json`](package.json)、リポジトリの検証で使用する正確なバージョンは[`package-lock.json`](package-lock.json)を参照してください。

neostandard経由で、[typescript-eslint](https://github.com/typescript-eslint/typescript-eslint)・[@stylistic/eslint-plugin](https://github.com/eslint-stylistic/eslint-stylistic)・[eslint-plugin-n](https://github.com/eslint-community/eslint-plugin-n)・[eslint-plugin-promise](https://github.com/eslint-community/eslint-plugin-promise)も使用しています。

## 🏷️ バッジ

プロジェクトのREADMEにこのバッジを載せると、`@munierujp/eslint-config`を使用していることを示せます。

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

## 🧑‍💻 開発

開発環境の準備・検証・リリース手順は[CONTRIBUTING.ja.md](CONTRIBUTING.ja.md)を参照してください。
