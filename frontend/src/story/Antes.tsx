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
const ROTULOS_COMPACTOS: Record<string, string> = {
  'andino-noa': 'Andes NOA', 'chaco-yungas': 'Chaco y Yungas',
  'sierras-llanura-central': 'Sierras centrales', 'cuyo': 'Cuyo',
  'litoral-mesopotamia': 'Litoral', 'cordillera-norpatagonica': 'Cordillera norte',
  'pampa': 'Pampa', 'patagonia-tdf': 'Patagonia',
};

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

export function AntesMapReferences({ regiones, conjuntos = [], selected, onSelect, at, clip = [0, 0, 1440, 900], compact = false, obstacles = [] }: {
  regiones: AntesRegion[]; selected: string | null; onSelect: (id: string) => void;
  at: (coordenadas: [number, number]) => [number, number] | null;
  conjuntos?: AntesConjunto[]; clip?: [number, number, number, number]; compact?: boolean;
  obstacles?: Array<[number, number, number, number]>;
}) {
  const gradient = useId().replace(/:/g, '');
  const groups = (conjuntos.length ? conjuntos : regiones.map(r => ({ id: r.id, nombre: r.nombre, color: '#bda872', ancla: r.ancla, coordenadas: r.coordenadas, referencia: r.referencia }))).flatMap(g => {
    const todos = regiones.filter(r => conjuntos.length ? r.grupo === g.id : r.id === g.id);
    const fichas = todos.some(r => r.tipo === 'pueblo') ? todos.filter(r => r.tipo === 'pueblo') : todos;
    const anclas = [...new Set(fichas.map(r => r.ancla))];
    return anclas.map((ancla, i) => {
      const miembros = fichas.filter(r => r.ancla === ancla);
      return { ...g, visualId: i === 0 ? g.id : `${g.id}-${ancla}`, coordenadas: miembros[0]!.coordenadas, miembros };
    });
  });
  const taken: Array<[number, number, number, number]> = [...obstacles];
  const layout = groups.flatMap(g => {
    const fichas = g.miembros;
    const p = at(g.coordenadas);
    if (!p || !fichas.length) return [];
    const w = compact ? 122 : 196, h = compact ? 36 : 25 + fichas.length * 20;
    const candidates = [[12, -h / 2], [-w - 12, -h / 2], [15, -h - 20], [-w - 15, 20], [25, 45], [-w - 25, -h - 50], [80, -h / 2], [-w - 80, -h / 2], [0, 110], [-w, -h - 110]];
    // Reubica solo rótulos cuando la cámara o los controles estrechan el espacio; las anclas no se mueven.
    for (let y = clip[1]; y + h <= clip[3]; y += h + 10) for (let x = clip[0]; x + w <= clip[2]; x += w + 12) candidates.push([x - p[0], y - p[1]]);
    const positions = candidates.map(([dx, dy]) => {
      const x = Math.max(clip[0], Math.min(clip[2] - w, p[0] + dx!));
      const y = Math.max(clip[1], Math.min(clip[3] - h, p[1] + dy!));
      const overlap = taken.reduce((n, b) => n + Math.max(0, Math.min(x + w + 6, b[2]) - Math.max(x - 6, b[0])) * Math.max(0, Math.min(y + h + 5, b[3]) - Math.max(y - 5, b[1])), 0);
      return { x, y, score: overlap * 100 + Math.hypot(x + w / 2 - p[0], y + h / 2 - p[1]) };
    }).sort((a, b) => a.score - b.score);
    const chosen = positions[0]!;
    taken.push([chosen.x, chosen.y, chosen.x + w, chosen.y + h]);
    return [{ g, fichas, p, w, h, ...chosen }];
  });
  return <g data-testid="antes-referencias">
    <defs>{groups.map(g => <radialGradient id={`${gradient}-${g.visualId}`} key={g.visualId}>
      <stop offset="0%" stopColor={g.color} stopOpacity=".35" /><stop offset="50%" stopColor={g.color} stopOpacity=".20" /><stop offset="100%" stopColor={g.color} stopOpacity="0" />
    </radialGradient>)}</defs>
    {/* Fondos de rótulos en pantalla, NO áreas geográficas. No se derivan de mapas de distribución. */}
    <g pointerEvents="none" aria-hidden="true" data-testid="antes-resplandores" data-representacion="enfasis-visual-sin-extension-territorial">
      {layout.map(l => <ellipse key={l.g.visualId} cx={l.x + l.w / 2} cy={l.y + l.h / 2} rx={l.w * .8} ry={l.h * .85 + 12} fill={`url(#${gradient}-${l.g.visualId})`} opacity={l.fichas.some(r => r.id === selected) ? 1 : .8} />)}
    </g>
    {layout.map(l => <g key={l.g.visualId} data-conjunto={l.g.id} data-testid={`antes-conjunto-${l.g.visualId}`}>
      <g pointerEvents="none" aria-hidden="true"><line x1={l.p[0]} y1={l.p[1]} x2={l.x + l.w / 2} y2={l.y + l.h / 2} stroke={l.g.color} strokeOpacity=".38" strokeDasharray="2 4" /><circle cx={l.p[0]} cy={l.p[1]} r={3} fill={l.g.color} /></g>
      <g transform={`translate(${l.x} ${l.y})`}>
        <text className="sx-antes-group-name" x={0} y={12} fill={l.g.color}>{compact ? '' : l.g.nombre}</text>
        {(compact ? [l.fichas.find(r => r.id === selected) ?? l.fichas[0]!] : l.fichas).map((r, i) => <g key={r.id} className="sx-antes-mark" transform={`translate(0 ${compact ? 0 : 30 + i * 20})`} role="button" tabIndex={0} aria-label={`${compact ? `${l.g.nombre}, ${l.fichas.length} fichas` : r.rotulo ?? r.nombre}. Referencia orientativa`} aria-pressed={selected === r.id} data-testid={`antes-mapa-${r.id}`} onClick={() => onSelect(r.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onSelect(r.id); } }}>
          <rect x={-5} y={-11} width={l.w} height={20} fill="transparent" />
          <circle r={selected === r.id ? 5 : 3} fill={l.g.color} /><text x={9} y={4}>{compact ? `${r.ancla === 'ushuaia' ? 'Tierra del Fuego' : ROTULOS_COMPACTOS[l.g.id] ?? l.g.nombre} (${l.fichas.length})` : r.rotulo ?? r.nombre}{r.editorial?.estado === 'pendiente' && !compact ? ' ◌' : ''}</text>
        </g>)}
      </g>
    </g>)}
  </g>;
}

