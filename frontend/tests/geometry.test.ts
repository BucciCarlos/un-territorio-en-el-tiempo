import { geoArea, geoBounds, geoCentroid, geoContains } from 'd3-geo';
import type { Feature, MultiPolygon, Polygon, Position } from 'geojson';
import { describe, expect, it } from 'vitest';
import { densifyRing, prepareForD3, rewindGeometry, signedArea } from '../src/map/prepare';
import { fitTransform, makePath, makeProjection, mapPadding, unionBounds, type Bounds } from '../src/map/projection';
import { CENSUS_YEARS, readCensusGeo } from './helpers';

const ccw: Polygon = { type: 'Polygon', coordinates: [[[-64, -45], [-60, -45], [-60, -41], [-64, -41], [-64, -45]]] };
const cw: Polygon = { type: 'Polygon', coordinates: [[[-64, -45], [-64, -41], [-60, -41], [-60, -45], [-64, -45]]] };
const area = (g: Polygon | MultiPolygon) => geoArea({ type: 'Feature', properties: {}, geometry: g } as Feature);
const SR_TO_KM2 = (6371.0088 ** 2);

describe('orientación y densificado (polígonos sintéticos mínimos)', () => {
  it('un polígono antihorario cubriría casi toda la esfera sin corregir', () => {
    expect(area(ccw)).toBeGreaterThan(2 * Math.PI);
  });
  it('tras la corrección, ambos sentidos dan el área pequeña correcta', () => {
    for (const g of [ccw, cw]) expect(area(rewindGeometry(g) as Polygon)).toBeLessThan(0.01);
  });
  it('los huecos se orientan al revés que el exterior', () => {
    const withHole: Polygon = {
      type: 'Polygon',
      coordinates: [
        [[-64, -45], [-60, -45], [-60, -41], [-64, -41], [-64, -45]],
        [[-63, -44], [-61, -44], [-61, -42], [-63, -42], [-63, -44]],
      ],
    };
    const fixed = rewindGeometry(withHole) as Polygon;
    expect(signedArea(fixed.coordinates[0]!)).toBeLessThan(0);
    expect(signedArea(fixed.coordinates[1]!)).toBeGreaterThan(0);
    expect(area(fixed)).toBeLessThan(area({ type: 'Polygon', coordinates: [fixed.coordinates[0]!] }));
  });
  it('densifica aristas largas sin mover los vértices originales ni cambiar su paralelo', () => {
    const edge: Position[] = [[-74, -60.5], [-25, -60.5]];
    const d = densifyRing(edge, 1);
    expect(d[0]).toEqual([-74, -60.5]);
    expect(d[d.length - 1]).toEqual([-25, -60.5]);
    expect(d.length).toBe(50);
    expect(d.every((p) => p[1] === -60.5)).toBe(true);
    expect(densifyRing([[0, 0], [0.5, 0.5]], 1)).toHaveLength(2);
  });
});

