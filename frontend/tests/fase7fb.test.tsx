import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { AtlasData } from '../src/domain/types';
import { BibliographyProvider, BibliographyAccess, Citation } from '../src/bibliography/Bibliography';
import { buildBibliography, identityRegistry, validateIdentities, validateBibliography, externalURL, publicAssetPath } from '../src/bibliography/catalog.mjs';
import { buildInventory, loadReview, defaultPaths, evaluate, compose, scanLeaks } from '../scripts/lib/publication.mjs';
import { syntheticReview } from '../scripts/testing/publication-fixture.mjs';

const ROOT = resolve(__dirname, '..');
const real = () => loadReview(defaultPaths(ROOT).data);
const input = (r = real()) => ({ sources: r.json('sources.json'), editorial: r.ed, narrativeEvents: r.events, narrativeGeo: r.camera, places: r.places, resources: r.resources, geoBase: r.json('geo/base/base-fisica-sudamerica.json') });
const ledgerBefore = readFileSync(defaultPaths(ROOT).ledger);
afterEach(() => { expect(readFileSync(defaultPaths(ROOT).ledger)).toEqual(ledgerBefore); });

describe('7F-B · identidad y procedencia sin una segunda copia editable de metadatos', () => {
  it('conserva 185 códigos y 71 identidades pendientes sobre 315 aliases, sin colisiones', () => {
    // E7-P2B sustituyó dos informes por cuatro referencias públicas; E9-D no inventa códigos para ellas.
    // E15-I retiró ocho informes internos con código (INT-005…INT-010 y sus pares: ya no se citan) y añadió 37 obras o normas sin código de obra (no se inventan).
    // E18-H (E16-D1/D2/D3/D4): +25 fuentes verificadas por los informes (fichas de lugares, 6C/6R/6S/6E y el Decreto-ley 2.191/1957), sin código de obra;
    // se unifican Moreno 2017 (6S:S66 + editorial:moreno-2017) y Navarro Floria 2002; las dos nuevas manifestaciones de la Res. 3160 conservan LEG-021.
    const m = buildBibliography(input());
    expect(validateIdentities()).toEqual([]); expect(m.entries).toHaveLength(256);
    expect(m.entries.filter(e => e.code)).toHaveLength(185); expect(m.byAlias.size).toBe(315);
    expect(m.entries.filter(e => !e.code)).toHaveLength(71); expect(validateBibliography(m)).toEqual([]);
  });
  it('reordenar entradas y catálogos no renumera códigos ni mezcla namespaces', () => {
    const d = input(), a = buildBibliography(d), b = buildBibliography({ ...d, sources: [...d.sources].reverse() }, [...identityRegistry].reverse());
    for (const [alias,e] of a.byAlias) expect(b.byAlias.get(alias)?.code).toBe(e.code);
    expect(a.byAlias.get('6E:S01')?.id).not.toBe(a.byAlias.get('6F:S01')?.id);
  });
  it('rechaza tanto códigos como aliases e identidades duplicados', () => {
    const first = identityRegistry[0]!;
    expect(validateIdentities([first, first]).join(' ')).toMatch(/Identidad repetida|Alias repetido|Código inválido/);
    expect(() => buildBibliography(input(), [first, first])).toThrow(/repetid/);
  });
  it('consolida Ley 1532 y conserva cada recurso y el localizador por afirmación', () => {
    const m = buildBibliography(input());
    expect(m.byAlias.get('editorial:ley-1532-1884')?.code).toBe('LEG-002');
    expect(identityRegistry.find(e => e.aliases.includes('5D:ley-1532-1884'))?.id).toBe(m.byAlias.get('editorial:ley-1532-1884')?.id);
    const pilar = m.entries.find(e => e.uses.some(u => u.locators.some(l => l.includes('art. 6, p. 3'))));
    expect(pilar).toBeDefined(); expect(pilar!.variants.length).toBeGreaterThan(0);
  });
  it('mantiene las manifestaciones UNESCO separadas, sin heredar licencia de ficha a tabla', () => {
    const e = buildBibliography(input()).byAlias.get('lugares:unesco-1459-ficha')!;
    expect(e.variants.some(v => v.alias === 'lugares:unesco-1459-tabla')).toBe(true);
    expect(e.variants.find(v => v.alias === 'lugares:unesco-1459-tabla')!.license).not.toEqual(e.variants.find(v => v.alias === 'lugares:unesco-1459-ficha')!.license);
  });
  it('conserva las identidades nominales sin inventar obras, con la ficha de Morales recuperada', () => {
    const m = buildBibliography(input());
    // E15-I sustituyó las fichas incompletas del Barco por obras con autor, año y título; siguen sin código de obra (no se inventan).
    for (const alias of ['lugares:igareta', 'lugares:doucet', 'lugares:castiglione', 'lugares:levillier-fortuny', 'lugares:autores-margen-dulce']) expect(m.byAlias.get(alias)).toBeUndefined();
    for (const alias of ['6D:morales-afro', 'lugares:igareta-2012', 'lugares:doucet-1984', 'lugares:castiglione-2012', 'lugares:levillier-1926', 'lugares:gargaro-1950']) {
      expect(m.byAlias.get(alias)?.code).toBeNull(); expect(m.byAlias.get(alias)?.issues.length).toBeGreaterThan(0);
    }
  });
  it('restaura I02/I03 sin cambiar ids técnicos, inventar autoría ni aprobar derechos', () => {
    const m=buildBibliography(input());
    const mujeres=m.byAlias.get('6D:mujeres-independencia')!, ternavasio=m.byAlias.get('6D:ternavasio-mujeres')!;
    expect(mujeres).toMatchObject({id:'unresolved:6D:mujeres-independencia',code:'HIS-118'});
    expect(mujeres.variants[0]).toMatchObject({title:'Las mujeres en la Independencia',author:null,date:'2021-07-09',incomplete:false});
    expect(ternavasio).toMatchObject({id:'unresolved:6D:ternavasio-mujeres',code:'HIS-119'});
    expect(ternavasio.variants[0]).toMatchObject({title:'Las princesas de la Independencia',author:'Marcela Ternavasio',date:'2019-07-09',incomplete:false});
    for (const entry of [mujeres,ternavasio]) expect(entry.variants[0]!.license).toMatch(/pendiente|pending/);
  });
  it('recupera la ficha de M02 e identifica M04/M06 distinguiendo obra de edición digital', () => {
    const m=buildBibliography(input());
    expect(m.byAlias.get('6C:S06')).toMatchObject({id:'bib:HIS-116',code:'HIS-116'});
    const michieli=m.byAlias.get('6C:S06')!.variants.find(v=>v.alias==='6C:S06')!;
    expect(michieli).toMatchObject({author:'Teresa Michieli; Revista TEFROS, 12(2), 25–46',incomplete:false});
    expect(real().events.fuentes['6C:S06'].lectura).toMatch(/no lectura integral/);
    expect(michieli.license).toMatch(/CC BY-NC-SA 4.0/);
    const agn=m.byAlias.get('6C:S11')!;
    expect(agn.id).toBe('bib:HIS-083'); expect(agn.id).toBe(m.byAlias.get('6D:agn-colonia')!.id);
    expect(agn.variants.find(v=>v.alias==='6C:S11')).toMatchObject({title:'Fondos Documentales del Departamento Documentos Escritos. Período Colonial',author:'Archivo General de la Nación',date:'2011',edition:'1a edición; volumen 1',incomplete:false});
    const carrizo=m.byAlias.get('6C:S17')!.variants.find(v=>v.alias==='6C:S17')!;
    expect(carrizo).toMatchObject({title:'Cancionero Popular de Jujuy',author:'Juan Alfonso Carrizo',date:'1934',incomplete:false});
    expect(carrizo.edition).toContain('2003'); expect(carrizo.urls).toHaveLength(2);
    expect(carrizo.license).toMatch(/pending/);
  });
  it('resuelve las fichas E9-D y sigue bloqueando fuentes ausentes o desalineadas, sin aprobar unidades', () => {
    const r=real(), i=buildInventory(r), m=buildBibliography(input(r));
    expect(r.events.fuentes['6D:morales-afro']).toMatchObject({author:'Gabriel Morales; INCIHUSA-CONICET',date:'2016-05-27'});
    expect(i.byId.get('paragraph:ind-09:ind-09-2')!.problems).toEqual([]);
    for(const alias of ['6C:S04','6C:S10','6C:S14']) expect(m.byAlias.get(alias)!.variants.some(v=>v.incomplete)).toBe(false);
    // E15-I: 6S:S47 y los informes internos 6C:S19–S22 ya no se citan en ninguna unidad, así que no figuran en la bibliografía.
    for(const alias of ['6S:S47','6C:S19','6C:S20','6C:S21','6C:S22']) expect(m.byAlias.get(alias)).toBeUndefined();
    expect(evaluate(i,JSON.parse(ledgerBefore.toString())).ok).toBe(false);
    // Negativos en memoria: recuperar la ficha no relaja la compuerta ante un defecto futuro.
    r.events.fuentes['6D:morales-afro']={title:null,missing:true};
    r.events.fuentes['6C:S04']={title:null,malformed:true};
    const bad=buildInventory(r);
    expect(bad.byId.get('paragraph:ind-09:ind-09-2')!.problems.join(' ')).toMatch(/morales-afro/);
    expect(bad.byId.get('event:6C:mendoza-1561')!.problems.join(' ')).toMatch(/6C:S04/);
  });
  it('no deduce fecha o autor de años y apellidos presentes en el título', () => {
    const m = buildBibliography({ sources: [{ id:'sin-identidad',title:'Apellido, Ley 1532 (1884)', license:{name:'Sin cotejar'} }] });
    expect(m.entries[0]?.date).toBeNull(); expect(m.entries[0]?.author).toBeNull(); expect(m.entries[0]?.code).toBeNull();
  });
  it('transcribe autores y fecha de citas bibliográficas explícitas, sin confundir fecha de consulta', () => {
    const m=buildBibliography(input());
    expect(m.byAlias.get('lugares:politis-2016')!.variants[0]!.author).toMatch(/Politis.*Gutiérrez/);
    expect(m.byAlias.get('lugares:politis-2016')!.variants[0]!.date).toBe('2016');
    expect(m.byAlias.get('lugares:georef-localidades')!.variants.find(v=>v.alias==='lugares:georef-localidades')!.date).toBeNull();
  });
  it('conserva las fichas históricas anidadas únicamente si el acontecimiento fue aprobado', () => {
    const r=syntheticReview(defaultPaths(ROOT).data),i=buildInventory(r),ids=['component:censos','scene:s11','event:5D:constitucion-1853'];
    const ledger={declaracionPublica:'Fixture aislado',aprobaciones:ids.map(id=>{const u=i.byId.get(id)!;return {unidad:id,sha256:u.sha256,alcance:{editorial:true,historico:true,geografico:true,derechos:true,publicacion:true},aprobadoPor:'Fixture',fecha:'2026-10-20',reconoce:u.acks};})};
    const ev=evaluate(i,ledger);expect(ev.ok).toBe(true);const out=compose(r,i,ev,ledger);expect(scanLeaks(out.files,i,ev,r)).toEqual([]);
    const published=JSON.parse(out.files.get('narrative/eventos.json')!.toString());expect(published.fuentes['6S:S56']).toBeDefined();expect(published.fuentes['6S:S55']).toBeDefined();expect(published.fuentes['6S:S58']).toBeDefined();expect(published.fuentes['6S:S20']).toBeUndefined();
    const old=i.byId.get('event:5D:constitucion-1853')!.sha256;r.events.fuentes['6S:S56']={...r.events.fuentes['6S:S56'],licencia:'Reserva sintética adicional'};
    expect(buildInventory(r).byId.get('event:5D:constitucion-1853')!.sha256).not.toBe(old);
  });
  it('detecta fichas anidadas incompletas sin bloquear otra manifestación válida de la obra', () => {
    const r=syntheticReview(defaultPaths(ROOT).data);const first=buildInventory(r);
    const event=r.events.events['5D:constitucion-1853'];expect(JSON.stringify(event.history)).toContain('6S:S56');
    r.events.fuentes['6S:S56'].missing=true;
    const i=buildInventory(r);expect(i.byId.get('event:5D:constitucion-1853')!.problems.join(' ')).toContain('6S:S56');
    expect(i.byId.get('event:5D:constitucion-1853')!.sha256).not.toBe(first.byId.get('event:5D:constitucion-1853')!.sha256);
    expect(i.byId.get('component:censos')!.problems).toEqual([]);
    expect(validateBibliography(buildBibliography(input(r)), 'public').some(e=>e.alias==='6S:S56')).toBe(true);
  });
  it('detecta una referencia inexistente sin borrarla del catálogo', () => {
    const d = input(); d.narrativeEvents = structuredClone(d.narrativeEvents);
    (Object.values(d.narrativeEvents.events)[0] as any).sources = [{ref:'6D:inexistente',locators:['art. 2'],lectura:null}];
    expect(validateBibliography(buildBibliography(d)).some(e => e.message.includes('6D:inexistente'))).toBe(true);
  });
  it('no ejecuta enlaces de scripts, rutas de archivos ni URLs con credenciales', () => {
    for (const u of ['javascript:alert(1)','file:///tmp/fuente','http://127.0.0.1/privado','http://localhost/fuente','http://prueba.localhost/fuente','http://169.254.169.254/','http://[fd00::1]/','http://[fe80::1]/','research/a.md','https://usuario:clave@example.org/']) expect(externalURL(u)).toBeNull();
    expect(externalURL('https://example.org/documento.pdf?version=2')).toBe('https://example.org/documento.pdf?version=2');
  });
  it('distingue archivos del paquete público de rutas internas sin eludir su propietario editorial', () => {
    expect(publicAssetPath('census/viewer-metadata.json')).toBe('census/viewer-metadata.json');
    for(const path of ['research/interno.md','/home/autor/a.pdf','../a.json','%2e%2e/a.json','.env','content/a.json','a//b.json','a/./b.pdf','https://example.org/a.pdf']) expect(publicAssetPath(path)).toBeNull();
    const model=buildBibliography({manifest:{build:'public'},sources:[{id:'sintetica',title:'Recurso incluido',url:'census/viewer-metadata.json'}]});
    expect(model.entries[0]!.variants[0]!.localAsset).toBe('census/viewer-metadata.json');
    expect(model.entries[0]!.internal).toBe(false);
    expect(()=>buildBibliography({manifest:{build:'public'},sources:[{id:'sintetica',title:'Interna',url:'research/interno.md'}]})).toThrow(/Fuente interna/);
  });
  it('los informes internos nunca se presentan como fuentes públicas', () => {
    // E15-I: el catálogo real ya no cita informes internos; se inserta uno sintético para comprobar que sigue rechazándose.
    const d = input(); d.places = structuredClone(d.places); d.places.sources['auditoria-sintetica'] = { cita: 'Informe sintético', licencia: 'trabajo interno del proyecto; no es una fuente publicable' };
    expect(buildBibliography(d).entries.some(e => e.internal)).toBe(true);
    expect(() => buildBibliography({ ...d, manifest:{build:'public'} })).toThrow(/Fuente interna/);
    for(const nested of [{fuente:{url:'file:///home/autor/privado.pdf'}},{license:{url:'http://[fd00::1]/privado'}}]) expect(()=>buildBibliography({manifest:{build:'public'},sources:[{id:'fixture',title:'Documento de prueba',...nested}]})).toThrow(/Fuente interna/);
  });
});

