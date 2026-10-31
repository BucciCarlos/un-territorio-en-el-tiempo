import { describe, it, expect } from 'vitest';
import { initialTemporalState, referenciaPorDefecto, referenciaVisible, temporalReducer } from '../src/temporal/state';

describe('continuidad provincial 1991–2026: regla automática', () => {
  it('1895 con atribución histórica: sin regresión, la referencia no se activa', () => {
    expect(referenciaPorDefecto({ atribucion: true, epilogo: false, desde: '1895-05-10' })).toBe(false);
  });

  it('1994 (cierre de la ventana condicionada de 1991): no se activa automáticamente', () => {
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: '1994-12-31' })).toBe(false);
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: '1994' })).toBe(false);
  });

  it('1995 en adelante sin atribución: se activa', () => {
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: '1995-01-01' })).toBe(true);
  });

  it('censo 2001 y 2010 (sin atribución): se activa', () => {
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: '2001' })).toBe(true);
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: '2010' })).toBe(true);
  });

  it('acontecimiento event:6E:p2009 usa su propia fecha de estado (2009-11-18)', () => {
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: '2009-11-18' })).toBe(true);
  });

  it('malvinas-01 (sin_estado, sin fecha): no se activa', () => {
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: null })).toBe(false);
  });

  it('malvinas-10 (2026): se activa', () => {
    expect(referenciaPorDefecto({ atribucion: false, epilogo: false, desde: '2026' })).toBe(true);
  });

  it('epílogo: se activa por excepción explícita', () => {
    expect(referenciaPorDefecto({ atribucion: false, epilogo: true, desde: null })).toBe(true);
  });
});

describe('continuidad provincial: preferencia manual', () => {
  it('sin decisión (null) manda la regla automática', () => {
    expect(referenciaVisible(null, true)).toBe(true);
    expect(referenciaVisible(null, false)).toBe(false);
  });

  it('la decisión manual apagada se respeta aunque la regla diga encendido', () => {
    expect(referenciaVisible(false, true)).toBe(false);
  });

  it('la decisión manual encendida se respeta aunque la regla diga apagado', () => {
    expect(referenciaVisible(true, false)).toBe(true);
  });

  it('el estado inicial no tiene decisión manual', () => {
    expect(initialTemporalState().currentReferenceEnabled).toBeNull();
  });

  it('el reductor guarda la decisión manual como booleano', () => {
    const on = temporalReducer(initialTemporalState(), { type: 'current-reference', enabled: true });
    expect(on.currentReferenceEnabled).toBe(true);
    const off = temporalReducer(on, { type: 'current-reference', enabled: false });
    expect(off.currentReferenceEnabled).toBe(false);
  });
});
