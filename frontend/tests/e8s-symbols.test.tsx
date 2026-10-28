import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import { HistoricalSymbolCard } from '../src/symbols/HistoricalSymbolCard';
import { isRenderableAsset, symbolForContext as forContext, validateSymbolCatalog } from '../src/symbols/catalog';
import type { SymbolAsset, SymbolCatalog, SymbolContext } from '../src/symbols/model';
import { parseDate, unknownDate } from '../src/temporal/time';

const root = resolve(__dirname, '..');
const DATA = '/data/';
/** El catálogo ya no se importa en el código: se lee del paquete de datos, igual que lo carga la aplicación. */
const symbolCatalog = JSON.parse(readFileSync(resolve(root, 'public/data/simbolos/catalogo.json'), 'utf8')) as SymbolCatalog;
const symbolForContext = (id: string, ctx: SymbolContext) => forContext(id, ctx, symbolCatalog);
const Card = ({ id, ctx, catalog = symbolCatalog }: { id: string; ctx: SymbolContext; catalog?: SymbolCatalog }) => <HistoricalSymbolCard catalog={catalog} symbolId={id} context={ctx} dataBase={DATA} />;
const context = (targetId: string, date: string, kind: SymbolContext['kind'] = 'event'): SymbolContext => ({ kind, targetId, date: parseDate(date) });
const andes = context('6D:h19-andes', '1817-01-05');
afterEach(cleanup);

