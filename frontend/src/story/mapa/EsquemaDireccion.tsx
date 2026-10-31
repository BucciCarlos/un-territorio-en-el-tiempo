import type { Scene } from '../scenes';
import type { EsquemaExpedicionT } from '../../domain/territorios';

/**
 * E19 · FC — Dirección esquemática entre NOMBRES documentados, fuera de la métrica del mapa (E19-VR §5). No es un recorrido: no se dibuja sobre el
 * mapa, no fija desembarco, costa seguida, salida ni lugar. Los esquemas vienen POR DATO de la capa histórica (`expediciones`, H1 › esquemaDireccion,
 * validados por el generador: la expedición debe declarar `route: none`). Sin ese dato no hay esquema.
 */
export interface Esquema { id: string; evento: string; texto: string; advertencia: string }

/** Esquema del acontecimiento en foco o, sin foco, del primer acontecimiento ya ocurrido de la escena que tenga uno. */
export function esquemaDeDireccion(scene: Scene | null, focusKey: string | null, futuros: ReadonlySet<string>, expediciones: readonly EsquemaExpedicionT[] | undefined): Esquema | null {
  if (!scene || !expediciones?.length) return null;
  const evs = scene.events.filter((e) => !futuros.has(e.key) && (!focusKey || e.key === focusKey));
  for (const e of evs) {
    const x = expediciones.find((y) => y.eventos.includes(e.key));
    if (x) return { id: x.id, evento: e.key, texto: x.texto, advertencia: x.advertencia };
  }
  return null;
}

export function EsquemaDireccion({ esquema, style }: { esquema: Esquema; style?: React.CSSProperties }) {
  const [trayecto, ...resto] = esquema.texto.split(' · ');
  return (
    <aside className="sx-fc" data-testid="esquema-direccion" data-codigo="FC" data-expedicion={esquema.id} style={style} aria-label="Esquema de dirección general" tabIndex={0}>
      <span className="sx-fc__esquema">{trayecto}</span>
      <span className="sx-fc__nota">{resto.length ? `${resto.join(' · ')}. ` : 'Dirección general, no itinerario. '}{esquema.advertencia}</span>
    </aside>
  );
}
