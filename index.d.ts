import type { Linter } from 'eslint'

export interface Options {
  /**
   * Additional files to which JavaScript and JSDoc rules apply.
   * @defaultValue `[]`
   */
  filesJs?: string[]
  /**
   * Additional files for TypeScript and TSDoc rules when ts is enabled.
   * @defaultValue `[]`
   */
  filesTs?: string[]
  /**
   * Enable TypeScript syntax and rules.
   * @defaultValue `false`
   */
  ts?: boolean
  /**
   * Enable .jsx and, when ts is enabled, .tsx.
   * @defaultValue `false`
   */
  jsx?: boolean
}

/**
 * Create a flat config. Place framework parser configs after the returned configs.
 * @param options - File patterns and TypeScript and JSX configuration.
 * @returns The flat config array.
 */
export function munieru (options?: Options): Linter.Config[]
