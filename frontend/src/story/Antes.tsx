import { useEffect, useId, useRef, useState } from 'react';
import type { FetchLike } from '../data/loader';
import '../styles/antes.css';

export interface AntesRegion {
  id: string; nombre: string; periodo: string; ubicacion: string; texto: string; incertidumbre: string;
  ancla: string; coordenadas: [number, number]; referencia: string;
  fuentes: Array<{ titulo: string; url: string; derechos: string }>;
  rotulo?: string; tipo?: 'pueblo' | 'contexto'; grupo?: string;
  editorial?: { estado: string; nota: string }; bibliografia?: string; actividades?: string; variantes?: string;
}
export interface AntesConjunto { id: string; nombre: string; color: string; ancla: string; coordenadas: [number, number]; referencia: string }
export interface AntesCatalogo { regiones: AntesRegion[]; conjuntos: AntesConjunto[]; editorial: boolean }
const VACIO: AntesCatalogo = { regiones: [], conjuntos: [], editorial: false };

/** Numeración estable de las fichas de pueblos: sigue el orden del catálogo, no el zoom ni los filtros. */
export function numerarPueblos(regiones: AntesRegion[]): Map<string, number> {
  return new Map(regiones.filter(r => r.tipo === 'pueblo').map((r, i) => [r.id, i + 1]));
}

/** En una compilación pública solo se solicita el archivo declarado por su manifiesto. */
export function useAntes(enabled: boolean, dataBase: string, file: string | null, fetchImpl?: FetchLike) {
  const [catalogo, setCatalogo] = useState<AntesCatalogo>(VACIO);
  useEffect(() => {
    setCatalogo(VACIO);
    if (!enabled || !file) return;
    const controller = new AbortController();
    const fetcher = fetchImpl ?? ((u: string, i?: { signal?: AbortSignal }) => fetch(u, i));
    fetcher(`${dataBase.replace(/\/?$/, '/')}${file}`, { signal: controller.signal })
      .then(async r => r.ok ? r.json() : null)
      .then((d: { schemaVersion?: number; regiones?: AntesRegion[]; conjuntos?: AntesConjunto[]; publicable?: boolean } | null) => {
        if (!controller.signal.aborted && d?.schemaVersion === 1 && Array.isArray(d.regiones)) setCatalogo({ regiones: d.regiones, conjuntos: d.conjuntos ?? [], editorial: d.publicable === false });
      }).catch(() => { if (!controller.signal.aborted) setCatalogo(VACIO); });
    return () => controller.abort();
  }, [enabled, dataBase, file, fetchImpl]);
  return catalogo;
}

/** Capa cartográfica de ANTES: halos anclados a los puntos de cada conjunto, marcadores numerados y contextos sin número.
 *  Vive en el mapa (se proyecta con `at` en cada render), así que sigue al desplazamiento y al zoom; no sigue a ningún texto. */
