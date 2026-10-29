export interface BibliographyVariant {
  alias: string; title: string | null; previewTitle: string | null; author: string | null; date: string | null;
  metadata: Record<string, unknown>;
  localAsset: string | null; urls: string[]; license: unknown; attribution: unknown; modifications: unknown;
  warnings: string[]; verification: unknown; edition: string | null;
  incomplete: boolean; internal: boolean; role: string;
}
export interface CitationUse { relation?: 'context'; alias: string; unit: string; locators: string[]; note: string | null }
export interface BibliographyEntry {
  id: string; code: string | null; type: string; title: string; author: string | null; date: string | null;
  variants: BibliographyVariant[]; uses: CitationUse[]; issues: string[]; internal: boolean; searchText: string;
}
export interface BibliographyModel { entries: BibliographyEntry[]; byAlias: Map<string, BibliographyEntry> }
export interface BibliographyIdentity { id: string; code: string | null; aliases: string[] }
export const identityRegistry: BibliographyIdentity[];
export function publicAssetPath(value: unknown): string | null;
export function externalURL(value: unknown): string | null;
export function validateIdentities(registry?: BibliographyIdentity[]): string[];
export function sourceRecords(data: any): Array<{ alias: string; record: any; role: string }>;
export function citationUses(data: any): CitationUse[];
export function symbolSourceRefs(symbol: any): string[];
export function buildBibliography(data: any, registry?: BibliographyIdentity[]): BibliographyModel;
export function validateBibliography(model: BibliographyModel, mode?: 'review' | 'public'): Array<{ entry: string; alias: string; message: string }>;
export function bibliographyForUnit(model: BibliographyModel, unitId: string): any[];
export function displayMetadata(value: unknown): string;
