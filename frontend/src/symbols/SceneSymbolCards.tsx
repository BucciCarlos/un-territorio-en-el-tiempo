import { useMemo } from 'react';
import { HistoricalSymbolCard } from './HistoricalSymbolCard';
import { symbolsForScene } from './catalog';
import type { SymbolCatalog } from './model';

/**
 * Fichas de símbolos que el catálogo cargado coloca EXPLÍCITAMENTE en esta escena (acontecimiento o documento fechado, no cercanía cronológica).
 * Con la ficha de un acontecimiento abierta, la de ese acontecimiento va primero; una comparación documental va siempre después de su referente.
 */
export function SceneSymbolCards({ catalog, sceneId, dataBase, activeEventKey }: { catalog: SymbolCatalog | undefined; sceneId: string; dataBase: string; activeEventKey?: string }) {
  const cards = useMemo(() => {
    const rank = (c: ReturnType<typeof symbolsForScene>[number]) => (c.placement.targetId === activeEventKey ? -1 : c.placement.intent === 'documentary-comparison' ? 1 : 0);
    return symbolsForScene(catalog, sceneId).map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map(({ c }) => c);
  }, [catalog, sceneId, activeEventKey]);
  if (!catalog || !cards.length) return null;
  return (
    <section className="e8-scene-symbols" data-testid="scene-symbol-cards" aria-label="Fichas de símbolos y objetos documentados">
      <h2 className="panel__title">Fichas de símbolos y objetos</h2>
      {cards.map(({ symbol, context }) => <HistoricalSymbolCard key={symbol.id} catalog={catalog} symbolId={symbol.id} context={context} dataBase={dataBase} />)}
    </section>
  );
}
