/** Prepara contenido para revisión; no concede aprobaciones ni compone la compilación pública. */
function construir(base, camera, editorial) {
  if (base?.schemaVersion !== 1 || !Array.isArray(base.regiones) || !Array.isArray(base.propuestas)) throw new Error('Catálogo ANTES inválido');
  const ids = new Set();
  const punto = (ancla) => {
    const p = camera?.points?.[ancla];
    if (!p || !['referencia_contextual', 'region_aproximada'].includes(p.clase) || !Number.isFinite(p.lon) || !Number.isFinite(p.lat)) throw new Error(`Referencia geográfica no sustentada: ${ancla}`);
    return { ancla, coordenadas: [p.lon, p.lat], referencia: p.name };
  };
  const incluir = (r) => {
    if (!r.id || ids.has(r.id)) throw new Error('ID regional ausente o repetido');
    ids.add(r.id);
    return { id: r.id, nombre: r.nombre, rotulo: r.rotulo ?? r.nombre, tipo: r.tipo ?? 'pueblo', grupo: r.grupo,
      periodo: r.periodo, ubicacion: r.ubicacion, texto: r.texto, incertidumbre: r.incertidumbre, ...punto(r.ancla),
      fuentes: r.fuente ? [r.fuente, ...(r.fuenteComplementaria ? [r.fuenteComplementaria] : [])] : [],
      ...(editorial && r.editorial ? { editorial: r.editorial, bibliografia: r.bibliografia, actividades: r.actividades, variantes: r.variantes } : {}) };
  };
  const candidatas = [...base.regiones, ...base.propuestas.filter(p => p.publica).map(p => ({ ...p.publica, id: p.id, grupo: p.grupo, tipo: 'pueblo' }))];
  const publicas = candidatas.filter(r => r.estado === 'propuesta_aprobacion' && r.geografia === 'referencia_orientativa').map(r => {
    if (![r.nombre, r.periodo, r.ubicacion, r.texto, r.incertidumbre, r.fuente?.titulo].every(x => typeof x === 'string' && x.trim()) || !/^https:\/\//.test(r.fuente?.url ?? '')) throw new Error(`Ficha sin respaldo: ${r.id}`);
    if (r.fuenteComplementaria && !/^https:\/\//.test(r.fuenteComplementaria.url ?? '')) throw new Error(`Fuente complementaria inválida: ${r.id}`);
    return r;
  });
  const publicById = new Map(publicas.map(r => [r.id, r]));
  const registros = editorial ? [...base.regiones.filter(r => publicById.has(r.id)), ...base.propuestas.map(p => ({ ...p, tipo: 'pueblo',
    editorial: { estado: publicById.has(p.id) ? 'sintesis_acotada_proponible' : 'pendiente',
      nota: publicById.has(p.id) ? 'La versión pública propuesta es más acotada que esta ficha editorial; requiere aprobación independiente.' : 'Datos de la propuesta todavía por cotejar. No forma parte de la versión pública.' },
  }))] : publicas;
  const regiones = registros.map(incluir);
  const usados = new Set(regiones.map(r => r.grupo));
  const conjuntos = (base.conjuntos ?? []).filter(g => usados.has(g.id)).map(g => {
    if (!/^#[0-9a-f]{6}$/i.test(g.color)) throw new Error(`Color de conjunto inválido: ${g.id}`);
    const fuentes = [...new Map(regiones.filter(r => r.grupo === g.id).flatMap(r => r.fuentes).map(f => [f.url, f])).values()];
    return { id: g.id, nombre: g.nombre, color: g.color, ...punto(g.ancla), nota: g.nota, fuentes };
  });
  if (regiones.some(r => !conjuntos.some(g => g.id === r.grupo))) throw new Error('Ficha sin conjunto regional');
  return { schemaVersion: 1, ...(editorial ? { publicable: false, publicationApproved: false } : {}), conjuntos, regiones };
}
export const proyectarAntes = (base, camera) => construir(base, camera, false);
export const proyectarAntesEditorial = (base, camera) => construir(base, camera, true);
