/**
 * R2-C / E4-B · el estado territorial resuelto (E1+E2+E3) gobierna mapa, atribución, leyenda, HUD y paneles para escenas, acontecimientos y censos.
 * jsdom no pinta: se comprueba qué se dibuja, qué se pide a la red y qué dicen los textos. Las capturas están en el informe de la fase.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { controlledFetch, diskFetch, readJSON } from './helpers';

const ROOT = resolve(__dirname, '..');
const BASE = '/data';
const doc = (y: number) => readJSON<any>(`geo/jurisdicciones/${y}.json`);

function mockMedia(wide = true) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});

const open = async (hash: string, fetchImpl: unknown = diskFetch()) => {
  window.history.replaceState(null, '', hash);
  render(<App dataBase={BASE} fetchImpl={fetchImpl as never} />);
  await screen.findByTestId(hash.startsWith('#p=') ? 'census-hud' : 'hud', {}, { timeout: 8000 });
};
const go = (hash: string) => act(() => { window.history.replaceState(null, '', hash); window.dispatchEvent(new PopStateEvent('popstate')); });
const layer = () => screen.queryByTestId('attribution-layer');
/* E19 · contrato parcial-v1: invariantes derivados del catálogo (no de la salida del resolutor). Una entidad cuyo estado cambia DENTRO de la consulta
   (transición o conflicto) no puede tener grupo dibujado; todo grupo dibujado pertenece a una entidad con un único estado cierto en la consulta. */
const CAT = JSON.parse(readFileSync(resolve(ROOT, 'public/data/estados/estados.json'), 'utf8'));
const cambioCotas = (id: string) => { const f = CAT.cambios.find((c: any) => c.id === id).fecha; return f.tipo === 'intervalo' ? [f.desde, f.hasta] : f.tipo === 'dia' ? [f.valor, f.valor] : [`${f.valor}-01-01`, `${f.valor}-12-31`]; };
const posibleDe = (s: any) => [s.vigencia.desde.cambio ? cambioCotas(s.vigencia.desde.cambio)[0] : CAT.alcance.desde, s.vigencia.hasta.cambio ? cambioCotas(s.vigencia.hasta.cambio)[1] : CAT.alcance.hasta];
const enTransicion = (d: string, h: string) => new Set(Object.keys(CAT.entidades).filter((ent) => {
  const st = CAT.estados.filter((s: any) => s.entidad === ent);
  const cierto = st.some((s: any) => { const t = s.vigencia.tramoCierto; return t.desde && t.hasta && t.desde <= d && h <= t.hasta; });
  const toca = st.some((s: any) => { const [a, b] = posibleDe(s); return a <= h && b >= d; });
  // abiertas: candidatas de un conflicto también dejan la entidad en transición; el criterio de arriba ya las cubre por sus cotas
  return toca && !cierto;
}));
const entidadDeGrupo = (g: string) => CAT.estados.find((s: any) => s.geometria.some((x: any) => x.grupo === g))?.entidad;
const gruposDibujados = () => [...(layer()?.querySelectorAll('[data-group]') ?? [])].map((e) => (e as HTMLElement).dataset.group!);
const verificarParcial = (d: string, h: string) => {
  const l = layer()!;
  expect(l.dataset.contrato).toBe('parcial-v1');
  const dib = gruposDibujados();
  expect(dib.length).toBeGreaterThan(0);
  const trans = enTransicion(d, h);
  for (const g of dib) expect(trans.has(entidadDeGrupo(g)), `${g} pertenece a una entidad en transición`).toBe(false);
  return dib;
};
const toggle = () => screen.getByTestId('toggle-limites');

