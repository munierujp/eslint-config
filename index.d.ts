import type { Linter } from 'eslint'

export interface Options {
  /**
   * Additional files to which JavaScript and JSDoc rules apply. Defaults to `[]`.
   */
  filesJs?: string[]
  /**
   * Additional files for TypeScript and TSDoc rules when ts is enabled. Defaults to `[]`.
   */
  filesTs?: string[]
  /**
   * Enable TypeScript syntax and rules. Defaults to `false`.
   */
  ts?: boolean
  /**
   * Enable .jsx and, when ts is enabled, .tsx. Defaults to `false`.
   */
  jsx?: boolean
}

/**
 * Create a flat config. Place framework parser configs after the returned configs.
 * @param options - File patterns and TypeScript and JSX configuration.
 * @returns The flat config array.
 */
export function munieru (options?: Options): Linter.Config[]
