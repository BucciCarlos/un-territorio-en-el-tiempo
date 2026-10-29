import { Transformation } from './HistoricalEvidence';
import { forwardRef, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Scene, SceneEvent } from './scenes';
import { STATE_SHORT } from './EventViews';
import type { DrawerTab } from './Drawer';
import { useBuildKind } from './buildMode';

/** Año grande: al pasar de una escena a otra los años «corren» (solo presentación; nunca inventa una fecha). */
function BigDisplay({ scene, reducedMotion }: { scene: Scene; reducedMotion: boolean }) {
  const year = scene.displaySize === 'year' ? Number(scene.display) : null;
  const [shown, setShown] = useState<number | null>(year);
  const from = useRef<number | null>(year);
  useEffect(() => {
    if (year === null) {
      from.current = null;
      setShown(null);
      return;
    }
    if (reducedMotion || from.current === null || from.current === year) {
      from.current = year;
      setShown(year);
      return;
    }
    const a = from.current;
    const dur = Math.min(900, 380 + Math.abs(year - a) * 4);
    const t0 = performance.now();
    let id = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - (1 - p) ** 3;
      const v = Math.round(a + (year - a) * eased);
      from.current = v;
      setShown(v);
      if (p < 1) id = requestAnimationFrame(step);
      else from.current = year;
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [year, reducedMotion]);
  return (
    <p className="sx-hud__display" data-size={scene.displaySize} data-kind={scene.kind} aria-hidden="true" data-testid="hud-display">
      {year !== null ? (shown ?? year) : <span key={scene.id} className="sx-enter">{scene.display}</span>}
    </p>
  );
}

interface HudProps {
  scene: Scene;
  total: number;
  /** Acontecimiento en foco dentro de la escena (cámara al destino 6I si lo tiene). */
  focusEvent: SceneEvent | null;
  reducedMotion: boolean;
  drawerOpen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onGo: (id: string) => void;
  threadPrev?: string;
  threadNext?: string;
  /** Hilo de Malvinas: pasos en orden y posición del actual (solo en sus subescenas). */
  thread?: { index: number; steps: Array<{ id: string; title: string; date: string }> };
  onFocusEvent: (key: string | null) => void;
  onOpenFicha: (key: string) => void;
  onOpenTab: (tab: DrawerTab) => void;
  onToggleDrawer: () => void;
  /** E4: fecha del estado territorial consultado y naturaleza del dibujo (null si la entrada no consulta un estado). */
  estado?: { largo: string; corto: string } | null;
}

/** Un acontecimiento principal y dos más a la vista; el resto se abre con «más». Evita una fila de botones compitiendo entre sí. */
const MAX_CHIPS = 3;

/**
 * Lo que se lee de inmediato: fecha, escena y síntesis breve. La ampliación (qué comprender, fichas, fuentes, estado de
 * revisión, límites del mapa) vive en el cajón, para no saturar la escena.
 */
export const Hud = forwardRef<HTMLElement, HudProps>(function Hud(
  { scene, total, focusEvent, reducedMotion, drawerOpen, onPrev, onNext, onGo, threadPrev, threadNext, thread, onFocusEvent, onOpenFicha, onOpenTab, onToggleDrawer, estado },
  ref,
) {
  const review = useBuildKind() === 'review';
  const textRef = useRef<HTMLDivElement>(null);
  // Si el texto no cabe, se desplaza dentro de la escena: entonces debe poder recorrerse con teclado (y solo entonces).
  const [scrollable, setScrollable] = useState(false);
  const [showAll, setShowAll] = useState(false);
  // 7D-S1: señal explícita de que hay más texto debajo del área visible (el desvanecido solo no basta).
  const [more, setMore] = useState(false);
  // 7D-S1: en pantallas apilada y baja el HUD arranca compacto (fecha y título); «Leer el resumen» despliega el resto en el mismo lugar.
  const [expanded, setExpanded] = useState(false);
  useEffect(() => { setShowAll(false); setExpanded(false); }, [scene.id]);
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const check = () => {
      setScrollable(el.scrollHeight > el.clientHeight + 2);
      setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 6);
    };
    check();
    el.addEventListener('scroll', check, { passive: true });
    if (typeof ResizeObserver === 'undefined') return () => el.removeEventListener('scroll', check);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', check);
      ro.disconnect();
    };
  }, [scene.id, focusEvent?.key, showAll, expanded]);
  const readMore = () => {
    const el = textRef.current;
    if (!el) return;
    // El botón desaparece al llegar al final: el foco pasa al propio texto (ya desplazable con teclado) para no perderlo.
    el.focus({ preventScroll: true });
    if (typeof el.scrollBy === 'function') el.scrollBy({ top: Math.max(60, Math.round(el.clientHeight * 0.8)), behavior: reducedMotion ? 'auto' : 'smooth' });
  };
  const first = scene.index === 0;
  const last = scene.index === total - 1;
  const events = scene.events;
  const limit = (scene.continuitySteps || scene.id.startsWith('qc-')) ? 1 : MAX_CHIPS;
  const many = events.length > limit;
  const visible = many && !showAll ? events.slice(0, limit) : events;
  return (
    <section className="sx-hud" ref={ref} aria-labelledby="sx-scene-title" data-testid="hud" data-kind={scene.kind} data-expanded={expanded ? 'true' : 'false'} data-scene-id={scene.id} data-chapter={scene.chapterId} data-focus={focusEvent ? 'event' : 'scene'} data-continuity={scene.continuitySteps ? 'true' : undefined}>
      <p className="sx-hud__kicker" data-testid="hud-kicker">
        <span className="sx-long">{scene.kicker}</span>
        <span className="sx-short">{scene.kickerShort}</span>
      </p>
      <BigDisplay scene={scene} reducedMotion={reducedMotion} />
      <div
        key={scene.continuitySteps ? `seq:${scene.chapterId}` : scene.id}
        ref={textRef}
        className={`sx-hud__text${scene.continuitySteps ? '' : ' sx-enter'}`}
        {...(scrollable ? { tabIndex: 0, role: 'region', 'aria-label': 'Texto de la escena (se desplaza)' } : {})}
      >
        {scene.continuitySteps && <ProcessSteps steps={scene.continuitySteps} currentId={scene.id} onGo={onGo} />}
        <div key={scene.id} className={scene.continuitySteps ? 'sx-enter' : undefined}>
        {scene.dateLine !== scene.display && <p className="sx-hud__dateline" data-testid="hud-dateline">{scene.dateLine}</p>}
        {estado && <p className="sx-hud__estado" data-testid="hud-estado"><button type="button" className="sx-link" onClick={() => onOpenTab('mapa')}><span className="sx-long">{estado.largo}</span><span className="sx-short">{estado.corto}</span></button></p>}
        <h2 className="sx-hud__title" id="sx-scene-title" data-testid="hud-title">{scene.title}</h2>
        {scene.synthesis && <p className="sx-hud__synth" data-testid="hud-synthesis">{scene.synthesis}</p>}
        {/* E17: avisos de revisión. Existen solo en la vista de revisión (la compilación pública no contiene este texto) y se presentan como aviso rotulado,
            nunca como párrafo de la historia: una escena retenida no tiene narración, solo este aviso. */}
        {__BUILD_MODE__ !== 'public' && review && scene.correction && scene.correction.grupo !== 'A' && (
          <p className="sx-hud__pending" data-testid="hud-pending" data-grupo={scene.correction.grupo} role="note" aria-label="Aviso de revisión">
            <span className="sx-hud__pending-tag">Revisión</span>{' '}
            <span><strong>{scene.correction.grupo === 'B' ? 'Pendiente.' : 'Excluida.'}</strong> {scene.correction.grupo === 'B' ? 'Texto provisional: falta revisión especializada.' : 'No se muestra su desarrollo: queda fuera de la propuesta pública hasta resolver sus reservas.'}</span>{' '}
            <button type="button" className="sx-link" onClick={() => onOpenTab('escena')} data-testid="open-pending">Qué falta</button>
          </p>
        )}

        {scene.events[0]?.record.history && <Transformation compact record={(focusEvent ?? scene.events[0]).record} />}
        {thread && thread.steps.length > 1 && <ThreadSteps steps={thread.steps} index={thread.index} onGo={onGo} />}
        {(threadPrev || threadNext) && <p className="sx-hud__thread" aria-label="Recorrer el hilo Malvinas">
          {threadPrev && <button type="button" className="sx-link" onClick={() => onGo(threadPrev)}>Paso anterior de Malvinas</button>}{' '}
          {threadNext && <button type="button" className="sx-link" onClick={() => onGo(threadNext)} data-testid="malvinas-next">Siguiente paso de Malvinas</button>}
        </p>}
        {scene.gate && (
          <div className="sx-hud__gate" role="note" data-testid="hud-gate">
            <p><strong>Este paso entra en el tiempo de una guerra.</strong> Podés seguir con el recorrido o saltar a lo que vino después de las armas: el diálogo posterior.</p>
            <button type="button" className="sx-link" onClick={() => onGo(scene.gate!.skipToId)} data-testid="gate-skip">Saltar a «Volver a hablar»</button>
          </div>
        )}

        {events.length > 0 && (
          <div className="sx-hud__hitos" data-testid="hud-events">
            <span className="sx-hud__hitos-label">{events.length === 1 ? 'Acontecimiento principal' : 'Acontecimiento principal y otros'}</span>
            <ul>
              {visible.map((e, i) => (
                <li key={e.key}>
                  <button
                    type="button"
                    className="sx-chip"
                    aria-pressed={focusEvent?.key === e.key}
                    onClick={() => onFocusEvent(focusEvent?.key === e.key ? null : e.key)}
                    title={`${e.title} · ${e.date}`}
                    data-testid={`chip-${e.key}`}
                    data-state={e.state}
                    data-located={!!e.frame}
                    data-principal={i === 0 && events.length > 1 ? 'true' : undefined}
                  >
                    <strong>{e.year}</strong>
                    <span>{e.title.length > 30 ? `${e.title.slice(0, 29).trim()}…` : e.title}</span>
                    {e.frame && <i className="sx-chip__pin" aria-hidden="true" />}
                  </button>
                </li>
              ))}
              {many && (
                <li>
                  <button type="button" className="sx-chip sx-chip--more" aria-expanded={showAll} onClick={() => setShowAll(!showAll)} data-testid="chips-more">
                    {showAll ? 'Ver menos' : `+${events.length - limit} más`}
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}

        {focusEvent && (
          <div className="sx-hud__focus" data-testid="hud-focus" data-state={focusEvent.state}>
            <p className="sx-hud__focus-kicker">
              Acontecimiento en foco · {focusEvent.date}{(review || focusEvent.state === 'condicionado' || focusEvent.state === 'documentado_con_reservas') && <> · <span data-testid="hud-focus-state">{STATE_SHORT[focusEvent.state]}</span></>}
            </p>
            <p className="sx-hud__focus-title">{focusEvent.title}</p>
            {focusEvent.synthesis && <p className="sx-hud__focus-synth" data-testid="hud-focus-synth">{focusEvent.synthesis}</p>}
            {(review || focusEvent.frame) && (
            <p className="sx-hud__place" data-framed={!!focusEvent.frame} data-testid="hud-focus-place">
              <span className="sx-hud__place-mark" aria-hidden="true">{focusEvent.frame ? '◎' : '○'}</span>
              <span>
                {focusEvent.place.label && <strong>{focusEvent.place.label}. </strong>}
                <span className="sx-long">{focusEvent.place.note}</span>
                <span className="sx-short">{focusEvent.place.noteShort}</span>
              </span>
            </p>
            )}
            <p className="sx-hud__focus-actions">
              {focusEvent.hasFicha && <button type="button" className="sx-link" onClick={() => onOpenFicha(focusEvent.key)} data-testid="focus-ficha">Ver ficha completa</button>}
              <button type="button" className="sx-link" onClick={() => onFocusEvent(null)} data-testid="focus-clear">Volver a la escena</button>
            </p>
          </div>
        )}

        {!focusEvent && (review || scene.place.framed) && (
          <p className="sx-hud__place" data-framed={scene.place.framed} data-testid="hud-place">
            <span className="sx-hud__place-mark" aria-hidden="true">{scene.place.framed ? '◎' : '○'}</span>
            <span>
              {scene.place.label && <strong>{scene.place.label}. </strong>}
              <span className="sx-long">{scene.place.note}</span>
              <span className="sx-short">{scene.place.noteShort}</span>
            </span>
          </p>
        )}
        <p className="sx-hud__count-hechos">
          <button type="button" className="sx-link" onClick={() => onOpenTab('escena')} data-testid="open-hechos">{scene.excluded ? 'Contexto y fuentes' : `${events.length} ${events.length === 1 ? 'acontecimiento' : 'acontecimientos'} · contexto y fuentes`}</button>
          {scene.placeId && <button type="button" className="sx-link" onClick={() => onOpenTab('mapa')} data-testid="open-place">Localización: fuentes e incertidumbres</button>}
          {scene.symbols && <button type="button" className="sx-link" onClick={() => onOpenTab('simbolos')} data-testid="open-symbols">Bandera, himno y escudo</button>}
          {scene.readings.length > 0 && <button type="button" className="sx-link" onClick={() => onOpenTab('lectura')} data-testid="open-readings">Lectura ampliada</button>}
          {scene.resources.length > 0 && <button type="button" className="sx-link" onClick={() => onOpenTab('documentos')} data-testid="open-resources">Documentos y evidencias</button>}
        </p>
        </div>
      </div>

      <div className="sx-hud__tools" data-testid="hud-tools">
        <button type="button" className="sx-hud__expand" aria-expanded={expanded} onClick={() => { setExpanded(!expanded); textRef.current?.scrollTo?.({ top: 0 }); }} data-testid="hud-expand">
          {expanded ? <><span aria-hidden="true">↑</span> Ocultar el resumen</> : <><span aria-hidden="true">↓</span> Leer el resumen</>}
        </button>
        {more && (
          <button type="button" className="sx-hud__more-btn" onClick={readMore} aria-label="Seguir leyendo: hay más texto de la escena debajo" data-testid="hud-more">
            <span aria-hidden="true">↓</span> Seguir leyendo
          </button>
        )}
      </div>
      <div className="sx-hud__nav" role="group" aria-label="Navegación de la historia">
        <button type="button" className="sx-btn" onClick={onPrev} disabled={first} data-testid="nav-prev" aria-keyshortcuts="ArrowLeft">
          <span aria-hidden="true">←</span> <span>Anterior</span>
        </button>
        <button type="button" className="sx-btn sx-btn--primary" onClick={onNext} disabled={last} data-testid="nav-next" aria-keyshortcuts="ArrowRight">
          <span>Siguiente</span> <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="sx-btn sx-btn--quiet" onClick={onToggleDrawer} aria-expanded={drawerOpen} aria-controls="sx-drawer" data-testid="open-context">
          {drawerOpen ? 'Cerrar contexto' : (<><span className="sx-long">Fuentes y reservas</span><span className="sx-short">Contexto</span></>)}
        </button>
        {/* 7T-D: la declaración general («Vista local de revisión · contenido provisional») está en la barra superior y en la portada; aquí se repite un estado ESPECÍFICO (borrador pendiente o retenida).
            E17: en pantallas angostas la barra superior no tiene lugar para esa declaración: la insignia general (`hud-review-state`) se muestra solo allí y la específica se ve siempre. */}
        {__BUILD_MODE__ !== 'public' && review && scene.badge && (scene.correction?.grupo === 'B' || scene.correction?.grupo === 'C'
          ? <p className="sx-hud__badge" data-testid="hud-badge" data-grupo={scene.correction.grupo}><span aria-hidden="true">◌</span> <span className="sx-long">{scene.badge}</span><span className="sx-short">{scene.correction.grupo === 'B' ? 'Borrador · no aprobada' : 'Excluida · no aprobada'}</span></p>
          : <p className="sx-hud__badge sx-hud__badge--general" data-testid="hud-review-state"><span aria-hidden="true">◌</span> En revisión · contenido provisional</p>)}
      </div>
    </section>
  );
});

/**
 * Un proceso documental en varios estados sucesivos (p. ej. Ciudad del Barco I, II, III y Santiago del Estero). Es una relación TIPOGRÁFICA:
 * fechas, orden y estado actual. No dibuja trayectorias ni sitios: la línea une los estados en el texto, nunca puntos del mapa.
 * El componente permanece montado entre estados, de modo que el avance se anima con una transición suave.
 */
function ProcessSteps({ steps, currentId, onGo }: { steps: NonNullable<Scene['continuitySteps']>; currentId: string; onGo: (id: string) => void }) {
  const at = Math.max(0, steps.findIndex((st) => st.sceneId === currentId));
  return (
    <nav className="sx-continuity" aria-label="Secuencia de asientos del Barco y Santiago" data-testid="barco-sequence" style={{ '--step': at, '--steps': steps.length } as CSSProperties}>
      <p className="sx-continuity__label"><span><span className="sx-long">Un mismo proceso en {steps.length} estados</span><span className="sx-short">{steps.length} estados</span></span> <strong>Estado {at + 1} de {steps.length}</strong></p>
      <ol>
        {steps.map((step, i) => (
          <li key={step.sceneId} data-done={i < at ? 'true' : undefined} data-current={i === at ? 'true' : undefined}>
            <button type="button" aria-current={step.sceneId === currentId ? 'step' : undefined} onClick={() => onGo(step.sceneId)} data-state-order={step.order} aria-label={`${step.date} ${step.title}`}>
              <i className="sx-continuity__dot" aria-hidden="true" />
              <strong>{step.date}</strong>
              <span>{step.shortTitle}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="muted">Estados documentales vinculados al mapa. Sitios puntuales e itinerario desconocidos.</p>
    </nav>
  );
}

/** Posición dentro de los diez pasos de Malvinas: puntos discretos, con el paso actual nombrado. Solo organiza la lectura. */
function ThreadSteps({ steps, index, onGo }: { steps: Array<{ id: string; title: string; date: string }>; index: number; onGo: (id: string) => void }) {
  const cur = steps[index];
  const list = useRef<HTMLOListElement>(null);
  // E17: los puntos miden 44 px de ancho (área táctil): en pantallas angostas la fila se desplaza y el paso actual se mantiene a la vista.
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>('[aria-current="step"]');
    const box = list.current;
    if (el && box && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2);
  }, [index]);
  return (
    <nav className="sx-thread" aria-label="Pasos del hilo de Malvinas" data-testid="malvinas-steps">
      <p className="sx-thread__label"><strong>Paso {index + 1} de {steps.length}</strong>{cur && <span> · {cur.date}</span>}</p>
      <ol ref={list}>
        {steps.map((st, i) => (
          <li key={st.id} data-done={i < index ? 'true' : undefined}>
            <button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => onGo(st.id)} aria-label={`Paso ${i + 1}: ${st.date}. ${st.title}`} title={`${st.date} · ${st.title}`}><i aria-hidden="true" /></button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
