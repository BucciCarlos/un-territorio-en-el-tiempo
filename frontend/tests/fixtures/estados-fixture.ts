import type { ConsultaEstado, EstadosDoc, GeometriaCat, TiemposDoc } from '../../src/temporal/estados';

/** Catálogo ficticio mínimo: prueba selección de mallas sin depender de ventanas históricas reales. */
export function estadosFixture(): EstadosDoc {
  const ventana = { desde: '2000-01-01', hasta: '2000-12-31', abiertoDesde: false, abiertoHasta: false };
  const geometria = (portador: string, dia: string): GeometriaCat => ({
    portador, grupo: `${portador}-entidad`, regla: `${portador}-regla`, uso: 'observacion',
    observadaEn: { desde: dia, hasta: dia }, usoComoReferencia: { condicionada: true, ventana: { ...ventana }, requiere: 'estado cierto' },
    naturaleza: 'retrospectiva_censal', fronteraAcreditada: false, certezaLimites: 'baja', limitaciones: [],
  });
  return {
    schemaVersion: 1, role: 'historical_states_catalog', warning: 'Catálogo ficticio de prueba.',
    alcance: { desde: ventana.desde, hasta: ventana.hasta },
    vocabulario: { condiciones: { provincia: { etiqueta: 'Provincia', tiposEntidad: ['jurisdiccion'], categoriaB1: 'provincia' } } },
    entidades: { entidad: { tipo: 'jurisdiccion', nombre: 'Entidad ficticia' } }, cambios: [], conflictos: [], normas: {}, limitaciones: {},
    estados: [{
      id: 'estado', entidad: 'entidad', nombre: 'Entidad ficticia', condicion: 'provincia', etiquetaCondicion: 'Provincia',
      vigencia: { desde: { abierto: 'anterior_al_alcance' }, hasta: { abierto: 'vigente_al_cierre_del_alcance' }, tramoCierto: { ...ventana } },
      certeza: { existencia: 'alta', condicion: 'alta', limites: 'baja' }, fuentes: [], control: { estado: 'no_evaluado' },
      geometriaDisponible: true, geometria: [geometria('antiguo', '2000-01-01'), geometria('nuevo', '2000-01-05')], limitaciones: [],
      derechos: { publicable: false, bloqueos: ['aprobacion-ficticia-pendiente'] },
    }],
    portadores: Object.fromEntries([['antiguo', '2000-01-01', 1999], ['nuevo', '2000-01-05', 2000]].map(([id, dia, corte]) => [id, {
      tipo: 'atribucion_censal', corte, archivo: `geo/ficticio/${id}.json`, fechaCorte: { desde: dia, hasta: dia, fechaVerificada: true },
      naturaleza: 'retrospectiva_censal', fronterasHistoricasAcreditadas: false, controlEfectivo: false,
      derechos: { publicable: false, bloqueos: ['licencia-ficticia-pendiente'] },
    }])),
  };
}

export function consultaFixture(desde: string | null, hasta = desde, extra: Partial<ConsultaEstado> = {}): ConsultaEstado {
  return { entradaId: 'scene:prueba', tipo: 'escena', hilo: 'principal', modo: 'estado', geometria: 'permitida', compilacion: 'revision',
    fecha: desde && hasta ? { desde, hasta, etiqueta: desde === hasta ? desde : `entre ${desde} y ${hasta}` } : null, ...extra };
}

export function tiemposFixture(): TiemposDoc {
  return { schemaVersion: 1, role: 'state_dates', counts: { entradas: 2 }, entradas: {
    'scene:prueba': { modo: 'estado', tipo: 'escena', hilo: 'principal', geometria: 'permitida',
      fechaDeEstado: { tipo: 'dia', valor: '2000-01-03', certeza: 'alta' }, criterio: 'fecha_de_norma', fuente: 'norma-ficticia',
      fechaNarrativa: { display: '2000', precision: 'year' } },
    'epilogo:prueba': { modo: 'sin_estado', tipo: 'epilogo', hilo: 'malvinas', motivo: 'epilogo_editorial' },
  } };
}
