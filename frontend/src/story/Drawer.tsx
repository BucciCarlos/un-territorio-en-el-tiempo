import { SceneSymbolCards } from '../symbols/SceneSymbolCards';
import { symbolsForScene } from '../symbols/catalog';
import { HistoricalEvidence } from './HistoricalEvidence';
import { forwardRef, useRef, type KeyboardEvent } from 'react';
import type { AtlasData } from '../domain/types';
import type { PanelTab } from '../state/atlasReducer';
import { HistoryPanel } from '../components/HistoryPanel';
import { SourceList } from '../components/SourceList';
import { Citation } from '../bibliography/Bibliography';
import { censusByLayer } from '../state/selectors';
import { CURRENT_REFERENCE_LAYER_ID, type HistoryStop } from '../history/model';
import type { Scene, SceneEvent } from './scenes';
import type { NarrativeGeoPackage } from '../domain/narrativeGeo';
import type { EventSourceRef } from '../domain/narrativeEvents';
import { CorrectionNote, EventCard, RefSources, STATE_SHORT, SymbolsView } from './EventViews';
import { ResourcesView } from './Resources';
import { useReviewUI } from './buildMode';
import { EvidenceCardView, evidenceCardsFor } from './IndigenousInfo';
import type { GeoBase } from '../domain/geoBase';
import { EstadoTerritorial } from './EstadoTerritorial';
import { SobreEsteAtlasButton } from './SobreEsteAtlas';
import { cleanRights, isPublicView } from './publicText';
import type { VistaEstado } from '../temporal/estadoAtlas';

export type DrawerTab = 'censo' | 'ia' | 'escena' | 'ficha' | 'simbolos' | 'lectura' | 'periodo' | 'fuentes' | 'documentos' | 'campeones' | 'mapa';

interface Props {
  censusMode?: boolean;
  open: boolean;
  data: AtlasData;
  scene: Scene;
  /** Acontecimiento con ficha abierta (en foco en la escena o elegido en la lista). */
  activeEvent: SceneEvent | null;
  tab: DrawerTab;
  onTab: (t: DrawerTab) => void;
  onClose: () => void;
  onOpenEvent: (key: string) => void;
  onFocusEvent: (key: string) => void;
  /** Portada: el cajón solo ofrece «Mapa y límites» (no hay escena). */
  cover?: boolean;
  showProvinces: boolean;
  /** Destinos de cámara 6I (candidatos): sus decisiones humanas pendientes y atribuciones. */
  geo?: NarrativeGeoPackage;
  /** URL base de los datos (los documentos de época se piden solo al abrir su pestaña). */
  dataBase: string;
  /** Capa opcional «Campeones del mundo» (apagada por defecto) y su estado de lectura compartido con las estrellas del mapa. */
  championsOn: boolean;
  onToggleChampions: () => void;
  /** Base geográfica física (7A), para mostrar su procedencia y licencia. */
  geoBase?: GeoBase | null;
  /** E4: estado territorial de la fecha consultada (null si la entrada no consulta ninguno o la compilación es pública). */
  estado?: VistaEstado | null;
}

/** 7T-E: «Campeones del mundo» ya no es una pestaña: su lectura es un panel propio sobre el mapa (`cultural` se conserva por compatibilidad de la llamada). */
export const drawerTabs = (o: { fichaOpen: boolean; symbols: boolean; readings: boolean; resources?: boolean; period?: boolean; cultural: boolean; cover: boolean; census?: boolean }): Array<{ id: DrawerTab; label: string }> =>
  o.census ? [{ id: 'censo', label: 'Censo' }] : o.cover
    ? [{ id: 'mapa', label: 'Mapa y límites' }]
    : [
        { id: 'ia', label: 'Uso de IA' },
        { id: 'escena', label: 'Escena' },
        ...(o.fichaOpen ? [{ id: 'ficha' as const, label: 'Ficha' }] : []),
        ...(o.symbols ? [{ id: 'simbolos' as const, label: 'Símbolos' }] : []),
        ...(o.readings ? [{ id: 'lectura' as const, label: 'Lectura' }] : []),
        ...(o.resources ? [{ id: 'documentos' as const, label: 'Documentos' }] : []),
        ...(o.period === false ? [] : [{ id: 'periodo' as const, label: 'Período' }]),
        { id: 'fuentes', label: 'Fuentes' },
        { id: 'mapa', label: 'Mapa y límites' },
      ];