export function AntesMapReferences({ regiones, conjuntos = [], selected, hovered = null, onSelect, onHover, at, scale = 1, compact = false }: {
  regiones: AntesRegion[]; selected: string | null; onSelect: (id: string) => void;
  hovered?: string | null; onHover?: (id: string | null) => void;
  at: (coordenadas: [number, number]) => [number, number] | null;
  conjuntos?: AntesConjunto[]; scale?: number; compact?: boolean;
}) {
  const gradient = useId().replace(/:/g, '');
  const numero = numerarPueblos(regiones);
  const colorDe = (grupo?: string) => conjuntos.find(g => g.id === grupo)?.color ?? '#cfb062';
  const k = Math.max(.6, Math.min(scale, 2.6));
  const halos = conjuntos.flatMap(g => { const p = at(g.coordenadas); return p ? [{ g, p }] : []; });
  const grupoSeleccionado = regiones.find(r => r.id === selected)?.grupo ?? null;
  const contar = new Map<string, number>();
  const pueblos = regiones.filter(r => r.tipo === 'pueblo').flatMap(r => {
    const p = at(r.coordenadas);
    if (!p) return [];
    // Fichas con el mismo punto de referencia se separan visualmente unos píxeles; no cambian su ubicación.
    const clave = r.coordenadas.join(',');
    const i = contar.get(clave) ?? 0;
    contar.set(clave, i + 1);
    const a = i * 2.4, d = i === 0 ? 0 : 13 + i * 2;
    return [{ r, n: numero.get(r.id) ?? 0, x: p[0] + Math.cos(a) * d, y: p[1] + Math.sin(a) * d }];
  });
  const contextos = regiones.filter(r => r.tipo !== 'pueblo').flatMap(r => { const p = at(r.coordenadas); return p ? [{ r, p }] : []; });
  const activar = (id: string) => onSelect(id);
  return <g data-testid="antes-referencias">
    <defs>{halos.map(({ g }) => <radialGradient id={`${gradient}-${g.id}`} key={g.id}>
      <stop offset="0%" stopColor={g.color} stopOpacity=".30" /><stop offset="60%" stopColor={g.color} stopOpacity=".12" /><stop offset="100%" stopColor={g.color} stopOpacity="0" />
    </radialGradient>)}</defs>
    {/* Halos de orientación visual anclados al punto del conjunto. No son áreas ni límites de pueblos. */}
    <g pointerEvents="none" aria-hidden="true" data-testid="antes-resplandores" data-representacion="enfasis-visual-sin-extension-territorial">
      {halos.map(({ g, p }) => <ellipse key={g.id} data-conjunto={g.id} cx={p[0]} cy={p[1]} rx={70 * k} ry={52 * k} fill={`url(#${gradient}-${g.id})`} opacity={g.id === grupoSeleccionado ? 1 : .75} />)}
    </g>
    {contextos.map(({ r, p }) => <g key={r.id} className="sx-antes-context" data-testid={`antes-contexto-${r.id}`} role="button" tabIndex={0} aria-label={`${r.rotulo ?? r.nombre}. Contexto regional`}
      transform={`translate(${p[0]} ${p[1]})`} onClick={() => activar(r.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activar(r.id); } }}>
      <title>{r.rotulo ?? r.nombre}</title>
      <rect x={-4.5} y={-4.5} width={9} height={9} transform="rotate(45)" fill={selected === r.id ? '#e2c582' : 'none'} stroke="#e2c582" strokeWidth={1.2} />
    </g>)}
    {pueblos.map(({ r, n, x, y }) => {
      const color = colorDe(r.grupo);
      const sel = selected === r.id, hov = hovered === r.id;
      return <g key={r.id} className="sx-antes-mark" data-testid={`antes-mapa-${r.id}`} data-numero={n} role="button" tabIndex={0}
        aria-label={`${n}. ${r.rotulo ?? r.nombre}. Referencia orientativa`} aria-pressed={sel} transform={`translate(${x} ${y})`}
        onClick={() => activar(r.id)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); activar(r.id); } }}
        onPointerEnter={() => onHover?.(r.id)} onPointerLeave={() => onHover?.(null)} onFocus={() => onHover?.(r.id)} onBlur={() => onHover?.(null)}>
        <title>{r.rotulo ?? r.nombre}</title>
        <circle r={(sel || hov ? 10 : 8.5) * (compact ? .85 : 1)} fill={sel ? color : '#10272a'} stroke={color} strokeWidth={1.5} />
        <text textAnchor="middle" x={0} y={3.5} fontSize={10} fontWeight={600} fill={sel ? '#10272a' : '#f2e2b5'}>{n}</text>
      </g>;
    })}
  </g>;
}