describe('escenas con marco aplicable', () => {
  it('qc-antes-censo (1869): se dibuja la reconstrucción del censo de 1869 como observación, con su fecha consultada en el HUD y la leyenda', async () => {
    await open('#h=qc-antes-censo');
    const l = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(l.dataset.corte).toBe('1869');
    expect(l.dataset.uso).toBe('observacion_exacta');
    expect(l.querySelectorAll('.sx-attr__fill')).toHaveLength(doc(1869).features.length);
    expect(screen.getByTestId('hud-estado').textContent).toMatch(/Estado territorial: del 15 al 17 de septiembre de 1869.*reconstrucción del censo de 1869/);
    expect(screen.getByTestId('legend-estado').textContent).toMatch(/levantado en la fecha consultada/);
    expect(screen.getByTestId('legend-attribution').textContent).toMatch(/reconstrucción, no fronteras exactas de la época/);
    expect(screen.queryByTestId('census-layer')).toBeNull(); // la malla censal solo es del corte
  });

  it('malvinas-09 usa la reconstrucción de 1960 como REFERENCIA condicionada y lo dice con ambas fechas, sin llamarla geometría exacta', async () => {
    await open('#h=malvinas-09');
    const l = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(l.dataset.corte).toBe('1960');
    expect(l.dataset.uso).toBe('referencia_condicionada');
    const t = screen.getByTestId('legend-estado').textContent!;
    expect(t).toMatch(/19 de octubre de 1989/);
    expect(t).toMatch(/censo de 1960/);
    expect(t).toMatch(/no es una geometría exacta de esa fecha/);
  });

  it('el cajón «Mapa y límites» explica el estado: planos separados, sin control inferido, fuentes sin material restringido', async () => {
    const user = userEvent.setup();
    await open('#h=qc-antes-censo');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    await user.click(screen.getByTestId('open-context'));
    await user.click(screen.getByRole('tab', { name: 'Mapa y límites' }));
    const p = await screen.findByTestId('estado-territorial');
    expect(within(p).getByTestId('estado-sin-organizar').textContent).toMatch(/Espacio declarado nacional, sin organización \(7\)/);
    expect(within(p).getByTestId('estado-sin-organizar').textContent).toMatch(/No es una reclamación frente a otro Estado ni prueba que el Estado lo controlara/);
    expect(within(p).getByTestId('estado-nominal').textContent).toMatch(/no dice quién controlaba efectivamente/);
    expect(within(p).getByTestId('estado-reclamacion').textContent).toMatch(/distinta de la jurisdicción nominal y del control efectivo/);
    for (const n of ['Chaco', 'Formosa', 'Misiones', 'La Pampa', 'Tierra del Fuego', 'Chubut', 'Patagonia']) expect(within(p).getByTestId('estado-sin-organizar').textContent).toContain(n);
    expect(p.textContent).not.toMatch(/R2-|E1|E2|E3|H0|aprobaci|pendiente de revisi|ret:|anida|research\//i);
  });
});

describe('sin geometría aplicable, sin estado y fuera de alcance', () => {
  /* E19 (cambio intencional, contrato parcial-v1): antes ningún grupo se dibujaba porque UNA entidad incierta invalidaba el marco completo. Ahora
     las jurisdicciones en transición (Ley 1532) siguen sin dibujarse y se explican; las independientes conservan su reconstrucción aplicable. */
  it('s14 (Ley 1532, fecha incierta): los territorios en transición no se dibujan y se explican; las jurisdicciones independientes conservan su reconstrucción', async () => {
    await open('#h=s14');
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    const dib = verificarParcial('1884-10-01', '1884-10-16');
    for (const t of ['formosa', 'misiones', 'la-pampa', 'chubut', 'tierra-del-fuego', 'neuquen', 'rio-negro', 'santa-cruz']) expect(dib.map(entidadDeGrupo)).not.toContain(t);
    expect(layer()!.dataset.uso).toBe('referencia_condicionada');
    expect(screen.getByTestId('legend-estado').textContent).toMatch(/fecha incierta/);
    expect(screen.getByTestId('legend-attribution-parcial').textContent).toMatch(/jurisdicciones/);
  });

  it('s15 y s16: solo grupos de entidades con estado cierto; el contorno actual y la base física permanecen', async () => {
    await open('#h=s15');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    verificarParcial('1884-10-01', '1884-10-16');
    go('#h=s16');
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's16'));
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1960'));
    verificarParcial('1957-02-28', '1957-02-28');
    expect(screen.getByTestId('story-reference')).toBeInTheDocument();
  });

  it('s01 (prehispánica): sin estado, sin HUD de fecha territorial, sin leyenda de estado y sin geometría', async () => {
    await open('#h=s01');
    await new Promise((r) => setTimeout(r, 150));
    expect(screen.queryByTestId('hud-estado')).toBeNull();
    expect(screen.queryByTestId('legend-estado')).toBeNull();
    expect(layer()).toBeNull();
  });

  it('s12 (antes de 1869; Ley 28): estado documentado, tránsito entre planos, sin marco; los siete espacios sin organizar no se muestran como reclamación', async () => {
    const user = userEvent.setup();
    await open('#h=s12');
    await waitFor(() => expect(screen.getByTestId('hud-estado').textContent).toMatch(/13 de octubre de 1862/));
    // E19: los siete espacios de la Ley 28 (en transición ese día) no se dibujan; sí las provincias independientes de ese cambio.
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    const dib = verificarParcial('1862-10-13', '1862-10-13');
    for (const t of ['chaco', 'formosa', 'misiones', 'la-pampa', 'tierra-del-fuego', 'chubut', 'patagonia']) expect(dib.map(entidadDeGrupo)).not.toContain(t);
    await user.click(screen.getByTestId('open-context'));
    await user.click(screen.getByRole('tab', { name: 'Mapa y límites' }));
    const p = await screen.findByTestId('estado-territorial');
    const rec = within(p).queryByTestId('estado-reclamacion');
    for (const n of ['Chaco', 'Formosa', 'Misiones', 'La Pampa', 'Tierra del Fuego', 'Chubut', 'Patagonia']) expect(rec?.textContent ?? '').not.toContain(n);
  });
});

