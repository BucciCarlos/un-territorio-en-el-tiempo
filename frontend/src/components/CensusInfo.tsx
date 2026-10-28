import type { CensusCutMeta, CensusUnitProperties, CensusViewerMetadata } from '../domain/census';
import { CENSUS_FLAG_LABEL, ESSENTIAL_WARNINGS } from '../domain/census';
import type { SourceReference } from '../domain/types';
import { SourceCard } from './SourceList';

/** Rótulo corto obligatorio + advertencias esenciales + el resto, con las limitaciones técnicas del corte. */
export function CensusWarnings({
  cut,
  catalog,
  compact = false,
  showExcluded = true,
}: {
  cut: CensusCutMeta;
  catalog: CensusViewerMetadata['advertencias'];
  compact?: boolean;
  showExcluded?: boolean;
}) {
  const essential = ESSENTIAL_WARNINGS.filter((c) => cut.advertencias.includes(c));
  const others = cut.advertencias.filter((c) => !(ESSENTIAL_WARNINGS as readonly string[]).includes(c));
  const lim = cut.limitacionesTecnicas;
  return (
    <div className="census-warnings" data-testid="census-warnings">
      <p className="notice notice--warn" role="note">
        <strong>{cut.etiquetaCorta}</strong>
      </p>
      {!compact && (
        <ul className="warning-list">
          {essential.map((c) => (
            <li key={c} data-warning={c}>
              <strong>{catalog[c]?.titulo}.</strong> {catalog[c]?.texto}
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary>{compact ? 'Todas las advertencias de este corte' : `Otras advertencias de este corte (${others.length})`}</summary>
        <ul className="warning-list">
          {(compact ? cut.advertencias : others).map((c) => (
            <li key={c} data-warning={c}>
              <strong>{catalog[c]?.titulo}.</strong> {catalog[c]?.texto}
            </li>
          ))}
        </ul>
        <h4>Limitaciones técnicas</h4>
        <ul className="warning-list">
          <li>{cut.tipoDivision}</li>
          <li>
            Las superficies no se muestran: la geometría fue simplificada ({lim.unidadesConDifAreaMayor5pct} unidades de este corte
            difieren más de 5 % de su superficie original).
          </li>
          <li>
            Se perdieron {lim.componentesMenoresPerdidos.n} islotes menores de 1 km² (≈ {lim.componentesMenoresPerdidos.area_total_km2.toLocaleString('es-AR')} km² en total).
          </li>
          {lim.reparadas.length > 0 && <li>{lim.reparadas.length} unidad(es) con geometría reparada tras simplificar.</li>}
        </ul>
        {showExcluded && <ExcludedUnits cut={cut} />}
        {showExcluded && <OmittedGeometryUnits cut={cut} />}
      </details>
    </div>
  );
}

/** E11-F: unidades que figuran en el corte pero cuya forma el mapa no dibuja por insuficiente fidelidad de la simplificación web. */
export function OmittedGeometryUnits({ cut }: { cut: CensusCutMeta }) {
  const omitted = cut.limitacionesTecnicas.geometriaOmitida ?? [];
  if (omitted.length === 0) return null;
  return (
    <div className="notice notice--info" data-testid="omitted-geometry-units">
      <strong>Unidades cuya forma no se dibuja en el mapa:</strong>
      <ul className="warning-list">
        {omitted.map((u) => (
          <li key={u.id}>«{u.nombre}»: {u.detalle}</li>
        ))}
      </ul>
    </div>
  );
}

export function ExcludedUnits({ cut }: { cut: CensusCutMeta }) {
  const ex = cut.limitacionesTecnicas.excluidas;
  if (ex.length === 0) return null;
  return (
    <div className="notice notice--info" data-testid="excluded-units">
      <strong>Unidades de la fuente sin geometría en el mapa:</strong>
      <ul className="warning-list">
        {ex.map((u, i) => (
          <li key={i}>
            «{u.DEPTO ?? 'sin nombre'}» (código provincia {u.PROV_COD ?? '—'}, LINK_ {u.LINK_ ?? '—'}): {u.detalle}
          </li>
        ))}
      </ul>
    </div>
  );
}

const MARCO_LABEL = {
  continental_o_proximo: 'Continental o próximo',
  insular_o_antartico: 'Insular o antártico',
} as const;

/** Ficha de una unidad: SOLO campos presentes en el archivo. */
export function UnitCard({
  props: p,
  cut,
  catalog,
  source,
  onClear,
}: {
  props: CensusUnitProperties;
  cut: CensusCutMeta;
  catalog: CensusViewerMetadata['advertencias'];
  source?: SourceReference;
  onClear: () => void;
}) {
  return (
    <section className="card unit-card" data-testid="unit-card" aria-labelledby="unit-card-title">
      <div className="unit-card__head">
        <h3 id="unit-card-title">{p.nombre}</h3>
        <button type="button" className="link" onClick={onClear}>Quitar selección</button>
      </div>
      <p className="muted">
        Unidad del corte censal {p.anio} · {cut.etiquetaCorta}
      </p>
      <dl className="facts">
        <dt>Nombre en la fuente</dt>
        <dd>{p.nombre}</dd>
        <dt>Provincia actual (no la de la época)</dt>
        <dd>
          {p.prov_nombre_actual ?? 'Sin provincia actual'} · código {p.prov_cod}
          {p.prov_cod === '99' && ' (convención del autor: no es una provincia)'}
        </dd>
        <dt>Código original (LINK_)</dt>
        <dd>{p.link_original ? p.link_original : 'Sin código en la fuente'}</dd>
        <dt>Identificador en el visor</dt>
        <dd>
          <code>{p.id}</code> <span className="muted">— no es estable entre cortes</span>
        </dd>
        {p.tipo_unidad && (
          <>
            <dt>Tipo de unidad (Capital Federal)</dt>
            <dd>{p.tipo_unidad.replace(/_/g, ' ')}</dd>
          </>
        )}
        <dt>Marco</dt>
        <dd>
          {MARCO_LABEL[p.marco]} <span className="muted">— clasificado por nombre al procesar</span>
        </dd>
        {p.terr1947 !== undefined && (
          <>
            <dt>Agrupación TERR1947 (autor)</dt>
            <dd>{p.terr1947}</dd>
          </>
        )}
      </dl>
      {p.flags.length > 0 && (
        <ul className="warning-list" aria-label="Particularidades de esta unidad">
          {p.flags.map((f) => (
            <li key={f} data-flag={f}>
              <strong>{CENSUS_FLAG_LABEL[f].label}.</strong> {CENSUS_FLAG_LABEL[f].text}
              {CENSUS_FLAG_LABEL[f].warning && catalog[CENSUS_FLAG_LABEL[f].warning!] && ` ${catalog[CENSUS_FLAG_LABEL[f].warning!]!.texto}`}
            </li>
          ))}
        </ul>
      )}
      {p.marco === 'insular_o_antartico' && catalog.INSULAR_Y_ANTARTICO && (
        <p className="notice notice--info">
          <strong>{catalog.INSULAR_Y_ANTARTICO.titulo}.</strong> {catalog.INSULAR_Y_ANTARTICO.texto}
        </p>
      )}
      {cut.limitacionesTecnicas.geometriaOmitida?.filter((u) => u.id === p.id).map((u) => (
        <p key={u.id} className="notice notice--warn" role="note" data-testid="unit-geometry-omitted">
          <strong>Forma no dibujada.</strong> {u.detalle}
        </p>
      ))}
      <p className="muted">No se muestran superficies: la geometría está simplificada y no sirve para medir.</p>
      <details>
        <summary>Fuente y licencia</summary>
        <p className="muted">
          Archivo original: {cut.fuente.archivoOriginal}. {cut.licencia.nombre}.
        </p>
        <p className="source__attr"><strong>Atribución:</strong> {cut.licencia.atribucion}</p>
        {source ? <ul className="source-list"><SourceCard source={source} /></ul> : null}
      </details>
    </section>
  );
}
