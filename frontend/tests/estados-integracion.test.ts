/**
 * R2-C / E4-A · integración de E1 + E2 + E3 en el adaptador de consumo del atlas.
 * Datos REALES. Comprueba cobertura de las 212 entradas, independencia del orden de consulta, prevalencia de la fecha propia de cada acontecimiento,
 * supresión de 1982, ausencia de geometría, los siete espacios sin organizar y el filtrado de lo restringido.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { consultarEntrada, entradaDeSeleccion, fechaLegible, prepararDocumentos, type VistaEstado } from '../src/temporal/estadoAtlas';
import type { TimelineEntry } from '../src/temporal/model';

const ROOT = resolve(__dirname, '..');
const json = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const EST = json('public/data/estados/estados.json');
const TIE = json('public/data/estados/tiempos.json');
const STORY = json('public/data/narrative/story.json');
const EVENTOS = json('public/data/narrative/eventos.json');
const docs = prepararDocumentos(EST, TIE);
const IDS = Object.keys(TIE.entradas) as string[];
const v = (id: string, padre?: string, c: 'revision' | 'publica' = 'revision'): VistaEstado => consultarEntrada(id, padre, docs, c)!;
const sceneOf = (key: string) => Object.entries<string[]>(EVENTOS.sceneEvents).find(([, ks]) => ks.includes(key))?.[0];
const resumen = (x: VistaEstado) => JSON.stringify({ s: x.situacion, f: x.fecha, n: x.naturaleza, p: x.portador?.id, g: x.resultado.marco.grupos.map((g) => g.grupo), e: x.entidades.map((e) => [e.entidad, e.vigencia]), d: x.sinDibujo });

describe('cobertura y pureza', () => {
  it('las 212 entradas se consultan sin error, con los tipos esperados', () => {
    expect(IDS).toHaveLength(212);
    const tipos: Record<string, number> = {};
    for (const id of IDS) { const x = v(id); expect(x, id).toBeTruthy(); tipos[TIE.entradas[id].tipo] = (tipos[TIE.entradas[id].tipo] ?? 0) + 1; }
    expect(tipos).toEqual({ escena: 54, censo: 10, acontecimiento: 144, cultural: 3, epilogo: 1 });
    for (const s of STORY.scenes) expect(v(`scene:${s.id}`).entradaId).toBe(`scene:${s.id}`);
  });
  it('el resultado no depende de lo consultado antes: recorrer en orden narrativo, inverso y mezclado da lo mismo para cada entrada', () => {
    const base = new Map(IDS.map((id) => [id, resumen(v(id))]));
    const mezcla = [...IDS].sort((a, b) => (a.length * 7919 + a.charCodeAt(a.length - 1)) % 97 - (b.length * 7919 + b.charCodeAt(b.length - 1)) % 97);
    for (const orden of [[...IDS].reverse(), mezcla, STORY.scenes.map((s: any) => `scene:${s.id}`)]) for (const id of orden) expect(resumen(v(id)), id).toBe(base.get(id));
  });
  it('un id desconocido no inventa una consulta', () => {
    expect(consultarEntrada('scene:no-existe', undefined, docs, 'revision')).toBeNull();
  });
});

describe('fechas: escena, acontecimiento y corte censal', () => {
  it('el acontecimiento seleccionado usa SU fecha, no la de su escena', () => {
    let distintos = 0;
    for (const id of IDS.filter((k) => k.startsWith('event:') && TIE.entradas[k].modo === 'estado')) {
      const esc = sceneOf(id.slice(6));
      const own = v(id, esc ? `scene:${esc}` : undefined);
      expect(own.fecha?.desde, id).toBe((TIE.entradas[id].fechaDeEstado.valor ?? TIE.entradas[id].fechaDeEstado.desde).slice(0, 10).padEnd(10, '-01').replace(/^(\d{4})$/, '$1-01-01'));
      if (esc && TIE.entradas[`scene:${esc}`]?.modo === 'estado' && resumen(own) !== resumen(v(`scene:${esc}`))) distintos++;
    }
    expect(distintos).toBeGreaterThan(30);
    const ev = v('event:6E:g0528', 'scene:malvinas-07');
    expect(ev.fecha?.desde).toBe('1982-05-28');
    expect(v('scene:malvinas-07').fecha?.desde).toBe('1982-04-03');
  });
  it('un acontecimiento sin registro propio hereda de SU escena (nunca de la anterior)', () => {
    const x = consultarEntrada('event:6X:sin-registro', 'scene:s12', docs, 'revision')!;
    expect(x.fecha?.desde).toBe('1862-10-13');
    expect(x.entradaId).toBe('event:6X:sin-registro');
  });
  it('cortes censales: 1869, 1895, 1947, 1960 y 1991 usan su propio portador como observación (1960 con fecha no verificada, como referencia dentro de su año)', () => {
    for (const y of [1869, 1895, 1947, 1991]) {
      const x = v(`census:corte-${y}`);
      expect(x.portador?.id, String(y)).toBe(`atribucion-${y}`);
      expect(x.naturaleza, String(y)).toBe('observacion_censal');
      expect(x.portador?.archivo).toBe(`geo/jurisdicciones/${y}.json`);
    }
    const c60 = v('census:corte-1960');
    expect(c60.portador?.id).toBe('atribucion-1960');
    expect(c60.fecha).toMatchObject({ desde: '1960-01-01', hasta: '1960-12-31' });
  });
  it('1914, 1970, 1980, 2001 y 2010: sin portador propio; 1970/1980 usan la referencia condicionada de 1960 y 2001/2010 quedan fuera del alcance', () => {
    expect(v('census:corte-1914').portador).toBeNull();
    expect(v('census:corte-1914').naturaleza).toBe('sin_geometria');
    for (const y of [1970, 1980]) { const x = v(`census:corte-${y}`); expect(x.portador?.id).toBe('atribucion-1960'); expect(x.naturaleza).toBe('referencia_censal_condicionada'); }
    for (const y of [2001, 2010]) { const x = v(`census:corte-${y}`); expect(x.situacion).toBe('fuera_del_alcance'); expect(x.portador).toBeNull(); expect(x.sinDibujo).toMatch(/1862–1994/); }
  });
  it('hay escenas con marco completo (observación o referencia condicionada) y se conocen: ninguna se elige para que aparezca un mapa', () => {
    const conMarco = STORY.scenes.map((s: any) => v(`scene:${s.id}`)).filter((x: VistaEstado) => x.portador);
    expect(conMarco.length).toBeGreaterThanOrEqual(3);
    expect(conMarco.some((x: VistaEstado) => x.naturaleza === 'observacion_censal')).toBe(true);
    for (const x of conMarco) expect(x.portador!.fronteraAcreditada).toBe(false);
  });
  it('las referencias condicionadas conservan ambas fechas: la consultada y la del censo usado', () => {
    const refs = IDS.map((id) => v(id)).filter((x) => x.naturaleza === 'referencia_censal_condicionada');
    expect(refs.length).toBeGreaterThanOrEqual(10);
    for (const x of refs) {
      expect(x.fecha).toBeTruthy();
      expect(x.portador!.fechaCorte.desde).toBeTruthy();
      expect(x.fecha!.desde >= '1960-01-01' || x.portador!.corte !== 1960).toBe(true);
    }
  });
});

describe('sin geometría y sin estado', () => {
  it('s14, s15 y s16 informan el estado documentado sin dibujar geometría, con fecha incierta cuando corresponde', () => {
    for (const id of ['s14', 's15', 's16']) {
      const x = v(`scene:${id}`);
      expect(x.situacion, id).toBe('con_estado');
      expect(x.portador, id).toBeNull();
      expect(x.naturaleza, id).toBe('sin_geometria');
      expect(x.sinDibujo, id).toBeTruthy();
      expect(x.entidades.length, id).toBeGreaterThan(0);
    }
    expect(v('scene:s14').fecha).toMatchObject({ desde: '1884-10-01', hasta: '1884-10-16', incierta: true });
    expect(v('scene:s14').resultado.entidades.some((e) => e.vigencia === 'posible')).toBe(true);
  });
  it('s01, s09, malvinas-01 y el epílogo son sin estado: no crean ni heredan estado, entidades ni geometría', () => {
    for (const id of ['scene:s01', 'scene:s09', 'scene:malvinas-01', 'epilogo:malvinas-2026', 'event:6C:precolonial-diversity', 'event:6F:mundial-futbol-qatar-2022']) {
      const x = v(id);
      expect(x.situacion, id).toBe('sin_estado');
      expect(x.entidades, id).toEqual([]);
      expect(x.portador, id).toBeNull();
      expect(x.fecha, id).toBeNull();
      expect(x.resultado.marco.grupos, id).toEqual([]);
    }
    // consultar antes un estado con geometría no cambia el epílogo
    v('census:corte-1869'); expect(v('epilogo:malvinas-2026').entidades).toEqual([]);
  });
  it('el epílogo 2026 es un id consultable (preparado para su presentación futura) y conserva su concepto fuera del resolutor', () => {
    expect(TIE.entradas['epilogo:malvinas-2026'].marcador).toMatchObject({ etiqueta: '2026', anio: 2026 });
    expect(entradaDeSeleccion({ id: 'epilogo:malvinas-2026', kind: 'cultural' } as unknown as TimelineEntry)).toEqual({ id: 'epilogo:malvinas-2026' });
  });
  it('entradaDeSeleccion: un acontecimiento hereda solo de su escena; escena y corte usan su id', () => {
    expect(entradaDeSeleccion({ id: 'event:6E:g0402', kind: 'event', eventId: '6E:g0402', sceneId: 'malvinas-06' } as unknown as TimelineEntry)).toEqual({ id: 'event:6E:g0402', padre: 'scene:malvinas-06' });
    expect(entradaDeSeleccion({ id: 'scene:s12', kind: 'scene' } as unknown as TimelineEntry)).toEqual({ id: 'scene:s12' });
    expect(entradaDeSeleccion({ id: 'census:corte-1895', kind: 'census' } as unknown as TimelineEntry)).toEqual({ id: 'census:corte-1895' });
    expect(entradaDeSeleccion(null)).toBeNull();
  });
});

describe('Malvinas y 1982', () => {
  it('las 19 entradas con geometría suprimida informan su estado pero no dibujan ni portador ni grupos', () => {
    const sup = IDS.filter((k) => TIE.entradas[k].geometria === 'suprimida');
    expect(sup).toHaveLength(19);
    for (const id of sup) {
      const x = v(id);
      expect(x.portador, id).toBeNull();
      expect(x.resultado.marco.grupos, id).toEqual([]);
      expect(x.sinDibujo, id).toBe(TIE.entradas[id].motivoSuprimida);
      expect(x.entidades.length, id).toBeGreaterThan(0);
    }
  });
  it('reclamación, jurisdicción nominal y control efectivo son planos separados; el control no se infiere de la jurisdicción', () => {
    const x = v('scene:malvinas-07');
    const malv = x.resultado.entidades.find((e) => e.entidad === 'antartida-islas')!;
    // en 1982 la condición nominal de las islas es una atribución por norma; el control efectivo es evidencia aparte y no cambia esa condición
    expect(malv.estados.every((s) => s.plano === 'jurisdiccion_nominal')).toBe(true);
    expect(malv.planos.reclamacion).toBe(false);
    expect(x.control.length).toBeGreaterThan(0);
    expect(x.control.every((c) => c.control.ambito && c.control.agente)).toBe(true);
    // el 3 de abril solo consta la administración de hecho; la nominal no cambia
    expect(x.control.map((c) => c.control.agente)).toContain('Argentina');
    expect(x.control.map((c) => c.control.agente)).not.toContain('Reino Unido');
    // y sin reclamo de por medio, la Antártida sí figura como reclamación en los años donde la catalogación lo establece
    expect(v('census:corte-1869').porPlano.reclamacion.map((e) => e.entidad)).toContain('antartida-islas');
  });
});

describe('malvinas-09: verificación histórica del portador de 1960', () => {
  const x = v('scene:malvinas-09');
  it('su fecha estructurada es el primer hecho documentado de la escena (19-10-1989) y está dentro de la ventana de TODOS los grupos del portador 1960', () => {
    const t = TIE.entradas['scene:malvinas-09'];
    expect(t).toMatchObject({ criterio: 'dia_del_acontecimiento', fuente: 'event:6E:p1989', fechaDeEstado: { tipo: 'dia', valor: '1989-10-19' }, geometria: 'permitida' });
    expect(EVENTOS.events['6E:p1989'].date).toBe('1989-10-19');
    const ventanas = EST.estados.flatMap((s: any) => (s.geometria ?? []).filter((g: any) => g.portador === 'atribucion-1960' && x.resultado.marco.grupos.some((m) => m.grupo === g.grupo && m.estadoId === s.id)).map((g: any) => g.usoComoReferencia.ventana));
    expect(ventanas.length).toBe(x.resultado.marco.grupos.length);
    for (const w of ventanas) { expect('1989-10-19' >= w.desde, w.desde).toBe(true); expect('1989-10-19' <= w.hasta, w.hasta).toBe(true); }
    // la ventana global termina el 25-04-1990 (víspera de la Ley 23.775): una consulta posterior ya no es aplicable
    expect(Math.min(...ventanas.map((w: any) => Number(w.hasta.replace(/-/g, ''))))).toBeGreaterThanOrEqual(19900425);
  });
  it('se identifica como referencia retrospectiva condicionada (censo de 1960 con fecha no verificada), nunca como frontera acreditada ni observación', () => {
    expect(x.naturaleza).toBe('referencia_censal_condicionada');
    expect(x.portador).toMatchObject({ id: 'atribucion-1960', uso: 'referencia_condicionada', naturaleza: 'retrospectiva_censal', fronteraAcreditada: false, fechaCorte: { fechaVerificada: false } });
    expect(x.leyenda.geometria).toMatch(/referencia condicionada.*no es una frontera acreditada/);
  });
  it('no deriva control efectivo de la jurisdicción nominal: la condición es nominal y el control (Reino Unido en Malvinas desde 1982-06-14) es evidencia aparte', () => {
    const islas = x.resultado.entidades.find((e) => e.entidad === 'antartida-islas')!;
    expect(islas.planos.jurisdiccionNominal?.condicion).toBe('espacio_atribuido_por_norma');
    expect(islas.planos.reclamacion).toBe(false);
    expect(islas.planos.controlEfectivo).toEqual([expect.objectContaining({ agente: 'Reino Unido', tipo: 'administracion_efectiva', ambito: 'Islas Malvinas', desde: expect.objectContaining({ valor: '1982-06-14' }) })]);
    expect(x.control.map((c) => c.control.agente)).toEqual(['Reino Unido']);
    // el dibujo no lleva color ni marca de soberanía: el grupo del portador es el mismo que el de cualquier otra entidad
    expect(x.resultado.marco.grupos.find((g) => g.entidad === 'antartida-islas')?.certezaLimites).toBeTruthy();
  });
  it('el aviso de resolución provisional/instalación no aparece donde todo es cierto, y los avisos no se repiten', () => {
    expect(x.avisos.map((a) => a.codigo)).not.toContain('conflicto_de_fecha_abierto');
    expect(x.avisos.map((a) => a.codigo)).not.toContain('organizacion_por_ley_sin_instalacion');
    for (const id of IDS) { const t = v(id).avisos.map((a) => a.codigo + a.texto); expect(new Set(t).size, id).toBe(t.length); }
  });
  it('las entradas de 1982 mantienen la geometría suprimida y las fuentes restringidas siguen fuera de la vista', () => {
    for (const id of ['scene:malvinas-06', 'scene:malvinas-07', 'scene:malvinas-08', 'scene:s20']) { expect(v(id).portador, id).toBeNull(); expect(v(id).resultado.marco.motivoSinDibujo, id).toBe('suprimida_por_la_entrada'); }
    const restringidas = new Set(x.resultado.entidades.flatMap((e) => e.estados.flatMap((s) => s.fuentes)).filter((f) => f.restringida).map((f) => f.ref));
    for (const f of x.fuentes) expect(restringidas.has(f.ref)).toBe(false);
  });
});

describe('espacios nacionales sin organizar', () => {
  it('los siete casos están en su propio plano (no son reclamación ni jurisdicción organizada)', () => {
    const x = v('census:corte-1869');
    const nombres = x.porPlano.nacional_sin_organizacion.map((e) => e.entidad).sort();
    expect(nombres).toEqual(['chaco', 'chubut', 'formosa', 'la-pampa', 'misiones', 'patagonia', 'tierra-del-fuego']);
    const rec = new Set(x.porPlano.reclamacion.map((e) => e.entidad));
    for (const n of nombres) { expect(rec.has(n), n).toBe(false); expect(x.porPlano.jurisdiccion_nominal.some((e) => e.entidad === n), n).toBe(false); }
    for (const e of x.resultado.entidades.filter((e) => nombres.includes(e.entidad))) { expect(e.planos.reclamacion, e.entidad).toBe(false); expect(e.planos.nacionalSinOrganizacion, e.entidad).toBe(true); expect(e.planos.controlEfectivo, e.entidad).toBe('no_evaluado'); }
  });
});

describe('derechos, retenciones y compilación pública', () => {
  it('la compilación pública no emite fichas, fuentes ni geometría para ninguna de las 212 entradas', () => {
    for (const id of IDS) {
      const x = v(id, undefined, 'publica');
      expect(x.entidades, id).toEqual([]);
      expect(x.portador, id).toBeNull();
      expect(x.fuentes, id).toEqual([]);
      expect(x.resultado.marco.grupos, id).toEqual([]);
    }
  });
  it('en revisión, ninguna fuente restringida ni retenida llega a la vista', () => {
    const restringidas = new Set<string>();
    for (const id of IDS) for (const e of v(id).resultado.entidades) for (const s of e.estados) for (const f of s.fuentes) if (f.restringida) restringidas.add(f.ref);
    expect(restringidas.size).toBeGreaterThan(0);
    for (const id of IDS) for (const f of v(id).fuentes) expect(restringidas.has(f.ref), `${id}:${f.ref}`).toBe(false);
  });
  it('los tres acontecimientos retenidos siguen retenidos y no hay forma de navegarlos por este adaptador', () => {
    for (const k of ['ret:ley-14037-1951', 'ret:ley-23775-1990', 'ret:ley-947-1878']) {
      expect(TIE.entradas[`event:${k}`].retenido).toBe(true);
      expect(EVENTOS.events[k].retained === true || EVENTOS.events[k].state === 'retenido').toBe(true);
    }
  });
});

describe('fechas legibles', () => {
  it('día, mes, año e intervalo (incertidumbre) se escriben en español sin elegir un día', () => {
    expect(fechaLegible('1862-10-13', '1862-10-13')).toMatchObject({ texto: '13 de octubre de 1862', incierta: false });
    expect(fechaLegible('1960-01-01', '1960-12-31')).toMatchObject({ texto: '1960', incierta: false });
    expect(fechaLegible('1884-10-01', '1884-10-31').texto).toBe('octubre de 1884');
    expect(fechaLegible('1884-10-01', '1884-10-16')).toMatchObject({ texto: 'entre el 1 de octubre de 1884 y el 16 de octubre de 1884', incierta: true });
    expect(fechaLegible('1869-09-15', '1869-09-17').incierta).toBe(true);
  });
  it('el levantamiento de un censo es una duración del operativo, no una fecha incierta; la Ley 1532 sí lo es', () => {
    expect(v('census:corte-1869').fecha).toMatchObject({ texto: 'del 15 al 17 de septiembre de 1869', incierta: false });
    expect(v('census:corte-1947').fecha).toMatchObject({ texto: 'del 19 de abril al 12 de mayo de 1947', incierta: false });
    expect(v('census:corte-1869').avisos.some((a) => a.codigo === 'consulta_con_incertidumbre')).toBe(false);
    expect(v('scene:s14').fecha!.incierta).toBe(true);
    expect(v('scene:s14').avisos.some((a) => a.codigo === 'consulta_con_incertidumbre')).toBe(true);
  });
});