describe('navegación: el mapa sigue a la selección y no hereda', () => {
  it('de una escena con marco a una sin marco el relleno anterior desaparece; volver recupera el portador correcto', async () => {
    // E19 tanda 2: la escena «sin marco» es malvinas-07 (supresión de 1982); s14 ya tiene reconstrucción parcial.
    await open('#h=qc-antes-censo');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    go('#h=malvinas-07');
    await waitFor(() => expect(layer()).toBeNull());
    go('#h=qc-antes-censo');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(layer()!.dataset.corte).toBe('1869');
  });

  it('orden no cronológico: 1960 → 1869 → 1991 → epílogo de datos: cada selección dibuja solo su portador', async () => {
    await open('#p=corte-1960');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(layer()!.dataset.corte).toBe('1960');
    go('#h=qc-antes-censo');
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1869'));
    go('#p=corte-1991');
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1991'));
    go('#h=s01');
    await waitFor(() => expect(layer()).toBeNull());
  });

  it('respuesta tardía: si se sale de la escena antes de que llegue su portador, la capa no aparece después', async () => {
    const net = controlledFetch();
    net.hold('geo/jurisdicciones/1869.json');
    await open('#h=qc-antes-censo', net.fn);
    await waitFor(() => expect(net.calls).toContain('geo/jurisdicciones/1869.json'));
    expect(layer()).toBeNull();
    go('#h=malvinas-07'); // E19 tanda 2: escena sin geometría (s14 ya usa el portador 1869)
    await waitFor(() => expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 'malvinas-07'));
    await act(async () => { net.release('geo/jurisdicciones/1869.json'); await new Promise((r) => setTimeout(r, 120)); });
    expect(layer()).toBeNull();
  });

  it('un portador ya visto no se vuelve a pedir; el catálogo y las fechas se piden una sola vez', async () => {
    const net = controlledFetch();
    await open('#h=qc-antes-censo', net.fn);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    go('#h=malvinas-07'); await waitFor(() => expect(layer()).toBeNull()); // E19 tanda 2: escena sin geometría
    go('#h=qc-antes-censo'); await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(net.calls.filter((c) => c === 'geo/jurisdicciones/1869.json')).toHaveLength(1);
    expect(net.calls.filter((c) => c === 'estados/estados.json')).toHaveLength(1);
    expect(net.calls.filter((c) => c === 'estados/tiempos.json')).toHaveLength(1);
  });

  it('si los documentos de estados no se pueden leer, el atlas sigue funcionando con el comportamiento previo (censos con su atribución)', async () => {
    const net = controlledFetch();
    net.fail('estados/estados.json');
    await open('#p=corte-1895', net.fn);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(screen.queryByTestId('hud-estado')).toBeNull();
  });
});

