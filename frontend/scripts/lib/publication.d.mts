/** Tipos mínimos del control de publicación (la implementación es JavaScript con comentarios). */
export interface Unit {
  id: string;
  kind: 'scene' | 'event' | 'child' | 'symbol' | 'cultural' | 'paragraph' | 'point' | 'resource' | 'component' | 'place' | 'epilogue' | 'symbolcard';
  title: string;
  content: any;
  sha256: string;
  deps: string[];
  denied: string | null;
  problems: string[];
  acks: string[];
  warnings: string[];
  [k: string]: any;
}
export interface Inventory { units: Unit[]; byId: Map<string, Unit> }
export interface Review { dataDir: string; files: string[]; bytes: Map<string, Buffer>; json: (rel: string) => any; manifest: any; story: any; camera: any; events: any; corrections: any; areas: any; resources: any; places: any; epilogue: any; symbols: any; ed: any }
export interface Ledger { declaracionPublica: string; aprobaciones: any[]; [k: string]: any }
export interface Evaluation { approved: Map<string, any>; rejected: Array<{ id: string; reason: string }>; unknown: Array<{ id: string; reason: string }>; dropped: Array<{ id: string; reason: string }>; blockers: string[]; ok: boolean }
export const REQUIRED_SCOPES: Record<string, string[]>;
export const NEVER_PUBLIC_FILES: string[];
export const REVIEW_MARKERS: RegExp[];
export const MIN_REQUIREMENTS: Array<{ id: string; text: string }>;
export function sha256(data: string | Buffer): string;
export function canonical(value: unknown): string;
export function hashOf(value: unknown): string;
export function walk(dir: string, base?: string): string[];
export function loadReview(dataDir: string): Review;
export function buildInventory(review: Review): Inventory;
export function parseLedger(text: string): { ledger: Ledger; issues: string[] };
export function evaluate(inventory: Inventory, ledger: Ledger): Evaluation;
export function compose(review: Review, inventory: Inventory, evaluation: Evaluation, ledger: Ledger, opts?: { generatedOn?: string }): { files: Map<string, Buffer>; record: any; componentsIncluded: string[] };
export function scanLeaks(files: Map<string, Buffer>, inventory: Inventory, evaluation: Evaluation, review: Review): string[];
export function describe(inventory: Inventory, evaluation: Evaluation, ledger: Ledger): string;
export function defaultPaths(root: string): { data: string; ledger: string };
export function readLedgerFile(path: string): { ledger: Ledger; issues: string[] };
