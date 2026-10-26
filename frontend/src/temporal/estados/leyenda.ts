import type { ConsultaEstado, DecisionMarco, ResultadoEstado } from './types';

export function construirLeyenda(warning: string, consulta: ConsultaEstado, marco: DecisionMarco): ResultadoEstado['leyenda'] {
  const f = consulta.modo === 'estado' ? consulta.fecha : null;
  const fecha = !f ? null : f.desde === f.hasta ? f.etiqueta : `entre ${f.desde} y ${f.hasta}`;
  const p = marco.portador;
  return {
    advertencia: warning,
    estadoAl: fecha === null ? null : `Estado al ${fecha}`,
    geometria: !marco.aplicable || !p ? null : `Geometría: reconstrucción censal retrospectiva de ${p.corte} (${p.uso === 'observacion_exacta' ? 'observación en la fecha del censo' : 'referencia condicionada'}); no es una frontera acreditada de la época`,
  };
}
