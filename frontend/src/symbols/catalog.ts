import { parseDate, relationToInterval, validDate } from '../temporal/time';
import type { HistoricalSymbol, SymbolAsset, SymbolCatalog, SymbolContext, SymbolPlacement } from './model';
import { isRenderableAsset as renderable, placementIssues, validateSymbolCatalog as validate } from './rules.mjs';

/**
 * El catálogo NO se importa estáticamente: vive en `data/simbolos/catalogo.json` y se carga por el manifiesto. En la compilación pública solo existe
 * el subconjunto aprobado, de modo que ningún dato de un símbolo no aprobado puede quedar dentro del código distribuido.
 */
export const isRenderableAsset: (asset: SymbolAsset | undefined) => boolean = renderable;
export const validateSymbolCatalog: (catalog: SymbolCatalog, mode?: 'review' | 'public') => string[] = validate;
export { placementIssues };

/** Unknown and overlapping dates do not become proof of continuous use. Reuses the existing date engine. */
export function symbolForContext(id: string, context: SymbolContext, catalog: SymbolCatalog): HistoricalSymbol | null {
  const symbol = catalog.symbols.find(candidate => candidate.id === id);
  if (!symbol || !validDate(context.date) || context.date.precision === 'unknown') return null;
  const intent = context.intent ?? 'documentary-context';
  const matches = symbol.bindings.some(binding => {
    if (binding.kind !== context.kind || binding.targetId !== context.targetId || binding.relation !== intent) return false;
    try {
      return relationToInterval(context.date, {
        start: parseDate(binding.from), end: parseDate(binding.to), openStart: false, openEnd: false,
        basis: 'Ventana de asociación documental explícita; no vigencia continua del símbolo.',
      }) === 'within';
    } catch { return false; }
  });
  return matches ? symbol : null;
}

/** Contexto fechado de una colocación (el día del acontecimiento o documento), listo para `symbolForContext`. */
export const contextOfPlacement = (placement: SymbolPlacement): SymbolContext => ({
  kind: placement.kind, targetId: placement.targetId, date: parseDate(placement.date), intent: placement.intent,
});

/** Símbolos que el catálogo cargado ofrece en una escena, en orden de catálogo. Solo colocaciones explícitas y válidas: jamás por cercanía de fechas. */
export function symbolsForScene(catalog: SymbolCatalog | undefined, sceneId: string): Array<{ symbol: HistoricalSymbol; placement: SymbolPlacement; context: SymbolContext }> {
  if (!catalog) return [];
  return catalog.symbols.flatMap(symbol => (symbol.placements ?? []).filter(p => p.sceneId === sceneId).flatMap(placement => {
    const context = contextOfPlacement(placement);
    return symbolForContext(symbol.id, context, catalog) ? [{ symbol, placement, context }] : [];
  }));
}
