import { useId, useRef, useState } from 'react';
import type { HistoricalResource, ResourcesPackage } from '../domain/resources';
import { Citation } from '../bibliography/Bibliography';
import { useBuildKind } from './buildMode';

const ZOOMS = [1, 1.6, 2.4, 3.6];

const mib = (bytes: number) => `${(bytes / 1048576).toFixed(1).replace('.', ',')} MiB`;
const join = (base: string, path: string) => `${base.replace(/\/?$/, '/')}recursos/${path}`;

/**
 * Visor de un facsímil de época: zoom y desplazamiento con teclado, sin georreferenciar ni superponer al mapa. El documento es la
 * representación de su autor; la interfaz lo dice antes de mostrarlo y no convierte sus líneas en geometrías.
 */
function FacsimileViewer({ r, dataBase }: { r: HistoricalResource; dataBase: string }) {
  const [zoom, setZoom] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const id = useId();
  const f = r.archivo!;
  const src = join(dataBase, f.path);
  const alt = `Facsímil del mapa «Argentine Republic, Chili, Uruguay and Paraguay», de J. H. Colton, 1855. Documento de época: sus colores y líneas son la representación de su autor, no fronteras verificadas.`;
  return (
    <div className="doc-viewer" data-testid="doc-viewer">
      <div className="doc-viewer__tools" role="group" aria-label="Zoom del documento">
        <button type="button" className="btn btn--ghost" onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))} disabled={zoom === ZOOMS.length - 1} data-testid="doc-zoom-in">
          Acercar
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setZoom((z) => Math.max(0, z - 1))} disabled={zoom === 0} data-testid="doc-zoom-out">
          Alejar
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => { setZoom(0); scroller.current?.scrollTo?.({ top: 0, left: 0 }); }} disabled={zoom === 0} data-testid="doc-zoom-fit">
          Ver completo
        </button>
        <span className="doc-viewer__zoom" role="status" data-testid="doc-zoom-level">Zoom ×{ZOOMS[zoom]!.toString().replace('.', ',')}</span>
      </div>
      <div
        ref={scroller}
        className="doc-viewer__frame"
        tabIndex={0}
        role="region"
        aria-labelledby={`${id}-cap`}
        data-testid="doc-frame"
      >
        <img
          src={src}
          alt={alt}
          width={f.ancho}
          height={f.alto}
          loading="lazy"
          decoding="async"
          style={{ width: `${ZOOMS[zoom]! * 100}%` }}
          onLoad={() => setLoaded(true)}
          data-testid="doc-image"
          data-loaded={loaded}
        />
      </div>
      <p className="doc-viewer__cap" id={`${id}-cap`}>
        Con el documento enfocado, las flechas lo desplazan. {mib(f.bytes)} · {f.ancho}×{f.alto} px · archivo original sin modificar.{' '}
        <a href={src} target="_blank" rel="noreferrer noopener" data-testid="doc-original">Abrir el original en una pestaña nueva<span className="sr-only"> (se abre en una pestaña nueva)</span></a>
      </p>
    </div>
  );
}

function ResourceCard({ r, dataBase }: { r: HistoricalResource; dataBase: string }) {
  const review = useBuildKind() === 'review';
  return (
    <article className="resource" data-testid={`resource-${r.id}`} data-resource-id={r.id}>
      <p className="eyebrow">{r.tipo === 'facsimil' ? 'Documento de época' : 'Evidencia arqueológica'} · {r.fecha}</p>
      <h3 className="resource__title">{r.titulo}</h3>
      {__BUILD_MODE__ !== 'public' && review && (
        <p className="story-badges">
          <span className="badge badge--warn">Recurso de 6O · clase {r.clase6O} de investigación</span>{' '}
          <span className="badge badge--warn">En revisión local · no aprobado</span>
        </p>
      )}
      <p className="notice notice--info" data-testid="resource-explain">{r.explicacion}</p>
      {r.tipo === 'facsimil' && r.archivo && <FacsimileViewer r={r} dataBase={dataBase} />}
      {r.ubicacion && (
        <p className="notice notice--warn" data-testid="resource-location">
          <strong>Sin ubicación en el mapa.</strong> {r.ubicacion.motivo} Superficie descrita por la fuente: {r.ubicacion.superficieDescrita}.
        </p>
      )}
      <h4>Autoría y fuente</h4>
      <p>{r.autoria}. <Citation alias={`recurso:${r.id}`} /></p>
      <h4>Qué no es</h4>
      <ul className="warning-list" data-testid="resource-limits">{r.limites.map((l) => <li key={l}>{l}</li>)}</ul>
      <footer className="notes" data-testid="resource-rights">
        <h3 className="notes__title">Derechos y atribución</h3>
        <p className="notes__line"><strong>Estado:</strong> {r.derechos.estado}.</p>
        {r.derechos.escaneo && <p className="notes__line"><strong>Escaneo:</strong> {r.derechos.escaneo}.</p>}
        <p className="notes__line"><strong>Atribución sugerida:</strong> {r.derechos.sugerencia}</p>
        <p className="notes__line"><strong>Alcance:</strong> {r.derechos.alcance}</p>
        {__BUILD_MODE__ !== 'public' && review && <p className="notes__line">Revisión pendiente: {(r.revisionPendiente ?? []).join(', ')}. Publicación no aprobada.</p>}
        {r.archivo && <p className="notes__line">SHA-256 del archivo: <code>{r.archivo.sha256}</code></p>}
      </footer>
    </article>
  );
}

/** Pestaña «Documentos»: recursos históricos que se consultan junto a la escena. */
export function ResourcesView({ pkg, ids, dataBase }: { pkg: ResourcesPackage; ids: string[]; dataBase: string }) {
  const list = pkg.recursos.filter((r) => ids.includes(r.id));
  return (
    <section data-testid="resources-view">
      <h2 className="panel__title">Documentos de época y evidencias</h2>
      <p className="notice notice--info">
        Se consultan <strong>como documentos</strong>: ni se superponen al mapa actual, ni se georreferencian, ni sus líneas se convierten en fronteras.
      </p>
      {list.map((r) => <ResourceCard key={r.id} r={r} dataBase={dataBase} />)}
    </section>
  );
}
