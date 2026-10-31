import { describe, expect, it } from 'vitest';
import { esquemaDeDireccion } from '../src/story/mapa/EsquemaDireccion';
import type { Scene } from '../src/story/scenes';
import type { EsquemaExpedicionT } from '../src/domain/territorios';

describe('E19-F6B · énfasis sin activación futura de expediciones', () => {
  const scene = { events: [{ key: 'expedicion' }] } as Scene;
  const datos = [{ id: 'esquema', eventos: ['expedicion'], texto: 'Origen → región', advertencia: 'No es un itinerario.' }] as EsquemaExpedicionT[];
  it('seleccionar el episodio no supera el veto temporal', () => {
    expect(esquemaDeDireccion(scene, 'expedicion', new Set(['expedicion']), datos)).toBeNull();
  });
  it('la evidencia ya ocurrida conserva el esquema no geográfico', () => {
    expect(esquemaDeDireccion(scene, 'expedicion', new Set(), datos)).toMatchObject({ id: 'esquema', advertencia: 'No es un itinerario.' });
  });
});