export function AntesPanel({ regiones, conjuntos = [], editorial = false, selected, onSelect, open, onOpenChange }: {
  regiones: AntesRegion[]; selected: string | null; onSelect: (id: string) => void;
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
      // Una referencia abre/cambia la ficha: cerrarla en pointerdown movería el rótulo antes del click.
      if (e.target instanceof Element && e.target.closest('[data-testid^="antes-mapa-"]')) return;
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
  return <div ref={root} className="sx-antes-wrap">
    <button ref={trigger} type="button" className="sx-antes-toggle" aria-expanded={open} aria-controls={id} onClick={() => onOpenChange(!open)}>Explorar regiones</button>
    <p className="sx-antes-key">Colores: conjuntos de lectura, no territorios{editorial ? ' · ◌ en revisión local' : ''}</p>
    {open && <aside id={id} className="sx-antes" aria-label="Explorar regiones" data-testid="antes-panel">
    <div className="sx-antes__header"><p className="sx-antes__eyebrow">ANTES · SOCIEDADES Y CONTEXTOS</p>
      <button type="button" className="sx-antes__close" aria-label="Cerrar Explorar regiones" onClick={() => { onOpenChange(false); trigger.current?.focus(); }}>×</button>
    </div>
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
    <p className="sx-antes__note">Resplandores de orientación visual: no representan extensión ni límites de pueblos. No se realizó una consulta comunitaria para estas fichas.</p>
    </aside>}
  </div>;
}
