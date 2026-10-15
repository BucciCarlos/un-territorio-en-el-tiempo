import type { CensusCutMeta } from '../domain/census';

/** Atribución obligatoria de la cartografía censal (CC BY 2.5 AR: autoría, licencia e indicación de cambios). */
export function MapAttribution({ cut, onShowSources }: { cut: CensusCutMeta | null; onShowSources: () => void }) {
  return (
    <p className="map__attribution" data-testid={cut ? 'map-attribution' : undefined}>
      {cut && (
        <span>
          {cut.fuente.autor} · {cut.licencia.nombre} · geometrías simplificadas y recortadas para la web ·{' '}
          <button type="button" className="link link--inline" onClick={onShowSources}>atribución completa y cambios</button>
        </span>
      )}
    </p>
  );
}
