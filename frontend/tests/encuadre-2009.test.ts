import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { encuadresRegionales } from '../src/story/scenes';
import type { FrameSpec } from '../src/story/frames';

type PointFrame = Extract<FrameSpec, { kind: 'point' }>;
const geo = JSON.parse(readFileSync(join(__dirname, '../public/data/narrative/camara.json'), 'utf8'));

describe('encuadre propio del acontecimiento 2009 (Malvinas)', () => {
  it('malvinas-01 ofrece un encuadre regional solo para 6E:p2009, sin marcador', () => {
    const f = encuadresRegionales(geo, 'malvinas-01')['6E:p2009'] as PointFrame | undefined;
    expect(f).toBeDefined();
    expect(f!.kind).toBe('point');
    expect(f!.ring).toBe(false);
    expect(f!.placeLabel).toBe('Atlántico Sur');
    expect(f!.sub).toBe('vista regional');
    expect(f!.radiusDeg).toBe(12);
  });

  it('el encuadre se centra en el punto principal de la escena (Malvinas)', () => {
    const f = encuadresRegionales(geo, 'malvinas-01')['6E:p2009'] as PointFrame;
    const main = geo.points[geo.scenes['malvinas-01'].principal];
    expect(f.center).toEqual([main.lon, main.lat]);
  });

  it('la cámara general de malvinas-01 no cambia (modo y zoom originales)', () => {
    expect(geo.scenes['malvinas-01'].modo).toBe('volar');
    expect(geo.scenes['malvinas-01'].zoom).toBe(5);
    expect(geo.scenes['malvinas-01'].encuadresEventos).toBeDefined();
  });

  it('s17 no hereda el encuadre: su acontecimiento 2009 conserva su comportamiento anterior', () => {
    expect(encuadresRegionales(geo, 's17')).toEqual({});
  });

  it('una escena sin encuadres propios devuelve un mapa vacío', () => {
    expect(encuadresRegionales(geo, 's01')).toEqual({});
    expect(encuadresRegionales(undefined, 'malvinas-01')).toEqual({});
  });
});