describe('polígonos reales de los diez cortes', () => {
  for (const year of CENSUS_YEARS) {
    const raw = readCensusGeo(year);
    const prepared = prepareForD3(raw);

    it(`${year}: ninguna unidad cubre más que un hemisferio tras orientar (anillos coherentes con d3)`, () => {
      for (const f of prepared.features) {
        expect(geoArea(f), String(f.properties!.id)).toBeLessThan(0.05); // sr; la mayor (Sector Antártico) ≈ 0.02
      }
    });

    it(`${year}: el área esférica total es la de la Argentina con su sector antártico (no un complemento)`, () => {
      const total = prepared.features.reduce((a, f) => a + geoArea(f), 0);
      const km2 = total * SR_TO_KM2;
      // continental ≈ 2,8 M km²; con islas y sector antártico simplificado ≈ 3,7–4,2 M km²
      expect(km2).toBeGreaterThan(2.7e6);
      expect(km2).toBeLessThan(4.6e6);
    });

    it(`${year}: la orientación de la capa original ya era horaria (como declara el contrato) y la preparación la conserva`, () => {
      for (const f of raw.features) {
        const g = f.geometry as Polygon | MultiPolygon;
        const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
        for (const rings of polys) expect(signedArea(rings[0]!)).toBeLessThan(0);
      }
      const reprepared = prepareForD3(prepared);
      expect(JSON.stringify(reprepared.features[5]!.geometry)).toBe(JSON.stringify(prepared.features[5]!.geometry)); // idempotente
    });

    it(`${year}: la preparación conserva id y propiedades y no pierde ni agrega unidades`, () => {
      expect(prepared.features).toHaveLength(raw.features.length);
      prepared.features.forEach((f, i) => {
        expect(f.id).toBe(raw.features[i]!.id);
        expect(f.properties).toEqual(raw.features[i]!.properties);
      });
    });
  }

  it('Sector Antártico (llega al polo): área esférica estable y trazado finito', () => {
    const f2010 = prepareForD3(readCensusGeo(2010));
    const sector = f2010.features.find((f) => f.properties!.nombre === 'Sector Antartico')!;
    const proj = makeProjection(1000, 700, 32);
    const d = makePath(proj)(sector)!;
    expect(d.length).toBeGreaterThan(100);
    expect(d).not.toMatch(/NaN|Infinity/);
    const a = geoArea(sector);
    expect(a).toBeGreaterThan(0.015);
    expect(a).toBeLessThan(0.03);
  });

  it('densificar no desplaza el contorno: el área esférica cambia menos de 1 % respecto de solo orientar (salvo aristas largas del sector antártico)', () => {
    const only = rewindGeometry(readCensusGeo(1869).features.find((f) => f.properties!.nombre === 'Patagonia resto')!.geometry);
    const dense = rewindGeometry(readCensusGeo(1869).features.find((f) => f.properties!.nombre === 'Patagonia resto')!.geometry, true);
    expect(Math.abs(area(dense as Polygon) - area(only as Polygon)) / area(only as Polygon)).toBeLessThan(0.01);
  });
});

