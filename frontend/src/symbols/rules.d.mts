import type { HistoricalSymbol, SymbolAsset, SymbolCatalog, SymbolPlacement } from './model';

export const LICENSES: Record<SymbolAsset['license'], string>;
export const ASSET_DIR: string;
export const MAX_ASSET_BYTES: number;
export function isRenderableAsset(asset: SymbolAsset | undefined): boolean;
export function placementIssues(symbol: HistoricalSymbol, placement: SymbolPlacement): string[];
export function validateSymbolCatalog(catalog: SymbolCatalog, mode?: 'review' | 'public'): string[];
