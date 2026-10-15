import type { HistoricalEvent, SourceReference } from '../domain/types';
import { EVENT_NATURE_LABEL } from '../domain/visualContract';
import { CategoryGlyph } from './CategoryGlyph';
import { ValidationBadge } from './Badges';
import { SourceList } from './SourceList';
import { UncertaintyBlock } from './UncertaintyBlock';

interface Props {
  events: HistoricalEvent[];
  sources: SourceReference[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function EventList({ events, sources, selectedId, onSelect }: Props) {
  if (events.length === 0) {
    return (
      <div className="empty" data-testid="events-empty">
        <p><strong>Sin acontecimientos documentados.</strong></p>
        <p className="muted">
          Un acontecimiento solo se incorpora con fecha y fuente verificadas. Si además tiene ubicación documentada,
          aparece como marcador en el mapa; si no, se lista acá sin marcador. No se completan lugares ni fechas para llenar el mapa.
        </p>
      </div>
    );
  }
  return (
    <ul className="events">
      {events.map((e) => {
        const selected = e.id === selectedId;
        const srcIds = new Set([...e.sourceIds, ...(e.location.status === 'documented' ? e.location.locationSourceIds : [])]);
        const srcs = [...srcIds]
          .map((id) => sources.find((s) => s.id === id))
          .filter((s): s is SourceReference => !!s);
        return (
          <li key={e.id} className="card event" data-selected={selected} data-event-id={e.id}>
            <h3>
              <CategoryGlyph category="point_event" size={16} /> {e.title}
            </h3>
            <p className="muted">
              {EVENT_NATURE_LABEL[e.nature]} · Acto: {e.actDate.label}
              {e.effectDate && <> · Efecto: {e.effectDate.label}</>}
            </p>
            <p>{e.summary}</p>
            <p><ValidationBadge status={e.validation.status} /></p>
            {e.location.status === 'documented' ? (
              <p>
                Lugar: {e.location.placeName} ({e.location.precision === 'exact' ? 'ubicación exacta' : 'ubicación aproximada'}){' '}
                <button type="button" className="link" aria-pressed={selected} onClick={() => onSelect(selected ? null : e.id)}>
                  {selected ? 'Quitar resaltado' : 'Ver en el mapa'}
                </button>
              </p>
            ) : (
              <p className="notice notice--info">Sin ubicación documentada: no se muestra en el mapa. {e.location.reason}</p>
            )}
            <UncertaintyBlock uncertainty={e.uncertainty} />
            <details>
              <summary>Fuentes y licencia ({srcs.length})</summary>
              <p className="muted">Licencia: {e.license.name}</p>
              <SourceList sources={srcs} empty="Sin fuentes." />
            </details>
          </li>
        );
      })}
    </ul>
  );
}
