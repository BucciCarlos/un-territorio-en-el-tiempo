// @vitest-environment node
/**
 * E18-H · Integración de E16-D1 a D4: reservas, atribuciones, localizadores y retenciones.
 * No aprueba nada: comprueba que las redacciones prudentes se aplicaron y que las seis retenciones, los estados de fecha
 * y las aprobaciones siguen intactos.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const j = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const ev = j('public/data/narrative/eventos.json');
const story = j('public/data/narrative/story.json');
const corr = j('public/data/narrative/correcciones.json');
const tiempos = j('public/data/estados/tiempos.json');
const places = j('public/data/localizaciones/catalogo.json');
const ledger = j('content/aprobaciones.json');
const E = ev.events as Record<string, any>;

describe('E18-H · retenciones, estados y aprobaciones intactos', () => {
  it('no hay aprobaciones y las seis retenciones siguen vigentes', () => {
    expect(ledger.aprobaciones).toEqual([]);
    expect(corr.scenes.s13.grupo).toBe('C');
    expect(corr.chips['6D:h32-conquista'].excluded).toBe(true);
    expect(corr.chips['6E:p1983'].excluded).toBe(true);
    for (const k of ['ret:ley-947-1878', 'ret:ley-14037-1951', 'ret:ley-23775-1990']) {
      expect(E[k].retained, k).toBe(true); expect(E[k].state, k).toBe('retenido');
      expect(E[k].fichaPropuesta.record.state, k).toBe('ficha_5d'); // sigue siendo propuesta, no promovida
    }
  });
  it('s13 conserva 1878 como consulta representativa y el intervalo 1867–1881; el mapa no adelanta 1884', () => {
    const t = tiempos.entradas['scene:s13'];
    expect(t.fechaDeEstado).toMatchObject({ tipo: 'anio', valor: '1878' });
    expect(t.fechaNarrativa).toMatchObject({ desde: '1867-01-01', hasta: '1881-12-31' });
    const s13 = story.scenes.find((s: any) => s.id === 's13');
    expect(JSON.stringify(s13.map)).toMatch(/estado político-administrativo representativo de 1878/);
    expect(JSON.stringify(s13.map)).toMatch(/sin adelantar su cartografía a 1878/);
    expect(JSON.stringify(s13.map)).not.toMatch(/corte 1884/);
    expect(JSON.stringify(s13)).not.toMatch(/conducidas por Julio A\. Roca/);
  });
  it('p1983 sigue condicionado, retenido y asociado explícitamente a s20 (no a malvinas-08)', () => {
    expect(E['6E:p1983'].state).toBe('condicionado');
    expect(ev.sceneEvents.s20).toContain('6E:p1983');
    expect(ev.sceneEvents['malvinas-08']).not.toContain('6E:p1983');
  });
});

describe('E18-H · D4 Malvinas', () => {
  it('Resolución 3160: identifica a ambas partes y se respalda en el texto íntegro y el registro oficial', () => {
    const e = E['6E:d1973'];
    expect(e.summary).toMatch(/entre la Argentina y el Reino Unido.*solución pacífica.*sin demora/);
    expect(e.sources.map((s: any) => s.ref).sort()).toEqual(['6E:UN-3160-iri', '6E:UN-3160-mandatos']);
    expect(e.reservas.join(' ')).toMatch(/no fue accesible directamente/);
    expect(e.reservas.join(' ')).toMatch(/no adjudica el título de soberanía/);
    expect(corr.chips['6E:d1973'].summary).toBe(e.summary);
  });
  it('Lexington: acciones concretas respaldadas, sin destrucción total, con contraste estadounidense', () => {
    const e = E['6E:h1831'];
    expect(e.summary).toMatch(/inutilizaron armamento/);
    expect(e.summary + e.consequence).not.toMatch(/destruy|Dañó el asentamiento/);
    expect(e.consequence).toMatch(/versiones contrapuestas/);
    expect(e.sources.map((s: any) => s.ref)).toEqual(expect.arrayContaining(['6E:AGN-INTRO', '6E:DANFS-DUNCAN', '6E:FPNA-1', '6E:DUNCAN-INFORME']));
    expect(corr.chips['6E:h1831'].summary).toBe(e.summary);
  });
  it('nómina de la Sarandí: 16 de enero es la fecha del registro, no la de salida; distingue la Rapid', () => {
    const e = E['6E:h1833-16'];
    expect(e.summary).toMatch(/16 de enero de 1833.*Sarandí.*Rapid/s);
    expect(e.reservas.join(' ')).toMatch(/La fecha corresponde al registro/);
    expect(e.reservas.join(' ')).toMatch(/rótulo editorial/);
  });
  it('pérdidas de 1982: atribuidas al National Army Museum, sin tratar a todos como militares ni desglosar', () => {
    const e = E['6E:p1982'];
    expect(e.summary).toMatch(/^El National Army Museum registra/);
    expect(e.summary).toMatch(/también civiles/);
    expect(e.summary).not.toMatch(/649 militares/);
    expect(e.reservas.join(' ')).toMatch(/no publicar un desglose/);
  });
  it('p1983: multicausal, con terrorismo de Estado y sin restablecimiento instantáneo; Fontana solo por resumen', () => {
    const e = E['6E:p1983'];
    expect(e.summary).toMatch(/terrorismo de Estado/);
    expect(e.summary).not.toMatch(/obligando/);
    expect(e.context).toMatch(/multicausal y debatido/);
    expect(e.consequence).not.toMatch(/Restablecimiento del Estado de derecho/);
    expect(e.reservas.join(' ')).toMatch(/solo el resumen oficial/);
    const loc = (ref: string) => e.sources.find((s: any) => s.ref === ref).locators.join(' ');
    expect(loc('6E:alonso-2018')).toMatch(/59–60, 64–68 y 71–77/);
    expect(loc('6E:rodriguez-2024')).toMatch(/pp\. 3–4 del PDF/);
  });
});

describe('E18-H · D1/D2 fundaciones, autonomías y trazabilidad', () => {
  it('Sancti Spiritu y Jujuy no presentan un día como acreditado', () => {
    expect(E['6C:sancti-spiritu-1527'].date).toBe('1527; día de establecimiento discutido');
    expect(E['6C:sancti-spiritu-1527'].reservas.join(' ')).toMatch(/no acredita un día único de establecimiento/);
    expect(E['6C:jujuy-1593'].date).toMatch(/19 de abril es la fecha conmemorativa/);
    expect(E['6C:jujuy-1593'].reservas.join(' ')).toMatch(/Nombre exacto de 1593 por verificar/);
  });
  it('Buenos Aires 1580, La Rioja, Mendoza y Santa Fe: reservas de transcripción/descripción, sin cotejo directo', () => {
    expect(E['6C:buenos-aires-1580'].reservas.join(' ')).toMatch(/cotejados en una transcripción/);
    expect(E['6C:buenos-aires-1580'].sources.find((s: any) => s.ref === '6R:R17').locators[0]).toMatch(/acta, inicio y disposición/);
    expect(E['6R:la-rioja-1591'].date).toBe('1591');
    expect(E['6R:la-rioja-1591'].reservas.join(' ')).toMatch(/20 de mayo de 1591/);
    expect(E['6C:mendoza-1561'].reservas.join(' ')).toMatch(/descripción archivística/);
    expect(E['6R:santa-fe-old-to-current'].date).toBe('1651-1660');
    expect(E['6R:santa-fe-old-to-current'].summary).toMatch(/fue gradual.*1660/);
  });
  it('autonomías: T19, T24, T25 y T27 atribuyen y piden cotejo; T23 conserva su reserva del día convencional', () => {
    expect(E['6S:T19'].summary).toMatch(/Una transcripción fecha el acta/);
    expect(E['6S:T24'].summary).toMatch(/no representan una fusión/);
    expect(E['6S:T25'].summary).toMatch(/ff\. 259v–261; falta cotejar/);
    expect(E['6S:T27'].summary).toMatch(/reconocimiento salteño y los límites requieren cotejo/);
    expect(E['6S:T23'].reservas.join(' ')).toMatch(/Día convencional inferido; acta sin fecha según Gargaro/);
    expect(E['6S:T05'].summary).toMatch(/Falta cotejar el instrumento/);
    expect(E['6S:T07'].summary).toMatch(/16 de diciembre de 1617/);
  });
  it('escena qc-tucuman: real provisión de 1563 sin aplicación inmediata demostrada', () => {
    const s = story.scenes.find((x: any) => x.id === 'qc-tucuman');
    expect(s.lead).toMatch(/real provisión del 29 de agosto de 1563/);
    expect(s.comprehension).toBe(s.lead);
    expect(s.date.display).toBe('1563');
  });
  it('localizadores propios en virreinato-1776, T31 y T34: no repiten el resumen ni elevan lecturas', () => {
    const loc = (k: string, ref: string) => E[k].sources.find((s: any) => s.ref === ref).locators.join(' || ');
    expect(loc('6C:virreinato-1776', '6C:rc-virreinato-1776')).toBe('disposición de 1 de agosto de 1776, transcripción');
    expect(loc('6C:virreinato-1776', '6C:comadran-ruiz')).toBe('apartado IV, pp. 159–163');
    for (const [k, refs] of [['6S:T31', ['6S:S41', '6S:S64', '6S:S66', '6S:S04']], ['6S:T34', ['6S:S57', '6S:S65', '6S:S66']]] as const) {
      for (const r of refs) { const l = loc(k, r); expect(l, `${k} ${r}`).not.toContain(E[k].summary.slice(0, 60)); expect(l.length).toBeLessThan(500); }
    }
    expect(loc('6S:T34', '6S:S65')).toMatch(/otra fuente sitúa la aprobación formal el 24/);
    expect(loc('6S:T34', '6S:S57')).toMatch(/no acredita por sí solo que ocurriera el 21 de octubre/);
    expect(loc('6S:T31', '6S:S04')).toMatch(/1858 \(no de 1854\)/);
  });
});

describe('E18-H · D3 h32 y leyes', () => {
  it('h32: Valcheta y Choele Choel no se atribuyen a Vezub y de Jong; locators por página', () => {
    const e = E['6D:h32-conquista'];
    const v = e.sources.find((s: any) => s.ref === '6D:vezub-dejong-2019').locators.join(' ');
    expect(v).toMatch(/p\. 8/); expect(v).toMatch(/p\. 12.*no nombra Valcheta ni Choele Choel/);
    expect(v).not.toMatch(/campos de concentración de Valcheta/);
    expect(e.consequence).toMatch(/arts\. 5º a 8º/);
    expect(e.consequence).toMatch(/Pendiente de cotejo/);
    expect(JSON.stringify(e)).not.toMatch(/calfucur/i);
  });
  it('las tres fichas propuestas usan la redacción preparatoria de D3 y siguen retenidas', () => {
    const f = (k: string) => E[k].fichaPropuesta.ficha;
    expect(f('ret:ley-947-1878').summary).toMatch(/Una transcripción la encabeza con fecha 5 de octubre/);
    expect(f('ret:ley-947-1878').uncertainty.note).toMatch(/no es un facsímil/);
    expect(f('ret:ley-14037-1951').summary).toMatch(/La organización institucional ocurrió en etapas posteriores/);
    expect(f('ret:ley-14037-1951').editorial.fechas.implementacion.estado).toBe('pendiente_de_cotejo_con_fuente_propia');
    expect(f('ret:ley-23775-1990').summary).toMatch(/observó la delimitación sancionada.*nueva enumeración territorial/);
    expect(f('ret:ley-23775-1990').summary).not.toMatch(/segundo párrafo del artículo 1º fue incorporado recién/);
  });
});

describe('E18-H · D1 lugares del Barco y Santiago', () => {
  const P = (id: string) => places.places.find((p: any) => p.id === id);
  const text = (id: string) => JSON.stringify(P(id));
  it('Fortuny, Christensen y Castiglione tienen ficha pública con enlace y se identifican como lo que son', () => {
    const S = places.sources ?? places.fuentes;
    for (const id of ['fortuny-1966', 'christensen-1918', 'castiglione-2012', 'carmignani-2018', 'lorandi-boixados-1987']) expect(S[id]?.url, id).toMatch(/^https:\/\//);
    expect(S['castiglione-2011']).toBeUndefined();
    expect(S['castiglione-2012'].cita).toMatch(/2012.*pp\. 157–174/);
    expect(S['christensen-1918'].nota).toMatch(/No se consultó directamente/);
    expect(S['christensen-1918'].cita).toMatch(/Revista de la Universidad Nacional de Córdoba/);
    expect(S['fortuny-1966'].nota).toMatch(/no prueba qué dice sobre Barco II/);
  });
  it('Barco I–III y Santiago no afirman lo que los informes no acreditan', () => {
    expect(text('lugar-barco-i')).not.toMatch(/fecha acreditada por el extracto/);
    expect(text('lugar-barco-i')).not.toMatch(/Localización aproximada en el entorno de Ibatín/);
    expect(text('lugar-barco-ii')).not.toMatch(/Levillier y Pablo Fortuny analizaron/);
    expect(text('lugar-barco-ii')).toMatch(/Las Flechas y Santa Rosa/);
    const hip = P('lugar-barco-ii').hypotheses.find((h: any) => h.id === 'region-calchaqui');
    expect(hip.reasoning).not.toMatch(/Tolomb/);
    expect(text('lugar-barco-iii')).not.toMatch(/borraron la traza/);
    expect(text('lugar-barco-iii')).toMatch(/Castiglione, en 2012, atribuyó/);
    expect(text('lugar-barco-iii')).not.toMatch(/En mayo de 1553/);
    expect(text('lugar-santiago-1553')).not.toMatch(/demostró que el propio cabildo/);
    expect(text('lugar-santiago-1553')).not.toMatch(/entre mediados de junio y julio/);
    expect(text('lugar-santiago-1553')).toMatch(/Di Lullo adhiriendo/);
  });
  it('no se agregan coordenadas ni se mueven las regiones: las referencias actuales conservan su coordenada', () => {
    expect(P('lugar-barco-i').references.find((r: any) => r.id === 'ref-ibatin').coordinates).toEqual([-65.586944444444, -27.220555555556]);
    expect(P('lugar-barco-ii').references.find((r: any) => r.id === 'ref-san-carlos').coordinates).toEqual([-65.9290576404045, -25.8931666483173]);
    for (const p of places.places.filter((x: any) => /barco|santiago-1553/.test(x.id))) for (const h of p.hypotheses) expect(h.coordinates, `${p.id}/${h.id}`).toBeUndefined();
  });
});
