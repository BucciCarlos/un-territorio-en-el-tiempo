/** F6A: expectativas desde fechas y restricciones ya documentadas, sin nuevas fuentes ni geometrías. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { capasEnConsulta, type TerritoriosDoc } from '../src/domain/territorios';
import { consultaDirecta } from '../src/temporal/consulta';
import { consultarTemporal, prepararDocumentos } from '../src/temporal/estadoAtlas';
import { indexarCatalogo, resolverEstado, type EstadosDoc } from '../src/temporal/estados';
import { EstadoTerritorial } from '../src/story/EstadoTerritorial';

const ROOT = resolve(__dirname, '..');
const json = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const EST: EstadosDoc = json('public/data/estados/estados.json');
const TIE = json('public/data/estados/tiempos.json');
const TER: TerritoriosDoc = json('public/data/territorios/historicos.json');
const docs = prepararDocumentos(EST, TIE);
const consultar = (fecha: string) => consultarTemporal(consultaDirecta(fecha), null, docs, 'revision', 'parcial-v1')!;
function sedes(fecha: string, doc = TER) {
  const c = consultaDirecta(fecha);
  return capasEnConsulta(doc, c.fecha!, { sceneId: null, eventos: new Set(), entidades: new Set(), lugaresEnEscena: new Set(), puntosDeAcontecimiento: new Set(), atribucion: false, representacion: new Map() }).organizaciones;
}

describe('inicio de sede: antes, transición y después, sin inventar precisión', () => {
  it.each([
    ['6S:E-VRP', '1776-07-31', '1776', '1777'],
    ['6S:E-JUJ', '1834-11-17', '1834', '1835'],
    ['6S:E-CUYO1813', '1813-11-28', '1813', '1814'],
    ['6S:E-BA-EST', '1851', '1852', '1853'],
  ])('%s conserva las tres situaciones documentadas', (id, antes, durante, despues) => {
    expect(sedes(antes).some((o) => o.entidad === id)).toBe(false);
    expect(sedes(durante).find((o) => o.entidad === id)?.estado).toBe('transicion');
    expect(sedes(despues).find((o) => o.entidad === id)?.estado).toBe('vigente');
  });
  it('un inicio anual posible permanece incierto dentro del año; la fixture no lo convierte en un día', () => {
    const doc = structuredClone(TER);
    const fase = doc.organizaciones.find((o) => o.entidad === '6S:E-VRP')!.fasesSede![0]!;
    fase.inicio = { anio: 1776, precision: 'anio' };
    fase.estado = 'posible';
    expect(sedes('1775', doc).some((o) => o.entidad === '6S:E-VRP')).toBe(false);
    expect(sedes('1776-08-02', doc).find((o) => o.entidad === '6S:E-VRP')).toMatchObject({ estado: 'transicion', sedeEstado: 'posible' });
    expect(sedes('1777', doc).find((o) => o.entidad === '6S:E-VRP')).toMatchObject({ estado: 'vigente', sedeEstado: 'posible' });
    expect(fase.inicio).toEqual({ anio: 1776, precision: 'anio' });
  });
});

describe('1960: año conocido, operativo sin fecha verificada', () => {
  it.each(['1960', '1960-01-01', '1960-12-14'])('%s no se vuelve una observación exacta en ninguno de los contratos', (fecha) => {
    const c = consultaDirecta(fecha);
    for (const contrato of [undefined, 'parcial-v1'] as const) {
      const r = resolverEstado(docs.catalogo, { entradaId: 'prueba', tipo: 'escena', hilo: 'principal', modo: 'estado', fecha: c.fecha!, geometria: 'permitida', compilacion: 'revision', ...(contrato ? { opciones: { contrato } } : {}) });
      expect(r.marco.portador?.uso).toBe('referencia_condicionada');
      expect(r.marco.portador?.fechaCorte).toEqual({ desde: '1960-01-01', hasta: '1960-12-31', fechaVerificada: false });
      if (r.parcial) {
        expect(r.parcial.portador?.uso).toBe('referencia_condicionada');
        expect(r.parcial.grupos.length).toBeGreaterThan(0);
        expect(r.parcial.grupos.every((g) => g.uso === 'referencia_condicionada')).toBe(true);
        expect(r.parcial.entidades.flatMap((e) => e.tramos).filter((t) => t.portador === 'atribucion-1960').every((t) => t.uso === 'referencia_condicionada')).toBe(true);
      }
    }
  });
  it('sin aplicabilidad declarada, un operativo no verificado no acredita por sí solo una forma para todo el año', () => {
    const doc = structuredClone(EST);
    for (const e of doc.estados) for (const g of e.geometria) if (g.portador === 'atribucion-1960') delete g.aplicabilidad;
    const r = resolverEstado(indexarCatalogo(doc), { entradaId: 'prueba', tipo: 'escena', hilo: 'principal', modo: 'estado', fecha: { desde: '1960-01-01', hasta: '1960-12-31', etiqueta: '1960' }, geometria: 'permitida', compilacion: 'revision', opciones: { contrato: 'parcial-v1' } });
    expect(r.parcial!.grupos.some((g) => g.grupo.startsWith('1960-'))).toBe(false);
  });
});

describe('1982: supresión común y controles fechados independientes de la condición nominal', () => {
  it.each([
    ['1982-04-01', 'permitida'], ['1982-04-02', 'suprimida'], ['1982-06-14', 'suprimida'], ['1982-06-15', 'permitida'],
    ['1982', 'suprimida'], ['1982-03..1982-07', 'suprimida'], ['1983', 'permitida'],
  ])('%s respeta las cotas inclusivas de la ventana documentada', (fecha, geometria) => {
    const v = consultar(fecha);
    expect(v.resultado.consulta.geometria).toBe(geometria);
    if (geometria === 'suprimida') {
      expect(v.resultado.marco.grupos).toEqual([]); // el marco legado sigue sin afirmar control uniforme
      expect(v.resultado.parcial!.grupos.some(g => g.entidad === 'antartida-islas')).toBe(false);
      expect(v.resultado.parcial!.grupos.some(g => g.entidad === 'cordoba')).toBe(true);
    }
    else expect(v.portador).not.toBeNull();
  });
  it('el año conserva tres controles y sus extremos; no convierte toda la consulta en control argentino ni inventa transición en 1983', () => {
    const v = consultar('1982');
    expect(v.fecha?.incierta).toBe(false); // se consulta un período, no un día incierto
    expect(v.naturaleza).toBe('referencia_censal_condicionada');
    expect(v.parcial!.entidades.find(e => e.entidad === 'antartida-islas')?.motivo).toBe('suprimida_por_la_entrada');
    expect(v.entidades.find((e) => e.entidad === 'antartida-islas')?.estados).not.toEqual([]);
    expect(v.control.map((c) => [c.control.agente, c.control.desde, c.control.hasta])).toEqual([
      ['Reino Unido', 'inicio_estado', { tipo: 'dia', valor: '1982-04-02', certeza: 'alta' }],
      ['Argentina', { tipo: 'dia', valor: '1982-04-02', certeza: 'alta' }, { tipo: 'dia', valor: '1982-06-14', certeza: 'alta' }],
      ['Reino Unido', { tipo: 'dia', valor: '1982-06-14', certeza: 'alta' }, 'fin_estado'],
    ]);
    expect(consultar('1983').control.map((c) => c.control.agente)).toEqual(['Reino Unido']);
    render(<EstadoTerritorial vista={v} />);
    const panel = screen.getByTestId('estado-control');
    expect(panel.textContent).toContain('2 de abril de 1982');
    expect(panel.textContent).toContain('14 de junio de 1982');
    expect(panel.textContent).not.toContain('fecha límite incierta');
    expect(screen.getByTestId('estado-naturaleza').textContent).toMatch(/referencia|condicionada/i);
  });
});