describe('encuadre y proyección', () => {
  const W = 1000;
  const H = 700;
  const proj = makeProjection(W, H, 32);
  const path = makePath(proj);
  const inView = (b: Bounds) => b[0][0] >= -2 && b[0][1] >= -2 && b[1][0] <= W + 2 && b[1][1] <= H + 2;

  for (const year of CENSUS_YEARS) {
    it(`${year}: todas las unidades tienen trazado finito y no vacío`, () => {
      const fc = prepareForD3(readCensusGeo(year));
      for (const f of fc.features) {
        const d = path(f);
        expect(d, String(f.properties!.id)).toBeTruthy();
        expect(d, String(f.properties!.id)).not.toMatch(/NaN|Infinity/);
      }
    });

    it(`${year}: las unidades continentales caben en el encuadre inicial; las insulares/antárticas que no caben se identifican`, () => {
      const fc = prepareForD3(readCensusGeo(year));
      const cont = fc.features.filter((f) => f.properties!.marco === 'continental_o_proximo');
      const bounds = unionBounds(cont.map((f) => path.bounds(f) as Bounds))!;
      expect(inView(bounds)).toBe(true);
      // el continente ocupa buena parte de la vista (no queda diminuto por la extensión antártica)
      const fill = Math.max((bounds[1][0] - bounds[0][0]) / W, (bounds[1][1] - bounds[0][1]) / H);
      expect(fill).toBeGreaterThan(0.8);
      const outside = fc.features.filter((f) => f.properties!.marco === 'insular_o_antartico' && !inView(path.bounds(f) as Bounds));
      if (year >= 1947) expect(outside.length).toBeGreaterThan(0);
      else expect(outside).toHaveLength(0); // 1869–1914: solo Malvinas, que cabe
    });
  }

  it('en pantallas angostas el continente queda libre de la zona de rótulos superpuestos y cabe entero', () => {
    for (const [w, h] of [[360, 560], [390, 640], [430, 760]] as const) {
      const p = makePath(makeProjection(w, h, mapPadding(w, h)));
      for (const year of CENSUS_YEARS) {
        const fc = prepareForD3(readCensusGeo(year));
        const b = unionBounds(fc.features.filter((f) => f.properties!.marco === 'continental_o_proximo').map((f) => p.bounds(f) as Bounds))!;
        expect(b[0][1], `${year} ${w}x${h}`).toBeGreaterThanOrEqual(mapPadding(w, h).top - 2); // no queda bajo los rótulos
        expect(b[1][1]).toBeLessThanOrEqual(h);
        expect(b[0][0]).toBeGreaterThanOrEqual(0);
        expect(b[1][0]).toBeLessThanOrEqual(w);
      }
    }
  });

  it('«ver todo» encuadra el conjunto completo, incluido el sector antártico, sin recortarlo', () => {
    const fc = prepareForD3(readCensusGeo(2010));
    const all = unionBounds(fc.features.map((f) => path.bounds(f) as Bounds))!;
    const t = fitTransform(all, W, H, 0.9);
    expect(t.k).toBeLessThan(1);
    expect(t.k).toBeGreaterThan(0.2);
    const x0 = all[0][0] * t.k + t.x, x1 = all[1][0] * t.k + t.x, y0 = all[0][1] * t.k + t.y, y1 = all[1][1] * t.k + t.y;
    expect(x0).toBeGreaterThanOrEqual(0);
    expect(y0).toBeGreaterThanOrEqual(0);
    expect(x1).toBeLessThanOrEqual(W);
    expect(y1).toBeLessThanOrEqual(H);
  });

  it('los trazados de unidades pequeñas (Capital Federal) existen aunque midan menos de un píxel', () => {
    const fc = prepareForD3(readCensusGeo(2010));
    const comuna = fc.features.find((f) => f.properties!.tipo_unidad === 'comuna_capital')!;
    const [[x0, y0], [x1, y1]] = path.bounds(comuna);
    expect(x1 - x0).toBeGreaterThan(0);
    expect(y1 - y0).toBeGreaterThan(0);
    expect(Math.max(x1 - x0, y1 - y0)).toBeLessThan(8);
  });

  for (const year of [1869, 1947, 2010] as const) {
    it(`${year}: un punto interior de cada unidad pertenece a ESA unidad y a ninguna otra (la selección corresponde al área representada)`, () => {
      const fc = prepareForD3(readCensusGeo(year));
      const boxes = fc.features.map((f) => geoBounds(f));
      let withPoint = 0;
      const ambiguous: string[] = [];
      for (const [i, f] of fc.features.entries()) {
        const [[w, s0], [e, n]] = boxes[i]!;
        let pt: [number, number] | null = null;
        const c = geoCentroid(f);
        if (geoContains(f, c)) pt = c;
        for (let gx = 1; !pt && gx <= 12; gx++) {
          for (let gy = 1; !pt && gy <= 12; gy++) {
            const cand: [number, number] = [w + ((e - w) * gx) / 13, s0 + ((n - s0) * gy) / 13];
            if (geoContains(f, cand)) pt = cand;
          }
        }
        if (!pt) continue; // unidades diminutas/irregulares sin punto en la grilla: se cuentan aparte
        withPoint++;
        for (const [j, g] of fc.features.entries()) {
          if (j === i) continue;
          const [[w2, s2], [e2, n2]] = boxes[j]!;
          if (pt[0] < w2 || pt[0] > e2 || pt[1] < s2 || pt[1] > n2) continue;
          if (geoContains(g, pt)) ambiguous.push(`${f.properties!.id} ∩ ${g.properties!.id}`);
        }
      }
      expect(withPoint / fc.features.length).toBeGreaterThan(0.97);
      expect(ambiguous).toEqual([]);
    });
  }
});