describe('acontecimientos: su fecha propia prevalece sobre la de la escena', () => {
  it('s12 (13-10-1862, Ley 28 en curso): parcial; su acontecimiento de 1865 usa SU fecha y dibuja más grupos; al volver a la escena vuelve el parcial', async () => {
    await open('#h=s12');
    await waitFor(() => expect(screen.getByTestId('hud-estado').textContent).toMatch(/13 de octubre de 1862/));
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    const enEscena = verificarParcial('1862-10-13', '1862-10-13').length;
    go('#h=s12&e=6D%3Ah31-paraguay');
    await waitFor(() => expect(screen.getByTestId('hud-estado').textContent).toMatch(/1865/));
    await waitFor(() => expect(gruposDibujados().length).toBeGreaterThan(enEscena));
    const l = layer()!;
    expect(l.dataset.corte).toBe('1869');
    expect(l.dataset.uso).toBe('referencia_condicionada');
    go('#h=s12');
    await waitFor(() => expect(gruposDibujados().length).toBe(enEscena));
    expect(screen.getByTestId('hud-estado').textContent).toMatch(/13 de octubre de 1862/);
  });
  it('malvinas-05: la escena y su acontecimiento de 1960 usan 1960 como referencia sin inventar la fecha del operativo', async () => {
    await open('#h=malvinas-05&e=6E%3Ad1960');
    const l = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(l.dataset.corte).toBe('1960');
    expect(l.dataset.uso).toBe('referencia_condicionada');
    expect(screen.getByTestId('hud-estado').textContent).toMatch(/14 de diciembre de 1960/);
  });
});

describe('censos', () => {
  it.each([1869, 1895, 1947, 1991])('%i: observación en su propia fecha', async (y) => {
    await open(`#p=corte-${y}`);
    const l = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(l.dataset.corte).toBe(String(y));
    expect(l.dataset.uso).toBe('observacion_exacta');
    expect(screen.getByTestId('hud-estado').textContent).toMatch(new RegExp(`reconstrucción del censo de ${y}`));
  });
  it('1970: referencia condicionada de 1960 con el título correcto del panel (no se presenta como atribución de 1970)', async () => {
    const user = userEvent.setup();
    await open('#p=corte-1970');
    const l = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(l.dataset.corte).toBe('1960');
    expect(l.dataset.uso).toBe('referencia_condicionada');
    await user.click(screen.getByTestId('census-details'));
    expect((await screen.findByTestId('attribution-panel')).textContent).toMatch(/Referencia del censo de 1960 para la fecha consultada \(1970\)/);
    expect(screen.getByTestId('attribution-referencia').textContent).toMatch(/No es una geometría de esa fecha/);
  });
  it('1914 (atribución propia deshabilitada) usa la referencia condicionada de 1895 solo para lo aplicable; Los Andes sin geometría; 2010 fuera del alcance', async () => {
    await open('#p=corte-1914');
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    await waitFor(() => expect(layer()?.dataset.corte).toBe('1895'));
    expect(layer()!.dataset.uso).toBe('referencia_condicionada');
    const dib = verificarParcial('1914-06-01', '1914-06-01').map(entidadDeGrupo);
    for (const t of ['los-andes', 'puna', 'salta', 'jujuy', 'catamarca']) expect(dib).not.toContain(t); // la Ley 3906 (1900) acota sus grupos de 1895
    go('#p=corte-2010');
    await waitFor(() => expect(screen.getByTestId('legend-estado').textContent).toMatch(/1862–1994/));
    expect(layer()).toBeNull();
  });
});

