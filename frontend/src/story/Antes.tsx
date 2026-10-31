import { useEffect, useState } from 'react';
import type { FetchLike } from '../data/loader';
import '../styles/antes.css';

export interface AntesRegion {
  id: string; nombre: string; periodo: string; ubicacion: string; texto: string; incertidumbre: string;
  ancla: string; coordenadas: [number, number]; referencia: string;
  fuentes: Array<{ titulo: string; url: string; derechos: string }>;
}

/** En una compilación pública solo se solicita el archivo declarado por su manifiesto. */
export function useAntes(enabled: boolean, dataBase: string, file: string | null, fetchImpl?: FetchLike) {
  const [regiones, setRegiones] = useState<AntesRegion[]>([]);
  useEffect(() => {
    setRegiones([]);
    if (!enabled || !file) return;
    const controller = new AbortController();
    const fetcher = fetchImpl ?? ((u: string, i?: { signal?: AbortSignal }) => fetch(u, i));
    fetcher(`${dataBase.replace(/\/?$/, '/')}${file}`, { signal: controller.signal })
      .then(async r => r.ok ? r.json() : null)
      .then((d: { schemaVersion?: number; regiones?: AntesRegion[] } | null) => {
        if (!controller.signal.aborted && d?.schemaVersion === 1 && Array.isArray(d.regiones)) setRegiones(d.regiones);
      }).catch(() => { if (!controller.signal.aborted) setRegiones([]); });
    return () => controller.abort();
  }, [enabled, dataBase, file, fetchImpl]);
  return regiones;
}

export function AntesPanel({ regiones, selected, onSelect }: { regiones: AntesRegion[]; selected: string | null; onSelect: (id: string) => void }) {
  if (!regiones.length) return null;
  const ficha = regiones.find(r => r.id === selected);
  return <aside className="sx-antes" aria-label="Explorar regiones" data-testid="antes-panel">
    <p className="sx-antes__eyebrow">ANTES · EXPLORAR <span className="sx-antes__scroll">· deslizá para leer</span></p>
    <div className="sx-antes__choices" aria-label="Regiones documentadas">
      {regiones.map(r => <button type="button" key={r.id} aria-pressed={selected === r.id} onClick={() => onSelect(r.id)}>{r.nombre}</button>)}
    </div>
    {ficha ? <section data-testid="antes-ficha" aria-live="polite">
      <h2>{ficha.nombre}</h2><p><strong>Período:</strong> {ficha.periodo}</p><p>{ficha.texto}</p><p>{ficha.ubicacion}</p>
      <p className="sx-antes__note">{ficha.incertidumbre}</p>
      <p>Fuentes: {ficha.fuentes.map((f, i) => <span key={f.url}>{i > 0 ? ' · ' : ''}<a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a></span>)}</p>
    </section> : <p>Elegí una referencia en el mapa o una región para conocer su historia.</p>}
    <p className="sx-antes__note">Referencias orientativas, no límites de pueblos. No se realizó una consulta comunitaria para estas fichas.</p>
  </aside>;
}
