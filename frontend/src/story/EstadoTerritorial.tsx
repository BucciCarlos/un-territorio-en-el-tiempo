import type { ControlVista, EntidadVista, VistaEstado } from '../temporal/estadoAtlas';
import { fechaLegible } from '../temporal/estadoAtlas';
import { fechaCatACotas } from '../temporal/estados';

const CONTROL_TIPO: Record<string, string> = { administracion_efectiva: 'administración efectiva', administracion_de_facto: 'administración de hecho' };
const LECTURA: Record<string, string> = { texto: 'texto oficial leído', ficha: 'solo la ficha oficial', ninguna: 'sin comprobar en fuente oficial' };

/** Cómo se dibuja (o por qué no) la fecha consultada, en lenguaje para el visitante. */
export function naturalezaTexto(v: VistaEstado): string | null {
  if (v.situacion === 'sin_estado') return null;
  if (v.naturaleza === 'sin_geometria') return v.sinDibujo;
  const p = v.portador!;
  const f = fechaLegible(p.fechaCorte.desde, p.fechaCorte.hasta).texto;
  const censo = f === String(p.corte) ? `censo de ${p.corte}` : `censo de ${p.corte}, ${f}`;
  return p.uso === 'observacion_exacta'
    ? `Se dibuja la reconstrucción del censo de ${p.corte}, levantado en la fecha consultada. Es una reconstrucción retrospectiva dentro del contorno actual: no acredita fronteras exactas de la época ni control efectivo.`
    : `Se dibuja la reconstrucción del ${censo} como referencia para la fecha consultada (${v.fecha?.texto}): no es una geometría exacta de esa fecha. Es retrospectiva, dentro del contorno actual, y no acredita fronteras exactas de la época ni control efectivo.`;
}

const nombres = (es: EntidadVista[]) => es.map((e) => {
  const posibles = e.estados.filter((s) => s.vigencia === 'posible');
  return e.vigencia === 'posible' && posibles.length ? `${e.nombre} (condición discutida o en transición: ${posibles.map((s) => s.etiqueta.toLowerCase()).join(' / ')})` : `${e.nombre} (${e.estados[0]?.etiqueta.toLowerCase() ?? ''})`;
});
function extremoControl(f: ControlVista['control']['desde'] | ControlVista['control']['hasta']) {
  if (typeof f === 'string') return f === 'inicio_estado' ? 'inicio del estado' : 'fin del estado';
  if (f.tipo === 'sin_dato') return 'fecha no registrada';
  if (f.tipo === 'anterior_a' || f.tipo === 'posterior_a') return `${f.tipo === 'anterior_a' ? 'antes' : 'después'} del ${fechaLegible(f.valor, f.valor).texto}`;
  const c = fechaCatACotas(f);
  return c.lo && c.hi ? fechaLegible(c.lo, c.hi).texto : 'extremo no documentado';
}
const controlTexto = (c: ControlVista) => `${c.control.agente}: ${CONTROL_TIPO[c.control.tipo] ?? c.control.tipo.replace(/_/g, ' ')} en ${c.control.ambito} · ${extremoControl(c.control.desde)} → ${extremoControl(c.control.hasta)}${c.control.vigencia === 'posible' ? ' (aplicación parcial o incierta en la consulta)' : ''}`;