describe('límites actuales', () => {
  it('encendido en una escena con marco: se AGREGAN solo líneas actuales que no repiten una histórica y no sustituyen el estado', async () => {
    await open('#h=qc-antes-censo');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    const before = layer()!.innerHTML;
    fireEvent.click(toggle());
    const extra = await screen.findByTestId('story-provinces');
    expect(extra.getAttribute('class')).toMatch(/sx-prov--secondary/);
    expect(layer()!.innerHTML).toBe(before);
    expect(screen.getByTestId('legend-provinces').textContent).toMatch(/nunca las de la época/);
    fireEvent.click(toggle());
    await waitFor(() => expect(screen.queryByTestId('story-provinces')).toBeNull());
  });
  it('sin etiquetas duplicadas de distintas épocas: cada nombre aparece una vez y los actuales llevan «· hoy»', async () => {
    await open('#h=qc-antes-censo');
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    fireEvent.click(toggle());
    await screen.findByTestId('story-province-labels');
    const hist = [...screen.getByTestId('attribution-labels').querySelectorAll('text')].map((t) => t.textContent!.toLowerCase());
    const hoy = [...screen.getByTestId('story-province-labels').querySelectorAll('text')].map((t) => t.textContent!);
    expect(new Set(hist).size).toBe(hist.length);
    expect(hoy.every((n) => / · hoy$/.test(n))).toBe(true);
    for (const n of hoy) expect(hist).not.toContain(n.replace(/ · hoy$/, '').toLowerCase());
    expect(document.body.textContent).not.toMatch(/ref\. 1[78]\d\d/); // ninguna referencia anterior de otra época
  });
  it('encendido en una escena sin geometría histórica: son solo referencia, no se presentan como límites de la época', async () => {
    await open('#h=malvinas-07'); // E19: s14 ya tiene reconstrucción parcial; la guerra de 1982 conserva su supresión geométrica
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    fireEvent.click(toggle());
    const prov = await screen.findByTestId('story-provinces');
    expect(prov.getAttribute('class')).not.toMatch(/secondary/);
    expect(screen.getByTestId('legend-provinces').textContent).toMatch(/nunca las de la época/);
    expect(screen.getByTestId('legend-estado').textContent).toMatch(/sin dibujarlos|no se dibuja una configuración|sin dibujar la reconstrucción/);
  });
});

describe('Malvinas 1982', () => {
  it('malvinas-07 (guerra): se informa el estado y la evidencia de control por separado, no se dibuja geometría y la leyenda lo explica', async () => {
    const user = userEvent.setup();
    await open('#h=malvinas-07');
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    expect(layer()).toBeNull();
    expect(screen.getByTestId('legend-estado').textContent).toMatch(/no distingue la administración efectiva|no se dibuja/);
    await user.click(screen.getByTestId('open-context'));
    await user.click(screen.getByRole('tab', { name: 'Mapa y límites' }));
    const p = await screen.findByTestId('estado-territorial');
    expect(within(p).getByTestId('estado-control').textContent).toMatch(/Argentina: administración de hecho/);
    expect(within(p).getByTestId('estado-control').textContent).not.toMatch(/Reino Unido/);
    expect(within(p).getByTestId('estado-nominal').textContent).toMatch(/no dice quién controlaba/);
  });
});

describe('seguridad y alcance', () => {
  it('la compilación pública no pide ni resuelve estados (el hook solo se habilita en la vista de revisión) y no se tocó el registro de aprobaciones', () => {
    const story = readFileSync(resolve(ROOT, 'src/story/Story.tsx'), 'utf8');
    // E7-P3: en revisión se leen los documentos de revisión; en público, SOLO la proyección que declara el manifiesto aprobado (nunca por defecto).
    expect(story).toMatch(/useEstadoAtlas\(\{[^}]*enabled: \(__BUILD_MODE__ !== 'public' && review\) \|\| !!publicEstados/);
    expect(story).toMatch(/const publicEstados = !review \? data\.manifest\.files\.estados \?\? null : null/);
    const led = JSON.parse(readFileSync(resolve(ROOT, 'content/aprobaciones.json'), 'utf8'));
    expect(led.aprobaciones).toEqual([]);
  });
  it('los archivos de datos de investigación no se piden desde el atlas', async () => {
    const net = controlledFetch();
    await open('#h=qc-antes-censo', net.fn);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(net.calls.some((c) => /research|anida|ipums/i.test(c))).toBe(false);
  });
});
