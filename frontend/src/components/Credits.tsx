import type { AtlasData } from '../domain/types';
import { AuthorCredit } from './AuthorCredit';

/** Cierre del recorrido: alcance, atribución y estado de revisión. Nada se declara validado. */
export function Credits({ data, onTop, onSources }: { data: AtlasData; onTop: () => void; onSources: () => void }) {
  const cut = data.census?.cortes[0];
  return (
    <footer className="credits on-night">
      <div className="credits__inner">
        <h2 className="credits__title">Alcance y créditos</h2>
        <p className="credits__statement">{data.manifest.statement}</p>
        {cut && (
          <p className="credits__attr">
            <strong>Cartografía de los cortes:</strong> {cut.licencia.atribucion}{' '}
            <a href={cut.fuente.url} rel="noreferrer noopener" target="_blank">Fuente original</a> ·{' '}
            <a href={cut.licencia.url} rel="noreferrer noopener" target="_blank">{cut.licencia.nombre}</a>. Las geometrías
            se simplificaron y recortaron para la web.
          </p>
        )}
        <p className="credits__attr">
          <strong>Tipografía:</strong> Cormorant Garamond (SIL Open Font License 1.1). Los mapas no se generaron con inteligencia
          artificial: son las geometrías del paquete de datos.
        </p>
        <AuthorCredit />
        <p className="credits__actions">
          <button type="button" className="step__action" onClick={onSources}>Fuentes, licencias y cambios <span aria-hidden="true">→</span></button>
          <button type="button" className="step__action" onClick={onTop}>Volver al mapa <span aria-hidden="true">↑</span></button>
        </p>
      </div>
    </footer>
  );
}
