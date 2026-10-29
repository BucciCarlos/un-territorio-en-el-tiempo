export interface TextHit { label: string; match: string }
export interface DataHit extends TextHit { path: string }
export const FORBIDDEN_PATTERNS: ReadonlyArray<readonly [string, RegExp]>;
export const WARN_PATTERNS: ReadonlyArray<readonly [string, RegExp]>;
export const DATA_PATTERNS: ReadonlyArray<readonly [string, RegExp]>;
export const RETAINED_PATTERNS: ReadonlyArray<readonly [string, RegExp]>;
export function scanText(text: string, patterns?: ReadonlyArray<readonly [string, RegExp]>): TextHit[];
export function scanData(value: unknown, patterns?: ReadonlyArray<readonly [string, RegExp]>, path?: string): DataHit[];
export function scanDir(dir: string): {
  forbidden: Array<TextHit & { file: string }>;
  warnings: Array<TextHit & { file: string }>;
  dataIssues: Array<DataHit & { file: string }>;
  retained: Array<TextHit & { file: string }>;
};