export function AntesPanel({ regiones, conjuntos = [], editorial = false, selected, hovered = null, onSelect, onHover, open, onOpenChange }: {
  regiones: AntesRegion[]; selected: string | null; onSelect: (id: string) => void;
  hovered?: string | null; onHover?: (id: string | null) => void;
  open: boolean; onOpenChange: (open: boolean) => void;
  conjuntos?: AntesConjunto[]; editorial?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [filtro, setFiltro] = useState('todos');
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      // Una referencia abre/cambia la ficha: cerrarla en pointerdown movería el marcador antes del click.
      if (e.target instanceof Element && e.target.closest('[data-testid^="antes-mapa-"], [data-testid^="antes-contexto-"]')) return;
      if (e.target instanceof Node && !root.current?.contains(e.target)) onOpenChange(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onOpenChange(false); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open, onOpenChange]);
  if (!regiones.length) return null;
  const ficha = regiones.find(r => r.id === selected);
  const numero = numerarPueblos(regiones);
  return <div ref={root} className="sx-antes-wrap">
    <button ref={trigger} type="button" className="sx-antes-toggle" aria-expanded={open} aria-controls={id} onClick={() => onOpenChange(!open)}>Explorar regiones</button>
    <p className="sx-antes-key">Colores: conjuntos de lectura, no territorios{editorial ? ' · ◌ en revisión local' : ''}</p>
    {open && <aside id={id} className="sx-antes" aria-label="Explorar regiones" data-testid="antes-panel">
    <div className="sx-antes__header"><p className="sx-antes__eyebrow">ANTES · SOCIEDADES Y CONTEXTOS</p>
      <button type="button" className="sx-antes__close" aria-label="Cerrar Explorar regiones" onClick={() => { onOpenChange(false); trigger.current?.focus(); }}>×</button>
    </div>
    <nav aria-label="Lista numerada de referencias" className="sx-antes__lista" data-testid="antes-lista">
      {conjuntos.filter(g => filtro === 'todos' || g.id === filtro).map(g => {
        const items = regiones.filter(r => r.tipo === 'pueblo' && r.grupo === g.id);
        if (!items.length) return null;
        return <section key={g.id} className="sx-antes__grupo" data-conjunto={g.id}>
          <h3 style={{ color: g.color }}>{g.nombre}</h3>
          <ol>{items.map(r => <li key={r.id}><button type="button" className="sx-antes__item" aria-pressed={selected === r.id} data-hover={hovered === r.id ? 'true' : undefined}
            onClick={() => onSelect(r.id)} onMouseEnter={() => onHover?.(r.id)} onMouseLeave={() => onHover?.(null)} onFocus={() => onHover?.(r.id)} onBlur={() => onHover?.(null)}>
            <span className="sx-antes__num" style={{ borderColor: g.color }}>{numero.get(r.id)}</span>{r.rotulo ?? r.nombre}{r.editorial?.estado === 'pendiente' ? ' ◌' : ''}
          </button></li>)}</ol>
        </section>;
      })}
    </nav>
    {conjuntos.length > 0 && <label className="sx-antes__selector">Conjunto<select value={filtro} onChange={e => setFiltro(e.target.value)}><option value="todos">Todos los conjuntos</option>{conjuntos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}</select></label>}
    <label className="sx-antes__selector">Referencia
      <select value={ficha?.id ?? ''} onChange={e => onSelect(e.target.value)}>
        <option value="" disabled>Elegí una referencia</option>
        {regiones.filter(r => filtro === 'todos' || r.grupo === filtro || r.id === selected).map(r => <option key={r.id} value={r.id}>{r.rotulo ?? r.nombre}{r.editorial?.estado === 'pendiente' ? ' · en revisión' : ''}</option>)}
      </select>
    </label>
    {ficha ? <section data-testid="antes-ficha" aria-live="polite">
      <h2>{ficha.nombre}</h2>
      {ficha.editorial && <p className="sx-antes__editorial">{ficha.editorial.nota}</p>}
      <p><strong>Período:</strong> {ficha.periodo}</p><p>{ficha.texto}</p><p>{ficha.ubicacion}</p>
      {ficha.actividades && <details><summary>Formas de vida y relaciones · propuesta</summary><p>{ficha.actividades}</p><p>{ficha.variantes}</p></details>}
      <p className="sx-antes__note">{ficha.incertidumbre}</p>
      {ficha.fuentes.length > 0 && <p>Fuentes: {ficha.fuentes.map((f, i) => <span key={f.url}>{i > 0 ? ' · ' : ''}<a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a></span>)}</p>}
      {ficha.bibliografia && <p className="sx-antes__note">Bibliografía citada en la propuesta (cotejo pendiente): {ficha.bibliografia}</p>}
    </section> : <p>Explorá {regiones.filter(r => r.tipo === 'pueblo').length} pueblos y agrupaciones y sus contextos regionales. Cada ficha distingue período, fuente y grado de revisión.</p>}
    <p className="sx-antes__note">Halos de orientación visual: no representan extensión ni límites de pueblos. No se realizó una consulta comunitaria para estas fichas.</p>
    </aside>}
  </div>;
}