describe('curaduría y archivos de E8-S', () => {
  it('conserva expedientes completos, fuentes y una publicación sin aprobar', () => {
    expect(validateSymbolCatalog(symbolCatalog)).toEqual([]);
    expect(symbolCatalog.symbols.length).toBeGreaterThanOrEqual(6);
    expect(symbolCatalog.symbols.length).toBeLessThanOrEqual(10);
    expect(symbolCatalog.symbols.every(symbol => symbol.publication === 'not-approved' && !symbol.period.continuousUseAsserted)).toBe(true);
    expect(symbolCatalog.symbols.filter(symbol => !symbol.assetId).every(symbol => !!symbol.referenceOnlyReason)).toBe(true);
    expect(symbolCatalog.symbols.find(symbol => symbol.id === 'macha-sucre')!.period.documentedFrom).toBeNull();
  });
  it('los binarios corresponden a los hashes y al presupuesto de descarga, sin archivos huérfanos', () => {
    const files = readdirSync(resolve(root, 'public/data/simbolos/assets')).sort();
    expect(files).toEqual(symbolCatalog.assets.map(asset => asset.file).sort());
    expect(symbolCatalog.assets.reduce((sum, asset) => sum + asset.bytes, 0)).toBeLessThan(512 * 1024);
    for (const asset of symbolCatalog.assets) {
      const bytes = readFileSync(resolve(root, 'public/data/simbolos/assets', asset.file));
      expect(bytes.byteLength, asset.id).toBe(asset.bytes);
      expect(createHash('sha256').update(bytes).digest('hex'), asset.id).toBe(asset.sha256);
      if (asset.file.endsWith('.svg')) {
        expect(asset.sha256).toBe(asset.originalSha256);
        expect(bytes.toString()).not.toMatch(/<(?:script|foreignObject)\b|(?:href|src)\s*=\s*["']\s*(?:https?:|javascript:|data:)/i);
      }
    }
  });
  it('solo propone escenas existentes y acontecimientos con clave completa, sin inventar enlaces al relato', () => {
    const events = JSON.parse(readFileSync(resolve(root, 'public/data/narrative/eventos.json'), 'utf8'));
    const story = JSON.parse(readFileSync(resolve(root, 'public/data/narrative/story.json'), 'utf8'));
    const scenes = new Set(story.scenes.map((scene: { id: string }) => scene.id));
    for (const symbol of symbolCatalog.symbols) {
      for (const id of symbol.proposal?.sceneIds ?? []) expect(scenes.has(id), id).toBe(true);
      for (const binding of symbol.bindings) {
        if (binding.kind === 'event') expect(events.events[binding.targetId], binding.targetId).toBeDefined();
        else expect(binding.targetId).toBe(symbol.id);
      }
    }
  });
  it.each([
    ['rights', (asset: SymbolAsset) => { asset.rights.status = 'pending'; }],
    ['license', (asset: SymbolAsset) => { asset.licenseUrl = 'https://example.org/general-site-terms'; }],
    ['credit', (asset: SymbolAsset) => { asset.author = ''; }],
    ['source', (asset: SymbolAsset) => { asset.rights.evidenceUrl = ''; }],
    ['hash', (asset: SymbolAsset) => { asset.sha256 = 'unknown'; }],
    ['ai', (asset: SymbolAsset) => { (asset as unknown as { generation: string }).generation = 'ai-generated'; }],
  ])('impide incorporar una imagen si falta la comprobación de %s', (_name, mutate) => {
    const catalog = structuredClone(symbolCatalog);
    mutate(catalog.assets[0]!);
    expect(isRenderableAsset(catalog.assets[0])).toBe(false);
    expect(validateSymbolCatalog(catalog).length).toBeGreaterThan(0);
  });
  it('rechaza duplicados, fuentes ausentes y rangos invertidos', () => {
    const catalog = structuredClone(symbolCatalog);
    catalog.symbols[1]!.id = catalog.symbols[0]!.id;
    catalog.symbols[0]!.sourceIds = ['unverified'];
    catalog.symbols[0]!.bindings[0]!.to = '1810-01-01';
    expect(validateSymbolCatalog(catalog).length).toBeGreaterThanOrEqual(3);
  });
});

describe('asociaciones cronológicas y de entidad', () => {
  it('Rosario solo corresponde al acontecimiento y al día acreditados, nunca a todo Mayo o al año ambiguo', () => {
    expect(symbolForContext('rosario-1812', context('6F:bandera-belgrano-rosario-1812', '1812-02-27'))?.id).toBe('rosario-1812');
    for (const date of ['1810', '1812', '1812-02-26', '1816']) expect(symbolForContext('rosario-1812', context('6F:bandera-belgrano-rosario-1812', date))).toBeNull();
    expect(symbolForContext('rosario-1812', context('6F:sello-asamblea-1813', '1812-02-27'))).toBeNull();
  });
  it('la bandera bonaerense de 1997 no puede atribuirse al Estado de Buenos Aires de 1852', () => {
    expect(symbolForContext('buenos-aires-1997', context('buenos-aires-1997', '1852', 'document'))).toBeNull();
    expect(symbolForContext('buenos-aires-1997', context('buenos-aires-1997', '1997-01-01', 'document'))).toBeNull();
    expect(symbolForContext('buenos-aires-1997', context('buenos-aires-1997', '1997-09-26', 'document'))).not.toBeNull();
  });
  it('Andes requiere el episodio militar de 1817, sin propagarse a Cuyo ni a años vecinos', () => {
    expect(symbolForContext('andes-1817', andes)?.entity).toBe('Ejército de los Andes');
    expect(symbolForContext('andes-1817', context('cuyo', '1817-01-05'))).toBeNull();
    for (const year of ['1816', '1817', '1817-01-04', '1818', '1992']) expect(symbolForContext('andes-1817', context('6D:h19-andes', year))).toBeNull();
  });
  it('Macha requiere una comparación explícita y conserva su fecha desconocida', () => {
    const doc = context('macha-sucre', '1812-02-27', 'document');
    expect(symbolForContext('macha-sucre', doc)).toBeNull();
    expect(symbolForContext('macha-sucre', { ...doc, intent: 'documentary-comparison' })?.period.documentedFrom).toBeNull();
    expect(symbolForContext('macha-sucre', { ...doc, intent: 'documentary-comparison', date: parseDate('1810') })).toBeNull();
  });
  it('una fecha desconocida o un símbolo inexistente no se convierten en una asociación', () => {
    expect(symbolForContext('andes-1817', { ...andes, date: unknownDate('Sin fechar') })).toBeNull();
    expect(symbolForContext('not-found', andes)).toBeNull();
  });
});

describe('tarjeta independiente y accesible', () => {
  it('identifica persistentemente la réplica, el fotógrafo, la licencia y la fuente', async () => {
    render(<Card id="andes-1817" ctx={andes} />);
    const image = await screen.findByRole('img');
    expect(image.getAttribute('alt')).toMatch(/réplica.*Catedral/i);
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveAttribute('src', '/data/simbolos/assets/andes-replica.webp');
    expect(image).toHaveAttribute('width', '750');
    expect(screen.getByText('Fotografía de una réplica; no es la bandera original de 1817')).toBeVisible();
    expect(screen.getByRole('link', { name: 'CC-BY-2.5' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/2.5/');
    expect(screen.getByText(/ALE!, fotógrafo/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Fuente y ficha de la imagen' })).toHaveAttribute('href', expect.stringContaining('commons.wikimedia.org/wiki/File:'));
  });
  it('las fichas sin derechos gráficos no solicitan ni sustituyen imágenes', () => {
    render(<Card id="sello-1813" ctx={context('6F:sello-asamblea-1813', '1813-03-12')} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('Referencia documental, sin imagen incorporada')).toBeVisible();
    expect(screen.getByText(/No se sustituye por el escudo normalizado en 1944/)).toBeVisible();
  });
  it('una fecha ajena, o un catálogo sin esa ficha (edición pública sin aprobación), no muestran nada', () => {
    const { rerender, container } = render(<Card id="andes-1817" ctx={context('6D:h19-andes', '1816')} />);
    expect(container).toBeEmptyDOMElement();
    const withoutAndes: SymbolCatalog = { ...symbolCatalog, symbols: symbolCatalog.symbols.filter(symbol => symbol.id !== 'andes-1817') };
    rerender(<Card id="andes-1817" ctx={andes} catalog={withoutAndes} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('al cambiar de símbolo nunca muestra la imagen anterior bajo el nombre nuevo', async () => {
    const { rerender } = render(<Card id="andes-1817" ctx={andes} />);
    await screen.findByRole('img');
    rerender(<Card id="macha-sucre" ctx={{ ...context('macha-sucre', '1812-02-27', 'document'), intent: 'documentary-comparison' }} />);
    expect(screen.queryByAltText(/réplica enmarcada/)).toBeNull();
    expect(await screen.findByRole('img')).toHaveAttribute('alt', expect.stringMatching(/Macha|textil/i));
  });
  it('la imagen de Buenos Aires 1997 no se muestra: Commons la marca como sustituida y su ficha queda como referencia', () => {
    const asset = symbolCatalog.assets.find(candidate => candidate.id === 'buenos-aires-1997')!;
    expect(asset.restriction?.kind).toBe('superseded-on-commons');
    expect(isRenderableAsset(asset)).toBe(false);
    render(<Card id="buenos-aires-1997" ctx={context('buenos-aires-1997', '1997-09-26', 'document')} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('Referencia documental, sin imagen incorporada')).toBeVisible();
  });
  it('si falla la imagen conserva la referencia y el crédito', async () => {
    render(<Card id="andes-1817" ctx={andes} />);
    fireEvent.error(await screen.findByRole('img'));
    await waitFor(() => expect(screen.queryByRole('img')).toBeNull());
    expect(screen.getByRole('status')).toHaveTextContent('La imagen no está disponible');
    expect(screen.getByRole('link', { name: 'CC-BY-2.5' })).toBeVisible();
  });
  it('ofrece nombres accesibles y una estructura documental sin infracciones axe en jsdom', async () => {
    const { container } = render(<Card id="andes-1817" ctx={andes} />);
    await screen.findByRole('img');
    const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(result.violations.map(violation => violation.id)).toEqual([]);
  });
});