/** Sección del cajón «Mapa y límites»: qué estado político-administrativo corresponde a la fecha consultada y con qué evidencia. No es un panel permanente nuevo. */
export function EstadoTerritorial({ vista }: { vista: VistaEstado }) {
  const { porPlano } = vista;
  const nat = naturalezaTexto(vista);
  return (
    <section className="sx-estado" data-testid="estado-territorial" data-situacion={vista.situacion} data-naturaleza={vista.naturaleza}>
      <h3>Estado político-administrativo en la fecha consultada</h3>
      {vista.situacion === 'sin_estado' && <p data-testid="estado-sin-estado">Este momento del recorrido es narrativo o anterior a toda organización política documentada: no consulta ni dibuja un estado territorial, y no hereda el de otro momento.</p>}
      {vista.situacion === 'sin_fecha' && <p data-testid="estado-sin-fecha">{nat}</p>}
      {vista.situacion === 'fuera_del_alcance' && <p data-testid="estado-fuera">{nat}</p>}
      {vista.situacion === 'con_estado' && vista.fecha && (
        <>
          <p data-testid="estado-fecha"><strong>Fecha consultada:</strong> {vista.fecha.texto}{vista.fecha.incierta ? '. La fecha misma es incierta: el atlas no elige un día y solo muestra lo que vale en todo el rango.' : '.'}</p>
          {nat && <p data-testid="estado-naturaleza">{nat}</p>}
          {porPlano.jurisdiccion_nominal.length > 0 && (
            <details data-testid="estado-nominal"><summary><strong>Jurisdicción establecida por norma</strong> ({porPlano.jurisdiccion_nominal.length})</summary>
              <p className="muted">Lo que las normas indican; no dice quién controlaba efectivamente el territorio.</p>
              <ul>{nombres(porPlano.jurisdiccion_nominal).map((t) => <li key={t}>{t}</li>)}</ul></details>
          )}
          {porPlano.nacional_sin_organizacion.length > 0 && (
            <details data-testid="estado-sin-organizar"><summary><strong>Espacio declarado nacional, sin organización</strong> ({porPlano.nacional_sin_organizacion.length})</summary>
              <p className="muted">Una norma lo declara nacional pero no lo organiza como provincia ni territorio. No es una reclamación frente a otro Estado ni prueba que el Estado lo controlara.</p>
              <ul>{nombres(porPlano.nacional_sin_organizacion).map((t) => <li key={t}>{t}</li>)}</ul></details>
          )}
          {porPlano.reclamacion.length > 0 && (
            <details data-testid="estado-reclamacion"><summary><strong>Reclamación de soberanía</strong> ({porPlano.reclamacion.length})</summary>
              <p className="muted">Una pretensión sostenida frente a otro Estado; es distinta de la jurisdicción nominal y del control efectivo.</p>
              <ul>{nombres(porPlano.reclamacion).map((t) => <li key={t}>{t}</li>)}</ul></details>
          )}
          {vista.control.length > 0 && (
            <details data-testid="estado-control"><summary><strong>Evidencia de control efectivo, aparte de la jurisdicción</strong> ({vista.control.length})</summary>
              <ul>{vista.control.map((c, i) => <li key={i}>{controlTexto(c)}</li>)}</ul></details>
          )}
          {vista.avisos.length > 0 && <ul className="warning-list" data-testid="estado-avisos">{vista.avisos.map((a, i) => <li key={a.codigo + i}>{a.texto}</li>)}</ul>}
          {vista.fuentes.length > 0 && (
            <details data-testid="estado-fuentes"><summary>Fuentes de este estado ({vista.fuentes.length})</summary>
              <ul>{vista.fuentes.map((f) => <li key={f.ref}>{f.url ? <a href={f.url} target="_blank" rel="noopener noreferrer">{f.titulo}</a> : f.titulo} <span className="muted">({LECTURA[f.lecturaOficial]})</span></li>)}</ul></details>
          )}
        </>
      )}
      <p className="muted">{vista.leyenda.advertencia}</p>
    </section>
  );
}

/** Línea breve del HUD: la fecha del estado consultado y la naturaleza del dibujo. Solo si hay un estado que consultar. */
export function estadoHudTexto(v: VistaEstado | null): { largo: string; corto: string } | null {
  if (!v || v.situacion !== 'con_estado' || !v.fecha) return null;
  const dibujo = v.naturaleza === 'observacion_censal' ? `reconstrucción del censo de ${v.portador!.corte}`
    : v.naturaleza === 'referencia_censal_condicionada' ? `referencia del censo de ${v.portador!.corte}` : 'sin mapa político';
  return { largo: `Estado territorial: ${v.fecha.corto} · ${dibujo}`, corto: `${v.fecha.corto} · ${dibujo}` };
}

const breve = (v: VistaEstado) => v.naturaleza === 'observacion_censal' ? `reconstrucción del censo de ${v.portador!.corte}` : v.naturaleza === 'referencia_censal_condicionada' ? `referencia del censo de ${v.portador!.corte}, no exacta` : 'sin mapa político dibujado';

/** Filas de la leyenda del mapa: fecha consultada, condición y naturaleza del dibujo. Se agregan a la leyenda existente; no hay un panel nuevo. */
export function EstadoLegendRows({ vista, attribution }: { vista: VistaEstado | null; attribution: boolean }) {
  if (!vista || vista.situacion === 'sin_estado') return null;
  const nat = naturalezaTexto(vista);
  if (vista.situacion !== 'con_estado') return <p className="sx-legend__row" data-testid="legend-estado" data-situacion={vista.situacion}><i className="sx-sw sx-sw--hist" aria-hidden="true" /> <span>{nat}</span></p>;
  return (
    <p className="sx-legend__row" data-mobile="true" data-testid="legend-estado" data-situacion="con_estado" data-naturaleza={vista.naturaleza}>
      <i className={attribution ? 'sx-sw sx-sw--attr' : 'sx-sw sx-sw--hist'} aria-hidden="true" />
      <span><strong>Estado territorial: {vista.fecha?.corto}</strong>{vista.fecha?.incierta ? ' (fecha incierta)' : ''}
        <span className="sx-legend__brief"> · {breve(vista)}</span>
        <span className="sx-legend__desc">. <span className="sx-long">{nat}</span><span className="sx-short">{breve(vista)}</span></span></span>
    </p>
  );
}
