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
}

/**
 * Create a flat config. Place framework parser configs after the returned configs.
 * @param options - Additional file patterns.
 * @returns The flat config array.
 */
export function munieru (options?: Options): Linter.Config[]
