import { useMemo, useState } from 'react';
import type { CensusCutMeta, CensusViewerMetadata } from '../domain/census';
import type { SourceReference } from '../domain/types';
import { filterUnits, sortUnits, type CensusUnitRow } from '../state/selectors';
import { CensusWarnings, ExcludedUnits, OmittedGeometryUnits, UnitCard } from './CensusInfo';
import { omittedGeometryIds } from '../domain/census';

const PAGE = 120;

interface Props {
  status: 'none' | 'loading' | 'error' | 'ready';
  errorMessage?: string;
  onRetry?: () => void;
  rows: CensusUnitRow[];
  cut: CensusCutMeta | null;
  catalog: CensusViewerMetadata['advertencias'];
  source?: SourceReference;
  selectedId: string | null;
  onSelect: (id: string | null, focus: boolean) => void;
}

/** Navegación accesible por unidades: alternativa completa a la interacción con el mapa. */
export function UnitsPanel({ status, errorMessage, onRetry, rows, cut, catalog, source, selectedId, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [prov, setProv] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const sorted = useMemo(() => sortUnits(rows), [rows]);
  const provinces = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of rows) m.set(r.props.prov_cod, r.props.prov_nombre_actual ?? `Sin provincia actual (código ${r.props.prov_cod})`);
    return [...m].sort((a, b) => a[1].localeCompare(b[1], 'es'));
  }, [rows]);
  const filtered = useMemo(() => filterUnits(sorted, query, prov), [sorted, query, prov]);
  const selected = rows.find((r) => r.id === selectedId);
  const omitted = useMemo(() => omittedGeometryIds(cut), [cut]);

  if (status === 'none') {
    return (
      <div className="empty" data-testid="units-empty">
        <p><strong>Este período no tiene unidades censales.</strong></p>
        <p className="muted">
          Solo los cortes censales (1869–2010) traen unidades. Los períodos generales no tienen geometrías verificadas y
          no se dibujan unidades para ellos.
        </p>
      </div>
    );
  }
  if (status === 'loading') return <p role="status" data-testid="units-loading">Cargando unidades del corte…</p>;
  if (status === 'error') {
    return (
      <div className="notice notice--error" role="alert" data-testid="units-error">
        <p>{errorMessage ?? 'No se pudieron cargar las unidades.'}</p>
        {onRetry && <button type="button" className="btn" onClick={onRetry}>Reintentar</button>}
      </div>
    );
  }
  if (!cut) return null;

  return (
    <div>
      <p className="muted">{cut.tituloVisible}</p>
      {selected && (
        <UnitCard props={selected.props} cut={cut} catalog={catalog} source={source} onClear={() => onSelect(null, false)} />
      )}
      <form className="units-filter" role="search" aria-label="Buscar unidades" onSubmit={(e) => e.preventDefault()}>
        <label>
          Buscar por nombre o código
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
            autoComplete="off"
          />
        </label>
        <label>
          Provincia actual
          <select
            value={prov}
            onChange={(e) => {
              setProv(e.target.value);
              setLimit(PAGE);
            }}
          >
            <option value="">Todas</option>
            {provinces.map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </label>
      </form>
      <p className="muted" role="status" data-testid="units-count">
        {filtered.length === rows.length
          ? `${rows.length} unidades`
          : `${filtered.length} de ${rows.length} unidades`}
        {' '}· los nombres se muestran como figuran en la fuente
      </p>
      {filtered.length === 0 ? (
        <p className="empty">Ninguna unidad coincide con la búsqueda.</p>
      ) : (
        <ul className="unit-list" aria-label="Unidades censales del corte">
          {filtered.slice(0, limit).map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className="unit-list__item"
                aria-pressed={r.id === selectedId}
                data-unit-id={r.id}
                onClick={() => onSelect(r.id === selectedId ? null : r.id, true)}
              >
                <span>{r.props.nombre}</span>
                <span className="muted">
                  {r.props.prov_nombre_actual ?? `código ${r.props.prov_cod}`} · {r.props.link_original || 'sin LINK_'}{omitted.has(r.id) && ' · forma no dibujada'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {filtered.length > limit && (
        <button type="button" className="btn btn--ghost" onClick={() => setLimit((n) => n + PAGE)}>
          Mostrar más ({filtered.length - limit} restantes)
        </button>
      )}
      <ExcludedUnits cut={cut} />
      <OmittedGeometryUnits cut={cut} />
      <CensusWarnings cut={cut} catalog={catalog} compact showExcluded={false} />
    </div>
  );
}
