import type { Linter } from 'eslint'

export interface Options {
  /**
   * Additional files to which JavaScript and JSDoc rules apply.
   * @defaultValue `[]`
   */
  filesJs?: string[]
  /**
   * Additional files for TypeScript and TSDoc rules.
   * @defaultValue `[]`
   */
  filesTs?: string[]
  /**
   * Enable .jsx and .tsx.
   * @defaultValue `false`
   */
  jsx?: boolean
}

/**
 * Create a flat config. Place framework parser configs after the returned configs.
 * @param options - File patterns and JSX configuration.
 * @returns The flat config array.
 */
export function munieru (options?: Options): Linter.Config[]
