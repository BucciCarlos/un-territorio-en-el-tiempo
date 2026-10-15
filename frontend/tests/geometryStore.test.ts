import { describe, expect, it } from 'vitest';
import { GeometryStore } from '../src/data/geometryStore';
import type { HistoricalLayer } from '../src/domain/types';
import { controlledFetch, loadRealData } from './helpers';

const data = loadRealData();
const layer = (y: number) => data.layers.find((l) => l.id === `division-censal-${y}`)! as HistoricalLayer;
const BASE = 'http://t/data/';
const tick = () => new Promise((r) => setTimeout(r, 30));
const rel = (y: number) => `geo/censos/${y}.geojson`;

const mk = (maxReady = 2) => {
  const net = controlledFetch();
  const store = new GeometryStore({ dataBase: BASE, data: { regions: data.regions, census: data.census }, fetchImpl: net.fn, maxReady });
  return { net, store };
};

describe('GeometryStore: carga diferida, carreras, caché y errores', () => {
  it('solo pide los cortes que se están mostrando', async () => {
    const { net, store } = mk();
    store.want([layer(1869)]);
    await tick();
    expect(net.calls).toEqual([rel(1869)]);
    expect(store.getSnapshot()['division-censal-1869']?.status).toBe('ready');
  });

  it('una respuesta tardía de un corte que ya no se quiere se descarta y no lo reemplaza', async () => {
    const { net, store } = mk();
    net.hold(rel(1895));
    store.want([layer(1895)]); // el usuario pide 1895 (la red tarda)…
    store.want([layer(1914)]); // …y enseguida 1914
    await tick();
    expect(store.getSnapshot()['division-censal-1914']?.status).toBe('ready');
    expect(store.getSnapshot()['division-censal-1895']).toBeUndefined(); // la petición pendiente se abortó y se olvidó
    net.release(rel(1895)); // llega tarde (o ya abortada)
    await tick();
    expect(store.getSnapshot()['division-censal-1895']).toBeUndefined();
    expect(store.getSnapshot()['division-censal-1914']?.status).toBe('ready');
  });

  it('cambios rápidos 1869 → 1895 → 1914 → 1869: queda lo último y no se repiten cargas listas', async () => {
    const { net, store } = mk(5);
    for (const y of [1869, 1895, 1914, 1869]) {
      store.want([layer(y)]);
      await tick();
    }
    expect(net.calls.filter((c) => c === rel(1869))).toHaveLength(1); // 1869 se reutilizó de la caché
    expect(store.getSnapshot()['division-censal-1869']?.status).toBe('ready');
  });

  it('la caché es limitada: tras visitar los diez cortes quedan como máximo maxReady + el visible', async () => {
    const { store } = mk(2);
    for (const y of [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010]) {
      store.want([layer(y)]);
      await tick();
      expect(store.readyCount).toBeLessThanOrEqual(3);
    }
    const ready = Object.entries(store.getSnapshot()).filter(([, s]) => s.status === 'ready').map(([id]) => id);
    expect(ready).toContain('division-censal-2010');
    expect(ready).not.toContain('division-censal-1869'); // el más antiguo se evictó
  });

  it('un error no se cachea: se puede reintentar y al volver a pedir el corte se vuelve a intentar', async () => {
    const { net, store } = mk();
    net.fail(rel(1895));
    store.want([layer(1895)]);
    await tick();
    expect(store.getSnapshot()['division-censal-1895']).toMatchObject({ status: 'error' });
    net.unfail(rel(1895));
    store.retry('division-censal-1895');
    await tick();
    expect(store.getSnapshot()['division-censal-1895']?.status).toBe('ready');

    net.fail(rel(1914));
    store.want([layer(1914)]);
    await tick();
    expect(store.getSnapshot()['division-censal-1914']?.status).toBe('error');
    store.want([layer(1869)]); // se va…
    net.unfail(rel(1914));
    store.want([layer(1914)]); // …y vuelve: reintenta solo
    await tick();
    expect(store.getSnapshot()['division-censal-1914']?.status).toBe('ready');
  });

  it('rechaza un archivo cuyo conteo no coincide con los metadatos', async () => {
    const real = controlledFetch();
    const truncated = async (url: string, init?: any) => {
      const res = await real.fn(url, init);
      if (!url.endsWith('1869.geojson')) return res;
      const body: any = await res.json();
      body.features = body.features.slice(0, 10);
      return { ok: true, status: 200, json: async () => body };
    };
    const store = new GeometryStore({ dataBase: BASE, data: { regions: [], census: data.census }, fetchImpl: truncated });
    store.want([layer(1869)]);
    await tick();
    expect(store.getSnapshot()['division-censal-1869']).toMatchObject({ status: 'error', message: expect.stringMatching(/no pasa la verificación/) });
  });

  it('rechaza propiedades de superficie o control que el contrato no contempla', async () => {
    const real = controlledFetch();
    const withArea = async (url: string, init?: any) => {
      const res = await real.fn(url, init);
      if (!url.endsWith('1869.geojson')) return res;
      const body: any = await res.json();
      body.features[0].properties.area_km2 = 12345;
      return { ok: true, status: 200, json: async () => body };
    };
    const store = new GeometryStore({ dataBase: BASE, data: { regions: [], census: data.census }, fetchImpl: withArea });
    store.want([layer(1869)]);
    await tick();
    expect(store.getSnapshot()['division-censal-1869']?.status).toBe('error');
  });

  it('dispose aborta lo pendiente y el almacén sigue siendo utilizable (StrictMode)', async () => {
    const { net, store } = mk();
    net.hold(rel(1869));
    store.want([layer(1869)]);
    store.dispose();
    net.release(rel(1869));
    await tick();
    store.want([layer(1869)]);
    await tick();
    expect(store.getSnapshot()['division-censal-1869']?.status).toBe('ready');
  });
});
