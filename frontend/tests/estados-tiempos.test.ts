/**
 * R2-C / E3 · fechas estructuradas de la cronología: cobertura, criterios, intervalos, retenciones, supresión de geometría en 1982,
 * epílogo 2026, estabilidad de identificadores, narrativa intacta, determinismo y compatibilidad con el catálogo E1.
 * Datos REALES; las mutaciones de los casos negativos se hacen sobre copias en memoria.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { adyacenciasDe, buildEstadosDoc, fechaBounds, stable as stableEstados, validateEstados } from '../scripts/lib/estados.mjs';
import { buildTiemposDoc, cotas, fechaEstructuradaDeEvento, listaDeRevision, stable, validateTiempos, ventanaDeGuerra } from '../scripts/lib/estadosTiempos.mjs';
import { buildInventory, evaluate, loadReview, defaultPaths, REQUIRED_SCOPES } from '../scripts/lib/publication.mjs';

const ROOT = resolve(__dirname, '..');
const raw = (p: string) => readFileSync(resolve(ROOT, p));
const read = (p: string) => raw(p).toString('utf8');
const json = (p: string) => JSON.parse(read(p));
const sha = (p: string) => createHash('sha256').update(raw(p)).digest('hex');
const paths = defaultPaths(ROOT);
const clone = <T,>(x: T): T => structuredClone(x);

const SRC = json('content/estados-tiempos.base.json');
const STORY = json('public/data/narrative/story.json');
const EVENTOS = json('public/data/narrative/eventos.json');
const VIEWER = json('public/data/census/viewer-metadata.json');
const JUR = json('content/jurisdicciones.base.json');
const CAT = json('content/estados.base.json');
const INPUTS = Object.fromEntries(
  ['public/data/narrative/story.json', 'public/data/narrative/eventos.json', 'public/data/narrative/camara.json', 'public/data/census/viewer-metadata.json', 'content/jurisdicciones.base.json', 'content/estados.base.json'].map((p) => [p.split('/').at(-1), sha(p)]),
);
const CTX = { story: STORY, eventos: EVENTOS, viewer: VIEWER, jur: JUR, catalogo: CAT, inputs: INPUTS };
const DOC = json('public/data/estados/tiempos.json');
const E = DOC.entradas as Record<string, any>;
const errs = (src: any, ctx: any = CTX) => validateTiempos(src, ctx).errors.join('\n');
const mut = (f: (s: any) => void) => { const s = clone(SRC); f(s); return errs(s); };
const desdeDe = (t: any) => t.fechaDeEstado && cotas(t.fechaDeEstado);
const escenas = Object.entries(E).filter(([, t]) => t.tipo === 'escena');
const censos = Object.entries(E).filter(([, t]) => t.tipo === 'censo');

describe('documento real', () => {
  it('es válido y lo publicado coincide byte a byte con lo que se genera (equivale a «npm run estados:tiempos:check»)', () => {
    expect(validateTiempos(SRC, CTX).errors).toEqual([]);
    expect(read('public/data/estados/tiempos.json')).toBe(stable(buildTiemposDoc(SRC, CTX)));
  });
  it('es determinista: dos generaciones son idénticas y la fuente no se altera', () => {
    const antes = stable(SRC);
    const a = stable(buildTiemposDoc(SRC, CTX));
    const b = stable(buildTiemposDoc(SRC, CTX));
    expect(a).toBe(b);
    expect(stable(SRC)).toBe(antes);
  });
  it('«--check» del script termina bien y no escribe', () => {
    const antes = sha('public/data/estados/tiempos.json');
    const out = execFileSync('node', ['scripts/build-estados-tiempos.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(out).toMatch(/válidas y coinciden/);
    expect(sha('public/data/estados/tiempos.json')).toBe(antes);
  });
  it('declara el contrato, el rol y los hashes de los insumos', () => {
    expect(DOC).toMatchObject({ schemaVersion: 1, role: 'state_dates', contrato: 'H0' });
    expect(DOC.inputsSha256).toEqual(INPUTS);
    expect(DOC.guerra1982).toEqual({ desde: '1982-04-02', hasta: '1982-06-14' });
  });
});

describe('cobertura completa', () => {
  it('registra las 54 escenas, los 10 cortes censales, todos los acontecimientos, los hitos culturales y el epílogo, ni más ni menos', () => {
    expect(escenas).toHaveLength(54);
    expect(escenas.map(([k]) => k).sort()).toEqual(STORY.scenes.map((s: any) => `scene:${s.id}`).sort());
    expect(censos).toHaveLength(10);
    expect(censos.map(([k]) => k).sort()).toEqual(VIEWER.cortes.map((c: any) => `census:${c.periodId}`).sort());
    const claves = Object.keys(EVENTOS.events);
    const culturales = (EVENTOS.cultural?.eventos ?? []).map((c: any) => c.key);
    expect(culturales).toHaveLength(3);
    for (const k of [...claves, ...culturales]) expect(E[`event:${k}`], k).toBeTruthy();
    expect(Object.values(E).filter((t) => t.tipo === 'acontecimiento')).toHaveLength(claves.length);
    expect(DOC.counts).toMatchObject({ entradas: Object.keys(E).length, escenas: 54, censos: 10, acontecimientos: claves.length, culturales: 3, epilogos: 1 });
    expect(Object.keys(E)).toHaveLength(54 + 10 + claves.length + 3 + 1);
  });
  it('detecta una escena, un censo, un acontecimiento o un epílogo faltante y una entrada desconocida', () => {
    for (const k of ['scene:s05', 'census:corte-1895', 'event:5D:ley-1532-1884', 'epilogo:malvinas-2026']) expect(mut((s) => { delete s.entradas[k]; }), k).toMatch(new RegExp(`falta la entrada ${k}`));
    expect(mut((s) => { s.entradas['scene:inexistente'] = clone(s.entradas['scene:s05']); })).toMatch(/entrada desconocida: scene:inexistente/);
  });
  it('los identificadores son estables y siguen el formato del contrato (hito cultural como «event:<clave>», decisión documentada)', () => {
    for (const k of Object.keys(E)) expect(k, k).toMatch(/^(scene:[\w-]+|census:corte-\d{4}|event:\S+|epilogo:malvinas-2026)$/);
    expect(Object.keys(E).filter((k) => k.startsWith('event:6F:mundial-'))).toHaveLength(3);
    expect(Object.keys(E).some((k) => k.startsWith('cultural:'))).toBe(false);
    // el orden de las claves es el de la generación estable: dos escrituras no reordenan nada
    expect(Object.keys(JSON.parse(stable(DOC)).entradas)).toEqual(Object.keys(JSON.parse(stable(buildTiemposDoc(SRC, CTX))).entradas));
  });
});

describe('fecha de consulta, intervalos e incertidumbre', () => {
  it('toda entrada con estado declara fecha estructurada, criterio, justificación y política de geometría; ninguna usa texto libre como fecha', () => {
    for (const [k, t] of Object.entries(E)) {
      if (t.modo !== 'estado') continue;
      expect(['dia', 'mes', 'anio', 'intervalo'], k).toContain(t.fechaDeEstado.tipo);
      expect(cotas(t.fechaDeEstado), k).toBeTruthy();
      expect(String(t.justificacion ?? '').length, k).toBeGreaterThan(10);
      expect(['permitida', 'suprimida'], k).toContain(t.geometria);
      expect(t.criterio, k).toBeTruthy();
    }
  });
  it('la fecha de consulta de una escena cae dentro de su intervalo narrativo; el intervalo se conserva para mostrar que no es una fecha de inicio', () => {
    for (const [k, t] of escenas) {
      if (t.modo !== 'estado') continue;
      const c = desdeDe(t)!;
      const n = t.fechaNarrativa;
      expect(n.desde, k).toBeTruthy();
      expect(c.lo >= n.desde, `${k} ${c.lo} >= ${n.desde}`).toBe(true);
      if (n.hasta) expect(c.hi <= n.hasta, `${k} ${c.hi} <= ${n.hasta}`).toBe(true);
    }
  });
  it('la fecha de una escena no es simplemente el comienzo de su intervalo cuando el intervalo es largo (no se infiere del texto ni del orden)', () => {
    const distintas = escenas.filter(([, t]) => t.modo === 'estado' && t.fechaNarrativa.hasta && t.fechaNarrativa.hasta.slice(0, 4) !== t.fechaNarrativa.desde.slice(0, 4) && desdeDe(t)!.lo !== t.fechaNarrativa.desde);
    expect(distintas.length).toBeGreaterThanOrEqual(8);
  });
  it('las fechas inciertas o en conflicto siguen siendo intervalos con semántica de incertidumbre, nunca un día elegido', () => {
    for (const k of ['scene:s14', 'scene:s15', 'event:5D:ley-1532-1884', 'event:5D:ley-14408-1955']) {
      const t = E[k];
      expect(t.conflicto, k).toBeTruthy();
      expect(t.fechaDeEstado.tipo, k).toBe('intervalo');
      expect(t.fechaDeEstado.semantica, k).toBe('incertidumbre');
    }
    // el conflicto de la capital (CF-CABA-1880) no afecta la fecha de la norma citada (un día cierto): queda registrado, no se resuelve
    expect(E['event:6D:h33-capital']).toMatchObject({ conflicto: 'CF-CABA-1880', fechaDeEstado: { tipo: 'dia', valor: '1880-09-20' } });
    expect(E['scene:s14'].fechaDeEstado).toMatchObject({ desde: '1884-10-01', hasta: '1884-10-16' });
    // la sanción y la promulgación no se mezclan: la Ley 1532 sigue como intervalo y la Ley 14408 también
    expect(E['event:5D:ley-14408-1955'].fechaDeEstado).toMatchObject({ desde: '1955-06-15', hasta: '1955-06-16' });
    expect(E['event:ret:ley-947-1878'].fechaDeEstado.tipo).toBe('intervalo');
  });
  it('un intervalo sin marca de incertidumbre, o un conflicto abierto resuelto con un día, se rechaza', () => {
    expect(mut((s) => { delete s.entradas['scene:s14'].fechaDeEstado.semantica; })).toMatch(/s14/);
    expect(mut((s) => { s.entradas['scene:s14'].fechaDeEstado = { tipo: 'dia', valor: '1884-10-16', certeza: 'alta' }; })).toMatch(/s14/);
  });
  it('un acontecimiento con su propia fecha no cambia la fecha histórica: la de consulta coincide con la fecha estructurada del acontecimiento', () => {
    let revisados = 0;
    for (const [k, t] of Object.entries(E)) {
      if (t.tipo !== 'acontecimiento' || t.criterio !== 'dia_del_acontecimiento') continue;
      const est = fechaEstructuradaDeEvento(EVENTOS.events[k.slice(6)]);
      if (!est || 'conflicto' in est) continue;
      expect(t.fechaDeEstado.tipo, k).toBe(est.tipo);
      expect(t.fechaDeEstado.valor, k).toBe(est.valor);
      revisados++;
    }
    expect(revisados).toBeGreaterThan(80);
    expect(mut((s) => { s.entradas['event:6F:tierra-del-fuego-territorio-1957'].fechaDeEstado = { tipo: 'dia', valor: '1957-03-01', certeza: 'alta' }; })).toMatch(/tierra-del-fuego-territorio-1957/);
  });
  it('un criterio inválido o una fecha que no cae en la norma citada se rechazan', () => {
    expect(mut((s) => { s.entradas['scene:s12'].criterio = 'a_ojo'; })).toMatch(/s12/);
    expect(mut((s) => { s.entradas['scene:s12'].fechaDeEstado = { tipo: 'dia', valor: '1863-01-01', certeza: 'alta' }; })).toMatch(/s12/);
  });
});

describe('lectura representativa', () => {
  it('las escenas largas sin cambio propio documentan intervalo narrativo, fecha elegida, motivo y decisión editorial', () => {
    const lecturas = Object.entries(E).filter(([, t]) => t.criterio === 'lectura_representativa');
    expect(lecturas.map(([k]) => k).sort()).toEqual(['event:6R:santa-fe-old-to-current', 'scene:qc-autonomias', 'scene:qc-santa-fe-traslado', 'scene:s07', 'scene:s13']);
    expect(lecturas).toHaveLength(DOC.counts.lecturasRepresentativas);
    for (const [k, t] of lecturas) {
      expect(String(t.justificacion).length, k).toBeGreaterThan(20);
      if (k.startsWith('scene:')) { expect(t.fechaNarrativa.desde, k).toBeTruthy(); expect(t.fechaNarrativa.hasta, k).toBeTruthy(); }
    }
    expect(E['scene:s07'].fechaDeEstado).toMatchObject({ tipo: 'anio', valor: '1812', certeza: 'media' });
    expect(E['scene:s13'].fechaDeEstado).toMatchObject({ tipo: 'anio', valor: '1878' });
  });
  it('una lectura representativa sin motivo de revisión se rechaza', () => {
    expect(mut((s) => { delete s.entradas['scene:s07'].revision; })).toMatch(/s07/);
  });
  it('la lista de revisión humana incluye s07, s12, s13, s14, s15 y s16 en el nivel alto y no corrige el orden narrativo', () => {
    const r = listaDeRevision(SRC, CTX);
    const alto = r.lecturas.filter((l: any) => l.nivel === 'alto').map((l: any) => l.id).sort();
    for (const id of ['scene:s07', 'scene:s12', 'scene:s13', 'scene:s14', 'scene:s15', 'scene:s16']) expect(alto, id).toContain(id);
    expect(r.lecturas.length).toBeGreaterThanOrEqual(40);
    // s12 (1862) va antes que qc-estados en la narrativa, pero la narrativa no es monótona: se informa, no se corrige
    expect(r.ordenNoMonotono.length).toBeGreaterThan(0);
    const orden = STORY.scenes.map((s: any) => s.id);
    expect(orden.indexOf('s12')).toBeLessThan(orden.indexOf('s14'));
  });
});

describe('entradas sin estado, epílogo 2026 y Malvinas', () => {
  it('las entradas sin estado declaran un motivo y ni fecha de consulta ni geometría', () => {
    const sin = Object.entries(E).filter(([, t]) => t.modo === 'sin_estado');
    expect(sin.map(([k]) => k).sort()).toEqual(['epilogo:malvinas-2026', 'event:6C:precolonial-diversity', 'event:6F:mundial-futbol-argentina-1978', 'event:6F:mundial-futbol-mexico-1986', 'event:6F:mundial-futbol-qatar-2022', 'scene:malvinas-01', 'scene:s01', 'scene:s09']);
    for (const [k, t] of sin) {
      expect(t.motivo, k).toBeTruthy();
      expect(t.fechaDeEstado, k).toBeUndefined();
      expect(t.geometria, k).toBeUndefined();
    }
    expect(E['scene:s01'].motivo).toBe('prehispanico_sin_politica');
    expect(E['scene:s09'].motivo).toBe('escena_documental_sin_efecto_territorial');
  });
  it('el epílogo 2026 es una entrada propia, sin estado territorial ni herencia de geometría, con su concepto', () => {
    const ep = E['epilogo:malvinas-2026'];
    expect(ep).toMatchObject({ modo: 'sin_estado', tipo: 'epilogo', motivo: 'epilogo_editorial', marcador: { etiqueta: '2026', anio: 2026 } });
    expect(ep.fechaDeEstado).toBeUndefined();
    expect(ep.geometria).toBeUndefined();
    expect(mut((s) => { s.entradas['epilogo:malvinas-2026'].modo = 'estado'; })).toMatch(/epilogo/);
    expect(mut((s) => { s.entradas['epilogo:malvinas-2026'].fechaDeEstado = { tipo: 'anio', valor: '2026', certeza: 'alta' }; })).toMatch(/epilogo/);
    expect(mut((s) => { delete s.entradas['epilogo:malvinas-2026'].concepto; })).toMatch(/concepto/);
    expect(SRC.entradas['epilogo:malvinas-2026'].concepto).toBe('El recorrido continúa');
    // el epílogo no es una escena: la narrativa sigue teniendo 13 escenas de Malvinas
    expect(escenas.filter(([, t]) => t.hilo === 'malvinas')).toHaveLength(13);
    expect(Object.keys(E).filter((k) => k.startsWith('scene:malvinas-'))).toHaveLength(10);
  });
  it('conflicto 2025/2026: malvinas-10 conserva sus acontecimientos de 2026 con su fecha actual y NO se rotula 2025 sin reconocerlo', () => {
    const ev = EVENTOS.sceneEvents['malvinas-10'] as string[];
    expect(ev).toEqual(expect.arrayContaining(['6E:p2026-ar', '6E:p2026-uk']));
    expect(EVENTOS.events['6E:p2026-ar'].date).toBe('2026-01-03');
    expect(EVENTOS.events['6E:p2026-uk'].date).toBe('2026-09-15');
    expect(E['event:6E:p2026-ar'].fechaDeEstado).toMatchObject({ tipo: 'dia', valor: '2026-01-03' });
    expect(E['event:6E:p2026-uk'].fechaDeEstado).toMatchObject({ tipo: 'dia', valor: '2026-09-15' });
    expect(E['scene:malvinas-10'].fechaDeEstado).toMatchObject({ tipo: 'anio', valor: '2026' });
    expect(E['scene:malvinas-10'].marcador).toBeUndefined();
    // un rótulo 2025 incumple DOS reglas del contrato: el año no pertenece a la escena (que solo tiene 2026) y es anterior a sus acontecimientos
    const m = mut((s) => { s.entradas['scene:malvinas-10'].marcador = { etiqueta: '2025', anio: 2025 }; });
    expect(m).toMatch(/no pertenece a los años de la escena/);
    expect(m).toMatch(/anterior a acontecimientos fechados/);
    // «reconoceEventosPosteriores» solo levanta la segunda: sin cambiar el intervalo de la escena (decisión editorial + story.json) sigue sin ser coherente
    const r = mut((s) => { s.entradas['scene:malvinas-10'].marcador = { etiqueta: '2025', anio: 2025, reconoceEventosPosteriores: { motivo: 'Decisión editorial: 2026 reservado al epílogo.' } }; });
    expect(r).toMatch(/no pertenece a los años de la escena/);
    expect(r).not.toMatch(/anterior a acontecimientos fechados/);
    // y el rótulo de otra escena que sí contiene el año y reconoce los acontecimientos posteriores es válido
    expect(mut((s) => { s.entradas['scene:malvinas-10'].intervaloNarrativo = { desde: '2025-01-01', hasta: '2026-12-31' }; s.entradas['scene:malvinas-10'].marcador = { etiqueta: '2025', anio: 2025, reconoceEventosPosteriores: { motivo: 'Decisión editorial: 2026 reservado al epílogo.' } }; })).not.toMatch(/marcador|años de la escena/);
  });
});

describe('retenciones editoriales', () => {
  it('los tres acontecimientos retenidos siguen retenidos, con su fecha y sin levantarse', () => {
    const ret = Object.entries(E).filter(([, t]) => t.retenido).map(([k]) => k).sort();
    expect(ret).toEqual(['event:ret:ley-14037-1951', 'event:ret:ley-23775-1990', 'event:ret:ley-947-1878']);
    expect(DOC.counts.retenidos).toBe(3);
    for (const k of ret) expect(EVENTOS.events[k.slice(6)], k).toMatchObject({ retained: true });
    expect(mut((s) => { delete s.entradas['event:ret:ley-14037-1951'].retenido; })).toMatch(/retenido/);
    expect(mut((s) => { s.entradas['event:5D:ley-1532-1884'].retenido = true; })).toMatch(/retenido/);
  });
  it('las retenciones no se levantan en los datos protegidos (el estado de retención de eventos.json no cambió)', () => {
    const ev = EVENTOS.events;
    for (const k of ['ret:ley-14037-1951', 'ret:ley-23775-1990', 'ret:ley-947-1878']) expect(ev[k].retained === true || ev[k].state === 'retenido', k).toBe(true);
  });
});

describe('geometría suprimida en 1982', () => {
  it('la ventana se deriva del catálogo (administración de facto) y no está escrita a mano', () => {
    expect(ventanaDeGuerra(CAT)).toEqual({ desde: '1982-04-02', hasta: '1982-06-14' });
  });
  it('toda entrada que toca la ventana suprime la geometría con su motivo, y solo esas', () => {
    const w = ventanaDeGuerra(CAT)!;
    const suprimidas = Object.entries(E).filter(([, t]) => t.geometria === 'suprimida');
    expect(suprimidas).toHaveLength(DOC.counts.geometriaSuprimida);
    for (const [k, t] of Object.entries(E)) {
      if (t.modo !== 'estado') continue;
      const c = desdeDe(t)!;
      const toca = c.lo <= w.hasta && c.hi >= w.desde;
      expect(t.geometria === 'suprimida', `${k} ${c.lo}…${c.hi}`).toBe(toca);
      if (toca) expect(String(t.motivoSuprimida ?? '').length, k).toBeGreaterThan(20);
    }
    for (const k of ['scene:malvinas-07', 'scene:malvinas-08', 'scene:s20']) expect(E[k].geometria, k).toBe('suprimida');
  });
  it('permitir la geometría dentro de la ventana, o suprimirla fuera, se rechaza', () => {
    expect(mut((s) => { s.entradas['scene:malvinas-07'].geometria = 'permitida'; delete s.entradas['scene:malvinas-07'].motivoSuprimida; })).toMatch(/malvinas-07/);
    expect(mut((s) => { s.entradas['scene:s12'].geometria = 'suprimida'; s.entradas['scene:s12'].motivoSuprimida = 'Suprimida sin motivo histórico alguno.'; })).toMatch(/s12/);
  });
  it('el texto no equipara reclamo, jurisdicción nominal y control efectivo', () => {
    const txt = read('public/data/estados/tiempos.json');
    expect(txt).not.toMatch(/soberan[ií]a efectiva de la Argentina sobre las islas en 1982/i);
  });
});

describe('cortes censales', () => {
  it('las fechas de los cortes con día verificado salen de la tabla de atribuciones; las demás se declaran como año o intervalo con su certeza', () => {
    for (const [k, t] of censos) {
      expect(t.criterio, k).toBe('corte_censal');
      expect(t.fuente, k).toBe(k);
    }
    for (const y of [1869, 1895, 1914, 1947, 1991]) expect(['dia', 'intervalo'], String(y)).toContain(E[`census:corte-${y}`].fechaDeEstado.tipo);
    expect(E['census:corte-1960'].fechaDeEstado).toMatchObject({ tipo: 'intervalo', desde: '1960-01-01', hasta: '1960-12-31', certeza: 'baja', semantica: 'incertidumbre' });
    for (const y of [1970, 1980, 2001, 2010]) expect(E[`census:corte-${y}`].fechaDeEstado.tipo, String(y)).toMatch(/anio|intervalo/);
  });
  it('una fecha de censo distinta de la de la tabla se rechaza', () => {
    expect(mut((s) => { s.entradas['census:corte-1895'].fechaDeEstado = { tipo: 'dia', valor: '1896-01-01', certeza: 'alta' }; })).toMatch(/1895/);
  });
});

describe('narrativa protegida', () => {
  // E10: huellas revisadas tras las correcciones bibliográficas E9-D/E10. E15-I: story.json y eventos.json cambian a propósito (textos finales de E12-RC y E14-R); E17-B: eventos.json cambia porque los acontecimientos 6S ya no heredan actores de las autoridades de sus entidades; camara.json y scenes.ts no. E17: scenes.ts (separación revisión/pública y numeración, agente A), story.json (p1983↔s20, títulos y fuentes 6G alineados) y eventos.json (actores 6S, p1983) cambian a propósito. E19: scenes.ts (withSettlementFrames sin asentamientos ya terminados) cambia a propósito. E18: story.json y eventos.json (integración E16-D1–D4) cambian a propósito.
  // Las fechas y reglas territoriales se cotejan semánticamente; regenerar tiempos si cambia un insumo.
  const PROTEGIDOS: Record<string, string> = {
    'public/data/narrative/story.json': '97a7821899130bded9bba00e63e917ed4aaaa5ca4c5f58cf800bcbf8b55462ac',
    'public/data/narrative/eventos.json': '6b110eababa08d56d86ef753435a5f409272d341d9f77674687f11fc7bbbdde1',
    'public/data/narrative/camara.json': '886fdb952524c1eeab3b4df75ee8c8126b5725c4e675d64b7d8ea2a9a0b3e44b',
    'src/story/scenes.ts': 'e9a478bd1c5d80cf55d22a3f6731c90ff4c5ead827837a2e27852e29551f7f26',
  };
  it('story.json, eventos.json, camara.json y scenes.ts no se modificaron', () => {
    for (const [p, h] of Object.entries(PROTEGIDOS)) expect(sha(p), p).toBe(h);
  });
  it('el documento registra los hashes de los insumos y se invalida si cambian', () => {
    expect(DOC.inputsSha256['story.json']).toBe(PROTEGIDOS['public/data/narrative/story.json']);
    expect(DOC.inputsSha256['eventos.json']).toBe(PROTEGIDOS['public/data/narrative/eventos.json']);
    expect(DOC.inputsSha256['camara.json']).toBe(PROTEGIDOS['public/data/narrative/camara.json']);
    const otro = stable(buildTiemposDoc(SRC, { ...CTX, inputs: { ...INPUTS, 'story.json': 'x' } }));
    expect(otro).not.toBe(read('public/data/estados/tiempos.json'));
  });
  it('el orden narrativo de las escenas y de los acontecimientos de cada escena queda como está (no se reordena para ajustar fechas)', () => {
    expect(STORY.scenes).toHaveLength(54);
    expect(STORY.scenes.slice(0, 3).map((s: any) => s.id)).toEqual(['s01', 'qc-solis', 'qc-san-julian']);
    expect(Object.keys(EVENTOS.sceneEvents).length).toBeGreaterThan(40);
  });
  it('el registro de aprobaciones y los datos censales no se tocaron', () => {
    const real = JSON.parse(read('content/aprobaciones.json'));
    expect(real.aprobaciones).toEqual([]);
    expect(real.declaracionPublica).toBe('');
  });
});

describe('texto público y compatibilidad con el catálogo E1', () => {
  it('el documento publicable no lleva marcas internas, material restringido ni notas de revisión', () => {
    const txt = read('public/data/estados/tiempos.json');
    expect(txt).not.toMatch(/anida|nc-nd|by-nc|ipums|research\/|ampliacion-concurso|R2-[A-Z]\b|"pending"|"publicable":\s*false/i);
    expect(txt).not.toMatch(/\b(TODO|FIXME)\b/);
    expect(txt).not.toMatch(/"revision"/);
    expect(txt).not.toMatch(/"nota":\s*"[^"]*revisar/i);
    expect(mut((s) => { s.entradas['scene:s05'].justificacion = 'Ver la carpeta research/ del equipo para la fuente.'; })).toMatch(/s05/);
  });
  it('el catálogo E1 sigue siendo válido y su documento publicado coincide (incluido «plano»)', () => {
    // E19: el generador recibe además la vecindad de grupos de cada portador (como build-estados.mjs).
    const ctx = { jur: JUR, eventos: EVENTOS.events, adyacencias: adyacenciasDe(JUR, (c: string) => JSON.parse(read(`public/data/geo/jurisdicciones/${c}.json`))) };
    expect(validateEstados(CAT, ctx).errors).toEqual([]);
    expect(read('public/data/estados/estados.json')).toBe(stableEstados(buildEstadosDoc(CAT, ctx)));
  });
  it('cada condición del catálogo declara un «plano» válido y llega al documento publicado; reclamado no equivale a administrado', () => {
    const PLANOS = ['jurisdiccion_nominal', 'nacional_sin_organizacion', 'reclamacion', 'organizacion_interna', 'sin_atribucion'];
    const pub = json('public/data/estados/estados.json');
    for (const [c, v] of Object.entries<any>(CAT.vocabulario.condiciones)) {
      expect(PLANOS, c).toContain(v.plano);
      expect(pub.vocabulario.condiciones[c].plano, c).toBe(v.plano);
    }
    expect(CAT.vocabulario.condiciones.espacio_reclamado.plano).toBe('reclamacion');
    // H1-FIX: declarar nacional un espacio sin organizarlo NO es, por sí solo, una reclamación ni una jurisdicción organizada
    expect(CAT.vocabulario.condiciones.espacio_nacional_sin_organizar.plano).toBe('nacional_sin_organizacion');
    expect(CAT.vocabulario.condiciones.provincia.plano).toBe('jurisdiccion_nominal');
    expect(CAT.vocabulario.condiciones.parte_de_otra_entidad.plano).toBe('organizacion_interna');
    const ctx = { jur: JUR, eventos: EVENTOS.events };
    const mal = clone(CAT);
    mal.vocabulario.condiciones.provincia.plano = 'soberania_efectiva';
    expect(validateEstados(mal, ctx).errors.join('\n')).toMatch(/plano/);
  });
  it('el catálogo no cambió de alcance ni de contenido por E3 (53 estados, 19 cambios, 13 conflictos)', () => {
    expect(CAT.estados).toHaveLength(53);
    expect(CAT.cambios).toHaveLength(19);
    expect(CAT.conflictos).toHaveLength(13);
    expect(CAT.alcance).toMatchObject({ desde: '1862-01-01', hasta: '1994-12-31' });
    expect(fechaBounds).toBeTypeOf('function');
  });
  it('el componente de estados incluye el documento y sigue BLOQUEADO para publicación; un registro sintético no lo aprueba', () => {
    const inv = buildInventory(loadReview(paths.data));
    const u = inv.byId.get('component:estados')!;
    expect(u.componentFiles).toContain('estados/tiempos.json');
    expect(u.required).toBe(false);
    const ledger = { declaracionPublica: 'PRUEBA SINTÉTICA.', aprobaciones: [{ unidad: 'component:estados', sha256: u.sha256, aprobadoPor: 'Persona ficticia', fecha: '2026-10-25', alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s: string) => [s, true])), reconoce: [...u.acks] }] };
    expect(evaluate(inv, ledger).approved.has('component:estados')).toBe(false);
  });
});

describe('H1-FIX · duración frente a incertidumbre', () => {
  const DURACIONES = ['event:6D:6d-invasiones-britanicas-1806', 'event:6D:6d-defensa-buenos-aires-1807', 'event:6E:g0403-georgias', 'event:6E:g0528', 'event:6E:g0611', 'event:6E:p2013'];
  it('los acontecimientos que duran varios días consultan su primer día documentado y conservan la duración aparte, con la fecha del acontecimiento intacta', () => {
    for (const k of DURACIONES) {
      const t = E[k];
      const txt = String(EVENTOS.events[k.slice(6)].date);
      expect(t.criterio, k).toBe('inicio_del_acontecimiento');
      expect(t.fechaDeEstado, k).toMatchObject({ tipo: 'dia', valor: t.duracion.desde });
      expect(t.fechaDeEstado.semantica, k).toBeUndefined();
      expect(t.incertidumbre, k).toBeUndefined();
      expect(txt.startsWith(`${t.duracion.desde} – ${t.duracion.hasta}`), k).toBe(true);
      expect(t.duracion.desde < t.duracion.hasta, k).toBe(true);
    }
    expect(E['event:6D:6d-invasiones-britanicas-1806'].fechaDeEstado.valor).toBe('1806-06-25');
    expect(E['event:6D:6d-defensa-buenos-aires-1807'].fechaDeEstado.valor).toBe('1807-07-05');
    expect(EVENTOS.events['6E:g0611'].date).toBe('1982-06-11 – 1982-06-14'); // la fecha histórica no se tocó
  });
  it('malvinas-07 consulta el comienzo documentado de la escena (3 de abril); la guerra entera queda como duración narrativa', () => {
    const t = E['scene:malvinas-07'];
    expect(t.criterio).toBe('inicio_de_la_escena');
    expect(t.fechaDeEstado).toEqual({ tipo: 'dia', valor: '1982-04-03', certeza: 'alta' });
    expect(t.fechaNarrativa).toMatchObject({ desde: '1982-04-03', hasta: '1982-06-14' });
    expect(EVENTOS.sceneEvents['malvinas-07'].some((k: string) => EVENTOS.events[k].date.startsWith('1982-04-03'))).toBe(true); // respaldo: primer acontecimiento fechado
    expect(t.geometria).toBe('suprimida'); // la supresión de 1982 se mantiene
  });
  it('todo intervalo de consulta declara una causa real de incertidumbre; no queda ninguna duración etiquetada como incertidumbre', () => {
    const iv = Object.entries(E).filter(([, t]) => t.fechaDeEstado?.tipo === 'intervalo');
    expect(iv.map(([k]) => k).sort()).toEqual(['census:corte-1869', 'census:corte-1947', 'census:corte-1960', 'event:5D:ley-14408-1955', 'event:5D:ley-1532-1884', 'event:ret:ley-947-1878', 'scene:qc-antes-censo', 'scene:s14', 'scene:s15']);
    const causas: Record<string, string> = { 'event:5D:ley-14408-1955': 'conflicto_documental', 'event:5D:ley-1532-1884': 'conflicto_documental', 'scene:s14': 'conflicto_documental', 'scene:s15': 'conflicto_documental', 'event:ret:ley-947-1878': 'transcripcion_discrepante', 'census:corte-1869': 'operativo_censal', 'census:corte-1947': 'operativo_censal', 'scene:qc-antes-censo': 'operativo_censal', 'census:corte-1960': 'fecha_no_verificada' };
    for (const [k, t] of iv) expect(t.incertidumbre?.causa, k).toBe(causas[k]);
    for (const [k, t] of Object.entries(E)) if (t.fechaDeEstado?.tipo !== 'intervalo') expect(t.incertidumbre, k).toBeUndefined();
    // la incertidumbre real se conserva: sin elegir entre sanción y promulgación ni entre 4 y 5 de octubre
    expect(E['event:5D:ley-1532-1884'].fechaDeEstado).toMatchObject({ desde: '1884-10-01', hasta: '1884-10-16' });
    expect(E['event:ret:ley-947-1878'].fechaDeEstado).toMatchObject({ desde: '1878-10-04', hasta: '1878-10-05' });
  });
  it('el validador rechaza copiar una duración como incertidumbre (acontecimiento, escena o criterio de punto)', () => {
    // intervalo con el mismo rango que la duración del acontecimiento
    expect(mut((s) => { const t = s.entradas['event:6E:g0528']; t.fechaDeEstado = { tipo: 'intervalo', desde: '1982-05-28', hasta: '1982-05-29', certeza: 'media', semantica: 'incertidumbre' }; t.incertidumbre = { causa: 'transcripcion_discrepante' }; })).toMatch(/copia la duración|apunta a un día/);
    // criterio de comienzo con un intervalo (el caso malvinas-07 original)
    const m = mut((s) => { const t = s.entradas['scene:malvinas-07']; t.fechaDeEstado = { tipo: 'intervalo', desde: '1982-04-03', hasta: '1982-06-14', certeza: 'alta', semantica: 'incertidumbre' }; t.incertidumbre = { causa: 'conflicto_documental' }; });
    expect(m).toMatch(/malvinas-07/);
    expect(m).toMatch(/copia el intervalo narrativo/);
    expect(m).toMatch(/no admite un intervalo/);
    // sin causa
    expect(mut((s) => { delete s.entradas['event:5D:ley-1532-1884'].incertidumbre; })).toMatch(/declara su causa/);
    // causa sin respaldo en el catálogo
    expect(mut((s) => { delete s.entradas['event:5D:ley-1532-1884'].conflicto; })).toMatch(/conflicto_documental/);
    // justificación que describe una duración
    expect(mut((s) => { s.entradas['event:ret:ley-947-1878'].justificacion = 'Días de la sanción de la ley en el Congreso.'; })).toMatch(/duración/);
    // incertidumbre en una fecha que no es un intervalo
    expect(mut((s) => { s.entradas['scene:s12'].incertidumbre = { causa: 'conflicto_documental' }; })).toMatch(/solo acompaña a un intervalo/);
  });
  it('un acontecimiento que dura varios días no puede consultarse como «dia_del_acontecimiento» ni sin su duración', () => {
    expect(mut((s) => { const t = s.entradas['event:6E:g0528']; t.criterio = 'dia_del_acontecimiento'; delete t.duracion; })).toMatch(/dura varios días/);
    expect(mut((s) => { delete s.entradas['event:6E:g0528'].duracion; })).toMatch(/duracion/);
    expect(mut((s) => { s.entradas['event:6E:g0528'].duracion.hasta = '1982-05-30'; })).toMatch(/debe ser la que declara/);
    expect(mut((s) => { s.entradas['event:6E:g0528'].fechaDeEstado.valor = '1982-05-29'; })).toMatch(/primer día documentado/);
    expect(mut((s) => { s.entradas['scene:s12'].duracion = { desde: '1862-10-13', hasta: '1862-10-14' }; })).toMatch(/solo se declara/);
  });
  it('la duración y la causa llegan al documento publicado sin cambiar ids, conteos ni retenciones', () => {
    expect(E['event:6E:g0528'].duracion).toEqual({ desde: '1982-05-28', hasta: '1982-05-29' });
    expect(E['event:5D:ley-1532-1884'].incertidumbre).toEqual({ causa: 'conflicto_documental' });
    expect(DOC.counts).toMatchObject({ entradas: 212, escenas: 54, censos: 10, acontecimientos: 144, culturales: 3, epilogos: 1, geometriaSuprimida: 19, retenidos: 3 });
    expect(E['epilogo:malvinas-2026']).toMatchObject({ modo: 'sin_estado', motivo: 'epilogo_editorial' });
  });
});