/** «Uso de IA» es una pestaña global y permanente: va primera en todos los modos (escenas, portada, epílogo y cortes censales). */
export const IA_TAB: { id: DrawerTab; label: string } = { id: 'ia', label: 'Uso de IA' };
export const withIaFirst = (list: Array<{ id: DrawerTab; label: string }>): Array<{ id: DrawerTab; label: string }> => [IA_TAB, ...list.filter((t) => t.id !== 'ia')];

const GATE_LABEL: Record<string, string> = __BUILD_MODE__ === 'public' ? {} : {
  editorial: 'Revisión editorial',
  historical: 'Revisión histórica',
  geographic: 'Evidencia geográfica',
  geography: 'Evidencia geográfica',
  rights: 'Derechos',
  publication: 'Publicación',
};
const GATE_VALUE: Record<string, string> = __BUILD_MODE__ === 'public' ? {} : { pending: 'pendiente', not_approved: 'no aprobada', not_applicable: 'no aplica', approved: 'aprobada', rejected: 'rechazada' };

function SceneTab({ scene, data, onOpenEvent, onFocusEvent }: { scene: Scene; data: AtlasData; onOpenEvent: (key: string) => void; onFocusEvent: (key: string) => void }) {
  const review = useReviewUI();
  const malvinas = scene.chapterId === 'cap-7' ? data.editorial?.threads.find((t) => t.id === 'malvinas') : undefined;
  return (
    <section data-testid="scene-tab">
      <p className="eyebrow">{scene.kicker}</p>
      <h2 className="panel__title">{scene.title}</h2>
      {__BUILD_MODE__ !== 'public' && review && (
        <section className="notice notice--warn review-info" data-testid="scene-review-info" aria-label="Información de revisión">
          <p className="review-info__tag">Información de revisión · no forma parte de la narración</p>
          <p>
            <span className="badge badge--warn" data-testid="scene-status">{scene.badge}</span>{' '}
            <span className="badge badge--neutral">Etapa histórica {scene.periodId.replace('gp-', '')}</span>
          </p>
          <p data-testid="scene-gates-note">
            Propuesta narrativa con correcciones propuestas. <strong>Ninguna revisión está aprobada</strong> (editorial, histórica, de derechos ni de publicación) y nada de esto está listo para publicar.
          </p>
          {scene.correction && (
            <p data-testid="scene-correction" data-grupo={scene.correction.grupo}>
              <strong>{scene.correction.label}.</strong>{' '}
              {scene.correction.grupo === 'A' && 'Es una versión textual acotada, lista para revisión humana: no es una aprobación y no cubre todas las afirmaciones originales.'}
              {scene.correction.grupo === 'B' && `Esta escena sigue pendiente: el texto es un borrador para discutir, no una versión completa. Falta: ${scene.correction.pending ?? 'revisión especializada'}`}
              {scene.correction.grupo === 'C' && `No se muestra su desarrollo ni sus acontecimientos mientras siga excluida. Motivo registrado: ${scene.correction.pending ?? 'reserva editorial'}`}
            </p>
          )}
        </section>
      )}
      <h3>Fecha</h3>
      <p>{scene.dateLine}</p>
      {!scene.excluded && (
        <>
          <h3>Qué comprender</h3>
          <p data-testid="scene-comprehension">{scene.comprehension}</p>
          <h3>Ampliación</h3>
          <p data-testid="scene-expand">{scene.expand}</p>
        </>
      )}
      {scene.protagonists.length > 0 && (
        <>
          <h3>Protagonistas o actores colectivos</h3>
          <ul className="warning-list">{scene.protagonists.map((p) => <li key={p}>{p}</li>)}</ul>
        </>
      )}
      <h3>Acontecimientos de esta escena ({scene.events.length})</h3>
      <ul className="card-list" data-testid="scene-hechos">
        {scene.events.map((e) => (
          <li key={e.key} className="source" data-hecho-id={e.id} data-event-key={e.key}>
            <p className="source__title">{e.title}</p>
            <p className="source__note"><strong>Fecha{__BUILD_MODE__ !== 'public' && review ? (e.correction?.date ? ' (corrección propuesta por 6L)' : ' según el paquete') : ''}:</strong> {e.date}</p>
            {(review || e.frame) && (
              <p className="muted">
                {__BUILD_MODE__ !== 'public' && review && <span className={`badge badge--${e.state === 'condicionado' || e.retained ? 'warn' : 'neutral'}`}>{STATE_SHORT[e.state]}</span>} {e.place.noteShort}
              </p>
            )}
            {e.retained ? (
              <p className="notice notice--warn" data-testid="hecho-retenido">
                Retenido: se lo mantiene como <strong>condicionado</strong> (requiere verificación). Se nombra, pero no se presenta como hecho establecido.
              </p>
            ) : (
              <p>
                <button type="button" className="btn btn--ghost" onClick={() => onOpenEvent(e.key)}>Abrir ficha, contexto y fuentes</button>
                {e.frame && <button type="button" className="btn btn--ghost" onClick={() => onFocusEvent(e.key)}>Llevar la cámara</button>}
              </p>
            )}
          </li>
        ))}
      </ul>
      {__BUILD_MODE__ !== 'public' && review && malvinas && (
        <>
          <h3>Tres planos que no se mezclan</h3>
          <ul className="warning-list" data-testid="scene-planes">
            {malvinas.planes.map((p) => <li key={p.id}><strong>{p.title}:</strong> pendiente. {p.needs}</li>)}
          </ul>
        </>
      )}
      {__BUILD_MODE__ !== 'public' && review && (
        <>
          <h3>Estado de revisión</h3>
          <dl className="facts" data-testid="scene-review">
            {Object.entries(scene.review).map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}>
                <dt>{GATE_LABEL[k] ?? k}</dt>
                <dd><span className={`badge badge--${v === 'approved' ? 'ok' : 'warn'}`}>{GATE_VALUE[v] ?? v}</span></dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {scene.rights && cleanRights(scene.rights, isPublicView(review)) && (
        <>
          <h3>Derechos y restricciones</h3>
          <p className="muted" data-testid="scene-rights">{cleanRights(scene.rights, isPublicView(review))}</p>
        </>
      )}
      {__BUILD_MODE__ !== 'public' && review && scene.geo && scene.geo.decisiones.length > 0 && (
        <>
          <h3>Revisión humana pendiente (ubicación de la cámara)</h3>
          <ul className="warning-list" data-testid="scene-decisions">
            {scene.geo.decisiones.map((d) => (
              <li key={d.id}>
                <strong>{d.prioridad} · {d.titulo}.</strong> {d.hallazgo}{' '}
                <em>Propuesta, no aplicada: {d.decisionPropuesta}</em>{' '}
                <span className="badge badge--warn">{d.bloqueaPublicacion ? 'bloquea la publicación' : 'pendiente'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Qué dibuja (y qué no dibuja) el mapa, cómo se encuadró la cámara y la atribución de la cartografía. */
function MapNotes({ data, scene, cover, showProvinces, geo, geoBase, estado }: { data: AtlasData; scene: Scene; cover: boolean; showProvinces: boolean; geo?: NarrativeGeoPackage; geoBase?: GeoBase | null; estado?: VistaEstado | null }) {
  const review = useReviewUI();
  const areasNote = __BUILD_MODE__ === 'public' ? null : (data.narrativeAreas?.regimes[scene.id]?.note ?? null);
  const cards = __BUILD_MODE__ !== 'public' && review ? evidenceCardsFor(scene, data.narrativeEvents, data.resources) : [];
  const cut = censusByLayer(data)[CURRENT_REFERENCE_LAYER_ID];
  const src = cut ? data.sources.find((s) => s.id === cut.fuente.id) : undefined;
  const framed = scene.frame.kind === 'point';
  return (
    <section data-testid="map-notes">
      <h2 className="panel__title">Mapa y límites</h2>
      {estado && !cover && <EstadoTerritorial vista={estado} />}
      <h3>Qué dibuja este mapa: cuatro categorías distintas</h3>
      <ul className="warning-list" data-testid="notes-layers">
        <li><strong>Referencia actual.</strong> Contorno y divisiones provinciales aproximados, derivados de la base 2010. Las divisiones se muestran solo al activar «Mostrar límites actuales»; no son límites oficiales IGN ni describen la organización de una época anterior o el control efectivo.</li>
        {data.narrativeAreas && __BUILD_MODE__ !== 'public' && <li><strong>Prototipo interno de diseño (manchas).</strong> Solo en la vista local de revisión, y de forma automática en la escena inicial: manchas difusas dibujadas por el frontend <em>sin respaldo documental</em>; no son evidencia ni representan a ningún pueblo en ninguna fecha, no se retiran por la presencia colonial y quedan excluidas de toda compilación pública. {data.narrativeAreas.basis} Se activa con «Prototipo: manchas de pueblos».</li>}
        <li><strong>Jurisdicción colonial o división de época.</strong> <em>No se dibuja ninguna:</em> no hay geometría verificada y autorizada de virreinatos, gobernaciones, intendencias ni provincias de época, y no se las reemplaza con provincias actuales.{__BUILD_MODE__ !== 'public' && ' La vista local puede mostrar documentos históricos de investigación, con fecha y reservas en su leyenda; no acreditan vigencia posterior.'}</li>
        <li><strong>Ciudades.</strong> Puntos en la ubicación de la ciudad <em>actual</em>: orientan, no marcan el sitio de la fundación ni del hecho.</li>
      </ul>
      {geoBase && (
        <section data-testid="notes-geobase" aria-label="Base geográfica física">
          <h3>Base geográfica física (orientación)</h3>
          <p>{geoBase.warning}</p>
          <p className="muted"><strong>Licencia:</strong> {geoBase.licencia.nombre}. {geoBase.atribucion}</p>
          <ul className="warning-list" data-testid="notes-geobase-sources">
            {geoBase.fuentes.map((f) => (
              <li key={f.id}><strong>{f.capa}:</strong> <Citation alias={`naturalearth:${f.id}`} locators={[f.capa]} /> (Natural Earth v. {f.versionNaturalEarth}). {f.uso} <em>{f.cautela}</em></li>
            ))}
          </ul>
        </section>
      )}
      <p className="notice notice--info" data-testid="notes-provinces">
        <strong>Límites actuales (referencia):</strong> {showProvinces ? 'visibles' : 'ocultos'}. Son las provincias de hoy, aproximadas con las unidades de la base censal de 2010; sirven para ubicarse, no para decir cómo estaba dividido el territorio cuando ocurrió lo que se cuenta.
        El interruptor «Mostrar límites actuales» solo gobierna estas líneas: no oculta ni muestra ninguna capa histórica, y su estado se conserva al cambiar de escena.
      </p>
      {__BUILD_MODE__ !== 'public' && review && !cover && cards.length > 0 && (
        <section data-testid="notes-indigenous-evidence" aria-label="Pueblos originarios: evidencia documentada de esta escena">
          <h3>Pueblos originarios: evidencia documentada de esta escena</h3>
          <p className="muted">Fichas con fuente, precisión y reservas. Ninguna se ubica en el mapa ni dibuja un área: se consultan aquí o desde la franja «Evidencia documentada» del mapa.</p>
          {cards.map((c) => <EvidenceCardView key={c.id} card={c} headingLevel={4} />)}
        </section>
      )}
      {!cover && areasNote && (
        <p className="notice notice--warn" data-testid="notes-areas">
          <strong>Prototipo interno en esta escena:</strong> {areasNote} Revisión histórica, editorial y consulta con pueblos indígenas: <strong>pendientes</strong>. No es cartografía ni evidencia y no representa a ningún pueblo.
        </p>
      )}
      {!cover && (
        <>
          <h3>Evidencia geográfica de esta escena</h3>
          {/* E17: en la edición pública no se muestran códigos internos de fase («según 6I»). La corrección de fondo es del dato (correcciones.json); esto es una red de seguridad de presentación. */}
          <p data-testid="notes-evidence">{review ? scene.map.evidence : scene.map.evidence.replace(/\s+según\s+[5-7][A-Z]\b/g, '')}</p>
          <p className="muted"><strong>Precisión:</strong> {scene.map.precision}</p>
          <h3>Cámara</h3>
          {__BUILD_MODE__ !== 'public' && review && <p className="muted"><strong>Intención narrativa:</strong> {scene.map.camera}</p>}
          {framed ? (
            <p data-testid="notes-basis">{scene.frame.kind === 'point' ? scene.frame.basis : ''}</p>
          ) : (
            <p data-testid="notes-basis">
              En esta versión la cámara muestra la vista general: no hay una localización respaldada por el paquete de datos. {scene.events.some((e) => e.frame) && 'Algunos acontecimientos de la escena tienen su propio destino de cámara (botones con su año en la escena).'}
            </p>
          )}
        </>
      )}
      {!cover && geo && scene.geo && (
        <>
          <h3>{__BUILD_MODE__ !== 'public' && review ? 'Destino de cámara (ubicación candidata, en revisión)' : 'Ubicación de referencia de la cámara'}</h3>
          <p data-testid="notes-geo-class">
            <span className="badge badge--warn">{scene.geo.clase.replace(/_/g, ' ')}</span>{' '}
            {scene.geo.principalId && geo.points[scene.geo.principalId] ? (
              <>Destino principal: <strong>{geo.points[scene.geo.principalId]!.name}</strong>. </>
            ) : (
              <>{scene.geo.motivoSinAncla ?? 'Sin destino asignado.'} La cámara se queda en la vista general. </>
            )}
            Un destino de cámara no es un marcador del acontecimiento: una ciudad o pueblo actual no es el emplazamiento histórico, y una región aproximada no es un territorio.
          </p>
          {frameDetails(scene, geo)}
        </>
      )}
      {__BUILD_MODE__ !== 'public' && review && geo && (
        <p className="notice notice--warn" data-testid="notes-geo-pending">
          <strong>Información de revisión:</strong> {geo.counts.decisionesPendientes} decisiones humanas de la georreferenciación (editoriales, históricas, geográficas, de derechos) siguen abiertas; ninguna se resolvió en esta
          versión. Además se registran discrepancias de fechas y alcances entre escenas, y {geo.anomaliasCsv6C.length} fichas de fuentes del paquete 6C con campos desalineados ({geo.anomaliasCsv6C.join(', ')}). Nada de esto se corrigió
          aquí: están en el paquete de investigación para su revisión.
        </p>
      )}
      <h3>Cartografía de referencia</h3>
      {cut && (
        <p className="source__attr" data-testid="notes-attribution">
          <strong>Contorno y límites provinciales:</strong> {cut.licencia.atribucion}{' '}
          <Citation alias={`general:${cut.fuente.id}`} /> · {cut.licencia.nombre} {isPublicView(review) ? '(declarada por la fuente)' : '(declarada en la fuente; correspondencia del paquete 3B y versión remota pendientes)'}. El contorno se fundió a partir de las unidades de 2010 procesadas para la web y los límites provinciales se derivaron de sus lados compartidos, sin recortarlos a un contorno anterior (cambios respecto del original).
        </p>
      )}
      {(scene.frame.kind === 'point' || scene.events.some((e) => e.frame?.kind === 'point')) && (
        <p className="source__attr" data-testid="notes-places-credits">
          <strong>Lugares de referencia (puntos y localidades de hoy):</strong> Servicio Georef y GeoNames (CC BY 4.0), OpenStreetMap (ODbL, © colaboradores de OpenStreetMap) y Wikidata (CC0).
          Orientan; no son el sitio histórico.{scene.placeId ? ' El detalle y la licencia de cada referencia están en «Localización de esta escena».' : ''}
        </p>
      )}
      {src && <SourceList sources={[src]} empty="" />}
      <h3>{__BUILD_MODE__ !== 'public' && review ? 'Alcance de esta versión de revisión' : 'Alcance'}</h3>
      <p className="notice notice--warn" data-testid="completeness-note">{data.manifest.statement}</p>
      <p className="muted">
        Tipografía: Cormorant Garamond (SIL Open Font License 1.1). El mapa no se generó con inteligencia artificial: es la geometría {isPublicView(review) ? 'de los datos cartográficos del proyecto' : 'del paquete de datos'}. Las divisiones censales
        1869–2010 se exploran en este mismo mapa y no son las provincias ni las jurisdicciones de cada época.
      </p>
    </section>
  );
}

/** Detalle del encuadre vigente: método, precisión, confianza y atribución de cada coordenada usada. */
function frameDetails(scene: Scene, geo: NarrativeGeoPackage) {
  const ids = scene.frame.kind === 'point' && !scene.frame.pointId.startsWith('lugar-') ? [scene.frame.pointId] : [];
  if (ids.length === 0) return null;
  return (
    <ul className="source-list" data-testid="notes-geo-points">
      {ids.map((id) => {
        const p = geo.points[id];
        if (!p) return null;
        return (
          <li key={id} className="source">
            <p className="source__title">{p.name}</p>
            <p className="source__note"><strong>Clase:</strong> {p.clase.replace(/_/g, ' ')} · <strong>precisión:</strong> {p.precision.replace(/_/g, ' ')} · <strong>confianza:</strong> {p.confianza}{p.errorMetros === null ? ' · error no certificado por la fuente' : ` · error ≈ ${p.errorMetros} m`}</p>
            <p className="source__note"><strong>Método:</strong> {p.metodo.replace(/_/g, ' ')}. {p.justificacion}</p>
            <p className="source__attr"><strong>Atribución ({p.licencia}):</strong> {p.atribucion}</p>
            <Citation alias={`6I:${p.fuenteCoordenadas}@${p.id}`} locators={[p.metodo, p.precision]} />
          </li>
        );
      })}
    </ul>
  );
}

/** Fuentes de todos los acontecimientos de la escena, sin repetir. */
function sceneSourceRefs(scene: Scene): EventSourceRef[] {
  const m = new Map<string, EventSourceRef>();
  for (const e of scene.events) {
    for (const r of e.record.sources ?? []) {
      const cur = m.get(r.ref);
      if (!cur) m.set(r.ref, { ref: r.ref, locators: [...r.locators], lectura: r.lectura });
      else for (const l of r.locators) if (!cur.locators.includes(l)) cur.locators.push(l);
    }
  }
  return [...m.values()];
}


const KIND_LABEL: Record<string, string> = {
  sitio_verificado: 'Sitio verificado',
  coordenada_propuesta: 'Coordenada propuesta',
  region_aproximada: 'Región aproximada',
  emplazamiento_desconocido: 'Emplazamiento desconocido',
  referencia_contemporanea: 'Referencia contemporánea',
};
const STATUS_LABEL: Record<string, string> = { verificada: 'verificada', documentada: 'documentada', propuesta: 'propuesta', en_disputa: 'en disputa', descartada: 'descartada' };

/** Localización de la escena (7B-1): región, hipótesis (cada una con su precisión, fuentes y licencia) y referencias de HOY, claramente separadas. */
function PlaceNotes({ data, scene }: { data: AtlasData; scene: Scene }) {
  const review = useReviewUI();
  const pl = scene.placeId ? data.places?.places.find((p) => p.id === scene.placeId) : undefined;
  const pkg = data.places;
  if (!pl || !pkg) return null;
  const src = (refs: Array<{ ref: string; aporta: string }>) => (
    <ul className="source-list">
      {refs.map((r) => {
        const s = pkg.sources[r.ref];
        return s ? (
          <li key={r.ref} className="source">
            <p className="source__title"><Citation alias={`lugares:${r.ref}`} locators={[r.aporta]} /></p>
            <p className="source__note"><strong>Aporta:</strong> {r.aporta}. <strong>Licencia:</strong> {s.licencia}.{s.nota ? ` ${s.nota}` : ''}</p>
          </li>
        ) : null;
      })}
    </ul>
  );
  return (
    <section data-testid="notes-place" aria-label={`Localización: ${pl.title}`}>
      <h3>Localización de esta escena: {pl.title}</h3>
      <p className="notice notice--info" data-testid="notes-place-aid">{pl.view?.note}</p>
      <p className="muted"><strong>Intervalo:</strong> {pl.interval.label}{!isPublicView(review) && <> · <strong>estado editorial:</strong> {pl.editorialState === 'aprobada' ? 'aprobada por el autor' : 'en revisión local, sin aprobar'}</>}</p>
      <h4>Qué se sabe del lugar histórico (hipótesis)</h4>
      <ul className="warning-list" data-testid="notes-place-hypotheses">
        {pl.hypotheses.map((h) => (
          <li key={h.id} data-testid={`place-hypothesis-${h.id}`} data-kind={h.kind} data-status={h.status}>
            <strong>{h.name}</strong> — {KIND_LABEL[h.kind]} · {STATUS_LABEL[h.status]}.{' '}
            {h.regionDescription ?? h.unknownReason}
            <details>
              <summary>Razonamiento, precisión y fuentes</summary>
              <p>{h.reasoning}</p>
              <p><strong>Evidencia:</strong> {h.evidence}</p>
              <p><strong>Precisión:</strong> {h.precision}</p>
              {h.warning && <p className="notice notice--warn"><strong>Advertencia:</strong> {h.warning}</p>}
              <p className="muted"><strong>Licencia:</strong> {h.licencia}</p>
              {src(h.sources)}
            </details>
          </li>
        ))}
      </ul>
      <h4>Referencias de hoy (orientan; no son el sitio histórico)</h4>
      <ul className="warning-list" data-testid="notes-place-references">
        {pl.references.map((r) => (
          <li key={r.id} data-testid={`place-reference-${r.id}`}>
            <strong>{r.name}</strong> — {KIND_LABEL[r.kind]}: {r.refersTo}. <span className="muted">({r.coordinates[1].toFixed(4)}°, {r.coordinates[0].toFixed(4)}°)</span>
            <details>
              <summary>Evidencia, precisión y fuentes</summary>
              <p><strong>Evidencia:</strong> {r.evidence}</p>
              <p><strong>Precisión:</strong> {r.precision}</p>
              <p className="notice notice--warn"><strong>Advertencia:</strong> {r.warning}</p>
              {r.crossCheck && <p className="muted"><strong>Contraste:</strong> {r.crossCheck.fuente}, a {r.crossCheck.distanceMeters.toLocaleString('es-AR')} m.</p>}
              <p className="muted"><strong>Licencia:</strong> {r.licencia}</p>
              {src(r.sources)}
            </details>
          </li>
        ))}
      </ul>
      {review && (pl.pending ?? []).length > 0 && (
        <>
          <h4>Pendiente de verificación</h4>
          <ul className="warning-list" data-testid="notes-place-pending">{(pl.pending ?? []).map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      )}
    </section>
  );
}

/** Contenido de la pestaña «Uso de IA» (texto sin cambios). Lo usan el cajón y el panel de censos. */
export function UsoIaPanel() {
  return (
    <section data-testid="credits-ia">
      <h3>Desarrollo del proyecto y uso de inteligencia artificial</h3>
      <p><em>Un territorio en el tiempo</em> nació de una idea personal: crear una herramienta interactiva que permita explorar y comprender cómo se fue formando el territorio argentino a lo largo de la historia.</p>
      <p>Durante su desarrollo definí el enfoque educativo, seleccioné los acontecimientos y procesos que quería representar, establecí cómo debía funcionar la exploración cronológica y tomé las decisiones sobre el diseño y la representación cartográfica. También trabajé en la selección y revisión de fuentes, evalué los resultados y fui ajustando el proyecto hasta llegar a su versión actual.</p>
      <p>Para convertir esta idea en una aplicación funcional, utilicé herramientas de inteligencia artificial como ChatGPT y Codex (OpenAI), Claude (Anthropic) y Gemini (Google). Me asistieron en la investigación y organización documental, la programación, la implementación de componentes, la revisión de código y las pruebas técnicas.</p>
      <p>Estas herramientas formaron parte del proceso de desarrollo, bajo mi dirección y supervisión. Las afirmaciones históricas del atlas deben sustentarse en las fuentes documentales citadas, no en las respuestas de los modelos de IA.</p>
    </section>
  );
}

export const Drawer = forwardRef<HTMLElement, Props>(function Drawer(
  { open, data, scene, activeEvent, tab, onTab, onClose, onOpenEvent, onFocusEvent, cover = false, showProvinces, geo, dataBase, championsOn, onToggleChampions, censusMode, geoBase, estado },
  ref,
) {
  const ed = data.editorial!;
  const review = useReviewUI();
  const evPkg = data.narrativeEvents;
  const hasCards = symbolsForScene(data.symbols, scene.id).length > 0;
  const tabs = withIaFirst(drawerTabs({ fichaOpen: !!activeEvent, symbols: (scene.symbols || hasCards) && !!evPkg, readings: scene.readings.length > 0 && !!evPkg, resources: scene.resources.length > 0 && !!data.resources, period: ed.periods.some((p) => p.id === scene.periodId), cultural: false, cover, census: censusMode }));
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const idx = Math.max(0, tabs.findIndex((t) => t.id === tab));
  const periodStop: HistoryStop = { id: scene.periodId, kind: 'period', grandId: scene.periodId, label: '', title: '', year: null };
  const edEvent = activeEvent?.editorialId ? ed.events.find((e) => e.id === activeEvent.editorialId) : undefined;
  const eventStop: HistoryStop | undefined = edEvent ? { id: edEvent.id, kind: 'event', grandId: edEvent.grandPeriodId, label: '', title: edEvent.title, year: edEvent.actDate.year } : undefined;

  const onTabKey = (e: KeyboardEvent) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const target = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : idx + delta;
    if (delta === 0 && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const t = tabs[(target + tabs.length) % tabs.length];
    if (t) {
      onTab(t.id);
      tabRefs.current[t.id]?.focus();
    }
  };
  const hasPeriod = ed.periods.some((p) => p.id === scene.periodId);
  const history = (panelTab: PanelTab, stop: HistoryStop) => (
    <HistoryPanel tab={panelTab} ed={ed} stop={stop} stops={[]} statement={data.manifest.statement} onSelectStop={(id: string) => { const k = scene.events.find((e) => e.id === id)?.key; if (k) onOpenEvent(k); }} />
  );

  return (
    <aside className="sx-drawer" id="sx-drawer" ref={ref} aria-label="Contexto ampliado" data-open={open} aria-hidden={!open} data-testid="drawer" tabIndex={-1}>
      <header className="sx-drawer__head">
        <p className="sx-drawer__eyebrow">{__BUILD_MODE__ !== 'public' && review ? 'Contexto ampliado · en revisión' : 'Contexto ampliado'}</p>
        <button type="button" className="sx-drawer__close" onClick={onClose} data-testid="close-context">
          <span aria-hidden="true">✕</span> <span>Cerrar</span>
        </button>
      </header>
      <div role="tablist" aria-label="Secciones del contexto" className="sx-tabs" onKeyDown={onTabKey}>
        {tabs.map((t) => (
          <button
            key={t.id}
            ref={(el) => { tabRefs.current[t.id] = el; }}
            id={`sx-tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls="sx-tabpanel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => onTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="sx-tabpanel" role="tabpanel" aria-labelledby={`sx-tab-${tab}`} className="sx-drawer__body" tabIndex={0} data-testid="drawer-panel">
        {tab === 'ia' && <UsoIaPanel />}
        {tab === 'escena' && !cover && <SceneTab scene={scene} data={data} onOpenEvent={onOpenEvent} onFocusEvent={onFocusEvent} />}
        {tab === 'ficha' && activeEvent && (eventStop ? (<>{__BUILD_MODE__ !== 'public' && activeEvent.correction && <CorrectionNote c={activeEvent.correction} />}{history('events', eventStop)}{evPkg && <HistoricalEvidence rec={activeEvent.record} pkg={evPkg} />}</>) : evPkg && <EventCard rec={activeEvent.record} pkg={evPkg} placeNote={activeEvent.place.note} correction={activeEvent.correction} />)}
        {tab === 'simbolos' && evPkg && <>
          <SymbolsView symbols={evPkg.simbolos} catalog={evPkg.fuentes} highlight={activeEvent?.id.includes('himno') ? 'himno-nacional' : activeEvent?.id.includes('sello') ? 'escudo-nacional' : 'bandera-nacional'} withCards={hasCards} />
          <SceneSymbolCards catalog={data.symbols} sceneId={scene.id} dataBase={dataBase} activeEventKey={activeEvent?.key} />
        </>}
        {tab === 'lectura' && evPkg && (
          <section data-testid="readings-view">
            <h2 className="panel__title">Lectura ampliada</h2>
            <p className="notice notice--warn">Lectura de apoyo sobre la independencia: {__BUILD_MODE__ !== 'public' && review ? 'provisional, ' : ''}con afirmaciones condicionadas que requieren verificación y revisión de especialistas. No es la narración principal.</p>
            {evPkg.lecturas.filter((l) => scene.readings.includes(l.id)).map((l) => (
              <details key={l.id} className="reading" data-reading-id={l.id}>
                <summary>{l.title}</summary>
                {l.paragraphs.map((p) => (
                  <div key={p.id}>
                    <p>{p.text}</p>
                    <p className="muted"><span className={`badge badge--${p.state === 'condicionado' ? 'warn' : 'neutral'}`}>{p.state}</span> {p.sources.map((r) => evPkg.fuentes[r.ref]?.title ?? r.ref).join('; ')}</p>
                  </div>
                ))}
              </details>
            ))}
          </section>
        )}
        {tab === 'documentos' && data.resources && scene.resources.length > 0 && <ResourcesView pkg={data.resources} ids={scene.resources} dataBase={dataBase} />}
        {tab === 'periodo' && history('period', periodStop)}
        {tab === 'fuentes' && (
          <section data-testid="sources-tab">
            <h2 className="panel__title">Fuentes</h2>
            {activeEvent && !eventStop && evPkg ? (
              <>
                <p className="muted">Fuentes del acontecimiento en foco: {activeEvent.title}.</p>
                <RefSources refs={activeEvent.record.sources ?? []} catalog={evPkg.fuentes} />
              </>
            ) : eventStop ? (
              history('sources', eventStop)
            ) : (
              <>
                {evPkg && sceneSourceRefs(scene).length > 0 && (
                  <>
                    <p className="muted">Fuentes de los acontecimientos de esta escena (se citan, no se reproducen).</p>
                    <RefSources refs={sceneSourceRefs(scene)} catalog={evPkg.fuentes} testid="scene-sources" />
                  </>
                )}
                {hasPeriod && history('sources', periodStop)}
                {!hasPeriod && !(evPkg && sceneSourceRefs(scene).length > 0) && <p className="muted">Sin fuentes registradas para esta escena.</p>}
              </>
            )}
          </section>
        )}
        {tab === 'mapa' && (
          <>
            <MapNotes data={data} scene={scene} cover={cover} showProvinces={showProvinces} geo={geo} geoBase={geoBase} estado={estado} />
            {!cover && <PlaceNotes data={data} scene={scene} />}
            {evPkg && (
              <section data-testid="optional-layers">
                <h3>Capas opcionales</h3>
                <p>
                  <button type="button" className="btn btn--ghost" role="switch" aria-checked={championsOn} onClick={onToggleChampions} data-testid="champions-switch">
                    Campeones del mundo: {championsOn ? 'activada' : 'desactivada'}
                  </button>
                </p>
                <p className="muted">Los tres campeonatos mundiales masculinos de fútbol (1978, 1986 y 2022), con tres estrellas que se encienden al leerlos. Está desactivada por defecto, es independiente de las capas cartográficas, no interrumpe la historia territorial y no usa imágenes.</p>
              </section>
            )}
            {history('scope', periodStop)}
          </>
        )}
      </div>
      <footer className="sx-drawer__foot">
        <SobreEsteAtlasButton testid="drawer-about" />
      </footer>
    </aside>
  );
});