describe('7F-B · dependencias 6P y compilación pública aislada', () => {
  it('conserva las 298 unidades anteriores a E8-I, los seis reconocimientos globales y el bloqueo real', () => {
    const i = buildInventory(real()); expect(i.units.filter(u=>u.kind!=='epilogue' && u.kind!=='symbolcard' && u.id!=='component:territorios-historicos' /* E19: unidad nueva enumerada aparte */)).toHaveLength(298);
    for (const u of i.units.filter(u => u.kind === 'scene')) expect(u.acks.filter(a => a.startsWith('6I:REV-')).length).toBeGreaterThanOrEqual(6);
    const ledger = JSON.parse(ledgerBefore.toString()); expect(ledger.aprobaciones).toEqual([]); expect(evaluate(i,ledger).ok).toBe(false);
  });
  it('las citas de acontecimientos excluidos no se convierten en aprobaciones implícitas de su escena', () => {
    const r=syntheticReview(defaultPaths(ROOT).data);
    r.events.fuentes['6C:S04']={title:null,malformed:true};
    const i=buildInventory(r);
    expect(i.byId.get('scene:s02')!.problems).toEqual([]);
    expect(i.byId.get('scene:s02')!.bibliography).toEqual([]);
    expect(i.byId.get('event:6C:sancti-spiritu-1527')!.problems.join(' ')).toContain('6C:S04');
    expect(buildBibliography(input(r)).entries.some(e=>e.uses.some(u=>u.unit==='scene:s02'&&u.relation==='context'))).toBe(true);
  });
  it('cambiar solo un código invalida hashes de sus unidades, sin tocar el ledger', () => {
    const r = real(), before = buildInventory(r), identity = identityRegistry.find(x => x.aliases.includes('general:conicet-deptos-censales'))!;
    const code = identity.code;
    try { identity.code='CEN-999'; const after=buildInventory(r); expect(after.byId.get('component:censos')!.sha256).not.toBe(before.byId.get('component:censos')!.sha256); }
    finally { identity.code=code; }
  });
  it('un cambio de licencia altera los hashes de los usos, manteniendo los localizadores', () => {
    const r = real(), before = buildInventory(r); const ref='6D:pacto-pilar-1820';
    r.events.fuentes[ref] = {...r.events.fuentes[ref],licencia:'Reserva adicional sintética'};
    const after=buildInventory(r), ids=before.units.filter(u => u.bibliography.some((e:any) => e.variants.some((v:any) => v.alias===ref))).map(u=>u.id);
    expect(ids.length).toBeGreaterThan(0); for(const id of ids) expect(after.byId.get(id)!.sha256).not.toBe(before.byId.get(id)!.sha256);
  });
  it('una cita narrativa de archivo local necesita su propietario aprobado y no admite archivos huérfanos', () => {
    const r=syntheticReview(defaultPaths(ROOT).data);r.events.fuentes['6S:S56'].url='recursos/colton-1855.jpg';
    const i=buildInventory(r),u=i.byId.get('event:5D:constitucion-1853')!;expect(u.deps).toContain('resource:colton-1855');
    const ids=['component:censos','scene:s11','event:5D:constitucion-1853'];
    const ledger={declaracionPublica:'Fixture',aprobaciones:ids.map(id=>{const unit=i.byId.get(id)!;return {unidad:id,sha256:unit.sha256,alcance:{editorial:true,historico:true,geografico:true,derechos:true,publicacion:true},aprobadoPor:'Fixture',fecha:'2026-10-20',reconoce:unit.acks};})};
    expect(evaluate(i,ledger).dropped.some(row=>row.id===u.id)).toBe(true);
    r.events.fuentes['6S:S56'].url='recursos/archivo-ausente.pdf';expect(buildInventory(r).byId.get(u.id)!.problems.join(' ')).toMatch(/Archivo bibliográfico ausente o sin unidad editorial/);
  });
  it('solo deriva bibliografía de unidades aprobadas en el positivo sintético; no copia otras fichas', () => {
    const r=syntheticReview(defaultPaths(ROOT).data), i=buildInventory(r), ids=['component:censos','scene:s02'];
    const ledger={declaracionPublica:'Fixture aislado',aprobaciones:ids.map(id=>{const u=i.byId.get(id)!;return {unidad:id,sha256:u.sha256,alcance:{editorial:true,historico:true,geografico:true,derechos:true,publicacion:true},aprobadoPor:'Fixture',fecha:'2026-10-20',reconoce:u.acks};})};
    const evaluation=evaluate(i,ledger); expect(evaluation.ok).toBe(true);
    const out=compose(r,i,evaluation,ledger); expect(scanLeaks(out.files,i,evaluation,r)).toEqual([]);
    const j=(p:string)=>out.files.has(p)?JSON.parse(out.files.get(p)!.toString()):undefined;
    const model=buildBibliography({manifest:j('manifest.json'),sources:j('sources.json'),editorial:{sources:j('editorial/sources.json')},narrativeEvents:j('narrative/eventos.json')});
    expect(model.byAlias.has('lugares:politis-2016')).toBe(false); expect(model.byAlias.has('6D:ley-1532-1884')).toBe(false);
    expect(model.entries.some(e=>e.variants.some(v=>v.internal))).toBe(false);
    expect(JSON.stringify(model.entries)).not.toMatch(/research\//);
  });
});

function tinyData(): AtlasData {
  return {manifest:{build:'review'},sources:[],narrativeEvents:{fuentes:{
    'editorial:ley-1532-1884':{title:'Ley Nacional 1532',author:'Congreso Nacional',url:'https://example.org/ley',licencia:'Condiciones de transcripción pendientes'},
    'lugares:unused':{title:'Referencia auxiliar',author:'Institución de prueba'}
  },events:{},sceneEvents:{},lecturas:[],simbolos:[],cultural:{eventos:[]}},places:{sources:{'politis-2016':{cita:'Artículo de arqueología',author:'Instituto de prueba',url:'https://example.org/articulo',licencia:'CC BY 4.0'}},places:[]}} as unknown as AtlasData;
}
function setupUI() { return render(<BibliographyProvider data={tinyData()} geoBase={null}><main className="sx"><BibliographyAccess/><Citation alias="editorial:ley-1532-1884" locators={['artículo 1.º']} /></main></BibliographyProvider>); }
beforeEach(()=>window.history.replaceState(null,'','/#h=s14'));
const code = () => document.querySelector<HTMLButtonElement>('[data-citation="editorial:ley-1532-1884"]')!;

describe('7F-B · escritorio, teclado y navegación bibliográfica', () => {
  it('hover y foco muestran solo texto y localizador, sin URL ni otro botón', async()=>{
    setupUI(); const user=userEvent.setup(); await user.hover(code());
    const tip=await screen.findByRole('tooltip');expect(tip).toHaveTextContent('LEG-002');expect(tip).toHaveTextContent('artículo 1.º');expect(tip.closest('aside')).toHaveAccessibleName('Vista previa bibliográfica');
    expect(tip.textContent).not.toMatch(/https?:\/\//);expect(tip.querySelector('button,a')).toBeNull();
    await user.unhover(code());expect(screen.queryByRole('tooltip')).toBeNull();
    code().focus();expect(await screen.findByRole('tooltip')).toBeInTheDocument();
  });
  it('clic abre exactamente la entrada, la resalta y conserva escena, hash y foco al regresar', async()=>{
    setupUI();const user=userEvent.setup();const button=code();await user.click(button);
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('Fuentes y metodología');
    const entry=document.getElementById('fuente-LEG-002')!;expect(entry).toHaveAttribute('data-highlighted','true');expect(entry).toHaveFocus();
    expect(location.hash).toBe('#h=s14&fuente=LEG-002');
    await user.click(screen.getByRole('button',{name:'Volver al mapa'}));await waitFor(()=>expect(button).toHaveFocus());expect(location.hash).toBe('#h=s14');
  });
  it('Enter abre la biblioteca y Escape retorna, sin navegar la escena con flechas del diálogo', async()=>{
    setupUI();const user=userEvent.setup();code().focus();await user.keyboard('{Enter}');expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');expect(location.hash).toBe('#h=s14&fuente=LEG-002');await user.keyboard('{Escape}');expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('Tab permite recorrer los desplegables nativos y solo se confina en los extremos del diálogo', async()=>{
    setupUI();await userEvent.setup().click(code());const entry=document.getElementById('fuente-LEG-002')!;
    const summary=entry.querySelector('summary')!;summary.focus();expect(summary).toHaveFocus();
    const nativeTab=new KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true});
    expect(summary.dispatchEvent(nativeTab)).toBe(true);expect(nativeTab.defaultPrevented).toBe(false);
    const first=screen.getByRole('button',{name:'Volver al mapa'});first.focus();
    const previous=new KeyboardEvent('keydown',{key:'Tab',shiftKey:true,bubbles:true,cancelable:true});
    first.dispatchEvent(previous);expect(previous.defaultPrevented).toBe(true);expect(document.activeElement?.closest('.bib-library')).not.toBeNull();expect(first).not.toHaveFocus();
  });
  it('busca por autor/código/título y filtra tipos; un enlace directo restablece los filtros', async()=>{
    setupUI();const user=userEvent.setup();await user.click(screen.getByTestId('bibliography-access'));
    const search=screen.getByRole('searchbox');await user.type(search,'congreso');expect(document.querySelectorAll('.bib-entry')).toHaveLength(1);
    await user.clear(search);await user.type(search,'LEG-002');expect(document.querySelectorAll('.bib-entry')).toHaveLength(1);
    await user.clear(search);await user.selectOptions(screen.getByRole('combobox'),'ARQ');expect(document.querySelector('#fuente-LEG-002')).toBeNull();
    await user.click(screen.getByRole('button',{name:'Volver al mapa'}));await user.click(code());
    expect(document.querySelector('#fuente-LEG-002')).toHaveAttribute('data-highlighted','true');expect(screen.getByRole('combobox')).toHaveValue('');expect(screen.getByRole('searchbox')).toHaveValue('');
  });
  it('enlaces externos aparecen únicamente en la ficha y llevan protección de pestaña', async()=>{
    setupUI();expect(document.querySelector('a[href^="https"]')).toBeNull();await userEvent.setup().click(code());
    const links=within(document.getElementById('fuente-LEG-002')!).getAllByRole('link');expect(links[0]).toHaveAttribute('href','https://example.org/ley');expect(links[0]).toHaveAttribute('rel','noreferrer noopener');
    expect(screen.getAllByText(/catalogar la fuente no autoriza/).length).toBeGreaterThan(0);
  });
  it('Atrás cierra la biblioteca sin reemplazar la ruta y restaura el foco de la cita', async()=>{
    setupUI();const button=code();await userEvent.setup().click(button);await screen.findByRole('dialog');
    window.history.replaceState(null,'','/#h=s14');fireEvent.popState(window);
    expect(screen.queryByRole('dialog')).toBeNull();await waitFor(()=>expect(button).toHaveFocus());expect(location.hash).toBe('#h=s14');
  });
  it('el retorno notifica la URL restaurada a la escena sin añadir historial', async()=>{
    setupUI();const user=userEvent.setup();await user.click(code());
    window.history.replaceState(null,'','/#h=s16&fuente=unresolved%3Alugares%3Aunused');
    fireEvent(window,new HashChangeEvent('hashchange'));
    const events: HashChangeEvent[]=[];
    const onHash=(event: HashChangeEvent)=>events.push(event);
    window.addEventListener('hashchange',onHash);
    const oldURL=location.href, length=history.length;
    try {
      await user.click(screen.getByRole('button',{name:'Volver al mapa'}));
      expect(location.hash).toBe('#h=s14');expect(history.length).toBe(length);
      expect(events).toHaveLength(1);
      expect(events[0]!.oldURL).toBe(oldURL);expect(events[0]!.newURL).toBe(location.href);
      expect(screen.queryByRole('dialog')).toBeNull();
      await waitFor(()=>expect(code()).toHaveFocus());
    } finally { window.removeEventListener('hashchange',onHash); }
  });
  it.each(['hashchange','popstate'])('no arrastra el localizador de otra obra al navegar con %s', async(event) => {
    setupUI();const user=userEvent.setup();await user.click(code());
    expect(document.querySelector('.bib-selected-use')).toHaveTextContent('artículo 1.º');
    window.history.replaceState(null,'','/#h=s14&fuente=unresolved%3Alugares%3Aunused');
    fireEvent(window,new Event(event));
    const selected=document.querySelector('.bib-entry[data-highlighted="true"]')!;
    expect(selected).toHaveTextContent('Referencia auxiliar');expect(selected).toHaveFocus();
    expect(document.querySelector('.bib-selected-use')).toBeNull();
    expect(selected).not.toHaveTextContent('artículo 1.º');
    await user.click(screen.getByRole('button',{name:'Volver al mapa'}));
    await waitFor(()=>expect(code()).toHaveFocus());expect(location.hash).toBe('#h=s14');
  });
  it('un ancla estable abre la ficha correcta después de recargar', async()=>{
    window.history.replaceState(null,'','/#h=s14&fuente=LEG-002');setupUI();expect(await screen.findByRole('dialog')).toBeInTheDocument();expect(document.getElementById('fuente-LEG-002')).toHaveAttribute('data-highlighted','true');
  });
  it('recargar la biblioteca general no muestra una referencia inexistente y regresa al acceso principal', async()=>{
    window.history.replaceState(null,'','/#h=s14&fuente=biblioteca');setupUI();await screen.findByRole('dialog');expect(screen.queryByRole('alert')).toBeNull();
    await userEvent.setup().click(screen.getByRole('button',{name:'Volver al mapa'}));await waitFor(()=>expect(screen.getByTestId('bibliography-access')).toHaveFocus());expect(location.hash).toBe('#h=s14');
  });
  it('un enlace a una fuente excluida no recupera datos ajenos al paquete', async()=>{
    window.history.replaceState(null,'','/#h=s14&fuente=HIS-999');setupUI();expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos esa fuente en esta edición del atlas'); // E17: mensaje comprensible para el público
  });
  it('el cierre exterior cancela el gesto que podría reenviarse al mapa y conserva el foco', async()=>{
    setupUI(); const button=code();
    // jsdom no define PointerEvent: fijar el tipo de entrada explícitamente.
    const touch=new Event('pointerdown',{bubbles:true});Object.defineProperty(touch,'pointerType',{value:'touch'});fireEvent(button,touch);
    fireEvent.click(button,{detail:1});await screen.findByRole('dialog');
    const outside=new Event('pointerdown',{bubbles:true,cancelable:true});
    fireEvent(document.querySelector('.bib-overlay--preview')!,outside);
    expect(outside.defaultPrevented).toBe(true);await waitFor(()=>expect(button).toHaveFocus());
    await userEvent.setup().click(button);await screen.findByRole('dialog');
    const libraryOutside=new Event('pointerdown',{bubbles:true,cancelable:true});
    fireEvent(screen.getByTestId('bibliography-overlay'),libraryOutside);
    expect(libraryOutside.defaultPrevented).toBe(true);await waitFor(()=>expect(button).toHaveFocus());
  });
  it('la vista previa táctil ofrece el segundo paso y puede cerrarse fuera o con Escape', async()=>{
    setupUI(); const button=code(); const event=new Event('pointerdown',{bubbles:true});Object.defineProperty(event,'pointerType',{value:'touch'});fireEvent(button,event);fireEvent.click(button,{detail:1});
    const dialog=await screen.findByRole('dialog');expect(dialog).toHaveAccessibleName(/LEG-002/);expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.keyDown(document,{key:'Escape'});expect(screen.queryByRole('dialog')).toBeNull();await waitFor(()=>expect(button).toHaveFocus());
    fireEvent(button,event);fireEvent.click(button,{detail:1});await screen.findByRole('dialog');
    fireEvent.pointerDown(document.querySelector('.bib-overlay--preview')!);expect(screen.queryByRole('dialog')).toBeNull();await waitFor(()=>expect(button).toHaveFocus());
    fireEvent(button,event);fireEvent.click(button,{detail:1});await userEvent.setup().click(screen.getByRole('button',{name:'Ver fuente completa'}));
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('Fuentes y metodología');expect(document.getElementById('fuente-LEG-002')).toHaveAttribute('data-highlighted','true');
  });
});
