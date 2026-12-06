[English](README.md) | **日本語**

[![npm version](https://img.shields.io/npm/v/@munierujp/eslint-config)](https://www.npmjs.com/package/@munierujp/eslint-config)
[![typecheck](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/typecheck.yml)
[![eslint](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/eslint.yml)
[![secretlint](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/secretlint.yml)
[![lockfile-lint](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/lockfile-lint.yml)
[![actionlint](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/eslint-config/actions/workflows/actionlint.yml)

# @munierujp/eslint-config

ムニエルによるESLint Flat Configです。

## ✨ コンセプト

- [ESLint Recommended](https://github.com/eslint-recommended)と[neostandard](https://github.com/neostandard/neostandard)を組み合わせ、JavaScript・TypeScriptのコードスタイルを揃えながら、バグの候補やドキュメントコメントをチェックします。
- ESLintが対応する最新のJavaScript構文を使えるようにし、書き方に選択肢を残すほうが読みやすい場面では、一部のルールを緩和します。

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

## ⚙️ 設定ファイル

利用先に合うESLint設定ファイルの形式を選びます。対応する形式は[ESLintの設定ファイルガイド](https://eslint.org/docs/latest/use/configure/configuration-files)を参照してください。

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

Node.jsでTypeScript形式の設定ファイルを読み込む標準の手順では、[`jiti`](https://github.com/unjs/jiti) 2.2.0以降を使います。詳しい手順は[ESLintのTypeScript設定ファイル](https://eslint.org/docs/latest/use/configure/configuration-files#typescript-configuration-files)のガイドを参照してください。

```sh
npm install -D jiti
```

#### Node.jsのネイティブ読み込み

[ESLintの実験的なネイティブ読み込み](https://eslint.org/docs/latest/use/configure/configuration-files#native-typescript-support)を有効にすると、`jiti`なしでも使えます。対応するNode.jsでは型の除去が既定で有効です。詳しくは[Node.jsの型の除去](https://nodejs.org/api/typescript.html#type-stripping)のドキュメントを参照してください。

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

`eslint.config.ts`（`package.json`の`type`が`"commonjs"`または未指定の場合）または`eslint.config.cts`に記述します。`node:module`の[`createRequire(__filename)`](https://nodejs.org/api/module.html#modulecreaterequirefilename)で設定を読み込みます。

```javascript
const { createRequire } = require('node:module')
const { munieru } = createRequire(__filename)('@munierujp/eslint-config')

module.exports = munieru()
```

## 📖 使い方

プロジェクトのルートでESLintを実行します。

```sh
npx eslint .
```

`@munierujp/eslint-config`の標準の検査対象は`.js`・`.mjs`・`.cjs`・`.ts`・`.mts`・`.cts`です。TypeScriptの検査に`tsconfig.json`は不要です。[TypeScriptの設定例](example/ts/eslint.config.ts)を参照してください。

npmスクリプトとして実行するには、`package.json`の`scripts`に`lint`を追加します。

```json
{
  "scripts": {
    "lint": "eslint ."
  }
}
```

プロジェクトのルートで次のコマンドを実行します。

```sh
npm run lint
```

## ⚙️ オプションとカスタマイズ

`munieru()`にオプションを渡して、検査対象のファイルや構文を指定できます。

### `jsx`

`.jsx`・`.tsx`ファイルを検査対象に追加します。

| 型 | デフォルト値 |
| --- | --- |
| `boolean` | `false` |

[JSX](example/jsx/eslint.config.js)と[TSX](example/tsx/eslint.config.ts)の設定例を参照してください。

### `filesJs`

JavaScriptとJSDocのルールを適用するファイルをglobパターンで追加します。

| 型 | デフォルト値 |
| --- | --- |
| `string[]` | `[]` |

`.html`ファイル内のJavaScriptを検査するには、[HTMLの設定例](example/html/eslint.config.js)を参照してください。

### `filesTs`

TypeScriptとTSDocのルールを適用するファイルをglobパターンで追加します。

| 型 | デフォルト値 |
| --- | --- |
| `string[]` | `[]` |

`.vue`ファイル内のTypeScriptを検査するには、[Vue（TypeScript）の設定例](example/vue/ts/eslint.config.js)を参照してください。

### ルールの上書きとファイルの除外

ルールの上書きや除外パターンの追加には、独自のFlat Configを組み合わせます。ルールを上書きする設定は`...munieru()`の後に配置してください。

```javascript
import { munieru } from '@munierujp/eslint-config'

const config = [
  { ignores: ['dist/**'] },
  ...munieru(),
  { files: ['**/*.ts'], rules: { 'no-console': 'warn' } }
]

export default config
```

### 設定を特定のファイルに適用する

設定を適用するファイルのパターンは`files`で指定します。次の例では、`eslint.config.mjs`で`defineConfig()`と`extends`を使い、`src/`配下のJavaScriptファイルに適用します。詳しくは[ESLintの設定配列の組み合わせ方](https://eslint.org/docs/latest/use/configure/combine-configs#apply-a-config-array)を参照してください。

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

## `ts`オプションがあるバージョンからの移行

`munieru()`に渡すオプションから`ts`を削除してください。TypeScriptファイルを意図的に除外する場合は、グローバルな除外パターンを追加します。標準外の拡張子を引き続きTypeScriptの設定対象から外すには、対応する`filesTs`のパターンを削除してください。

```javascript
import { munieru } from '@munierujp/eslint-config'

export default [
  { ignores: ['**/*.{ts,mts,cts,tsx}'] },
  ...munieru()
]
```

## 📂 サンプル

- [JavaScript](example/js/)
- [TypeScript](example/ts/)
- [JSX](example/jsx/)
- [TSX](example/tsx/)
- [HTML内のJavaScript](example/html/)
- [Markdown内のJavaScriptコードブロック](example/markdown/js/)
- [Markdown内のTypeScriptコードブロック](example/markdown/ts/)
- [Vue（JavaScript）](example/vue/js/)
- [Vue（TypeScript）](example/vue/ts/)

サンプルを試すには、[開発環境](CONTRIBUTING.ja.md#-開発環境)を準備してからリポジトリのルートで実行します。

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

## 🧩 使用している設定とプラグイン

- [@eslint-recommended/eslint-config-typescript](https://www.npmjs.com/package/@eslint-recommended/eslint-config-typescript) — JavaScript・TypeScriptの推奨ルールと、ESLintの制御コメント・JSDoc・TSDocの検査。
- [neostandard](https://github.com/neostandard/neostandard) — JavaScript・TypeScriptの基本ルールとコードスタイル。
- [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS) — バグの候補やコードの複雑さを検査。
- [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) — ベストプラクティスに関する追加の検査。

## 🧑‍💻 開発

開発環境の準備・検証・リリース手順は[CONTRIBUTING.ja.md](CONTRIBUTING.ja.md)を参照してください。
