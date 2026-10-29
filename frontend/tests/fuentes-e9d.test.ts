import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildInventory, loadReview } from '../scripts/lib/publication.mjs';

const root = resolve(__dirname, '..');
const data = JSON.parse(readFileSync(resolve(root, 'public/data/narrative/eventos.json'), 'utf8'));

describe('E9-D · referencias corregidas sin acreditación histórica ni permisos inferidos', () => {
  it('identifica la obra realmente enlazada en S04 y conserva los conflictos de fechas', () => {
    const source = data.fuentes['6C:S04'];
    expect(source.title).toBe('Manual de Historia Argentina Colonial');
    expect(source.author).toMatch(/Ernesto J. A. Maeder/);
    expect(source.cautela).toMatch(/Santiago 1554/);
    expect(source.cautela).toMatch(/Salta 1580/);
    expect(source.cautela).toMatch(/requieren revisión humana/);
    expect(source.licencia).toMatch(/Reproducción reservada/);
    expect(data.events['6C:santiago-del-estero-1553'].date).toMatch(/1553/);
    expect(data.events['6C:salta-1582'].date).toMatch(/1582/);
  });

  it('identifica autoras y restricciones específicas de S06 y S10', () => {
    expect(data.fuentes['6C:S06'].author).toMatch(/Teresa Michieli/);
    expect(data.fuentes['6C:S06'].licencia).toMatch(/CC BY-NC-SA 4.0/);
    expect(data.fuentes['6C:S10'].author).toMatch(/Gabriela Paula Lupiañez/);
    expect(data.fuentes['6C:S10'].licencia).toMatch(/CC BY-NC-ND 4.0/);
    expect(data.fuentes['6C:S10'].cautela).toMatch(/no se traslada a una autorización/);
  });

  it('resuelve Morales con fuente institucional y separa texto de ilustración y video', () => {
    const source = data.fuentes['6D:morales-afro'];
    expect(source.missing).not.toBe(true);
    expect(source.url).toBe('https://incihusa.conicet.gov.ar/la-revolucion-de-los-esclavos-mendocinos/');
    expect(source.author).toMatch(/Gabriel Morales/);
    expect(source.date).toBe('2016-05-27');
    expect(source.licencia).toMatch(/No se incorpora la ilustración/);
    const inventory = buildInventory(loadReview(resolve(root, 'public/data')));
    for (const id of ['paragraph:ind-02:ind-02-2', 'paragraph:ind-09:ind-09-1', 'paragraph:ind-09:ind-09-2']) {
      expect(inventory.byId.get(id)!.problems).toEqual([]);
    }
  });

  it('no transforma informes internos ni S47 ausente en fuentes públicas completas', () => {
    expect(data.sourceCatalogsMalformed['6C'] ?? []).toEqual([]);
    // E15-I: ninguna unidad cita ya los informes internos 6C:S19–S22 ni la ficha ausente 6S:S47, de modo que el generador no los publica como fuentes;
    // sus unidades (virreinato-1776, h04-mayo y las cuatro de Buenos Aires 1852–1860) no tienen problemas de fuente.
    for (const id of ['6C:S19', '6C:S20', '6C:S21', '6C:S22', '6S:S47']) expect(data.fuentes[id]).toBeUndefined();
    const inventory = buildInventory(loadReview(resolve(root, 'public/data')));
    for (const id of ['event:6C:virreinato-1776', 'event:6D:h04-mayo', 'event:5D:pacto-flores-1859', 'event:6D:h28-dos-organizaciones', 'event:6S:T31', 'event:6S:T34']) expect(inventory.byId.get(id)!.problems).toEqual([]);
    expect(data.events['ret:ley-14037-1951'].retained).toBe(true);
    expect(data.events['ret:ley-23775-1990'].retained).toBe(true);
  });

  it('la base física cita al proveedor público, con idéntico estado de derechos en registro y salida', () => {
    const base = JSON.parse(readFileSync(resolve(root, 'public/data/geo/base/base-fisica-sudamerica.json'), 'utf8'));
    const registry = JSON.parse(readFileSync(resolve(root, 'content/base-geografica.fuentes.json'), 'utf8'));
    expect(base.licencia).toEqual(registry.licencia);
    expect(base.licencia.nota).not.toMatch(/research\//);
    expect(base.licencia.nota).toContain('https://www.naturalearthdata.com/about/terms-of-use/');
    expect(base.licencia.estado).toBe('verificada_en_la_fuente');
    expect(registry.estadoEditorial).toBe('en_revision_local');
  });
});
