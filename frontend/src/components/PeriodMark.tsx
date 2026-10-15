/** Marca de agua de la parada elegida: numeral o año grande detrás del mapa. Decorativa; la parada se anuncia en la regla y el panel. */
export function PeriodMark({ label, kind, markKey }: { label: string; kind: string; markKey: string }) {
  const size = label.length <= 4 ? 'year' : label.length <= 9 ? 'short' : 'long';
  return (
    <div className="period-mark" aria-hidden="true" data-size={size} data-kind={kind}>
      <span key={markKey} className="period-mark__text">{label}</span>
    </div>
  );
}
