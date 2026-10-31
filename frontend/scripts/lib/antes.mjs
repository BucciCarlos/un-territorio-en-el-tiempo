/** Proyección aislada: el inventario de propuestas nunca forma parte del paquete. */
export function proyectarAntes(base, camera) {
  if (base?.schemaVersion !== 1 || !Array.isArray(base.regiones) || !Array.isArray(base.propuestas)) throw new Error('Catálogo ANTES inválido');
  const ids = new Set();
  const regiones = [];
  for (const r of base.regiones) {
    if (r.estado !== 'propuesta_aprobacion' || r.geografia !== 'referencia_orientativa') continue;
    if (!r.id || ids.has(r.id)) throw new Error('ID regional ausente o repetido');
    ids.add(r.id);
    const p = camera?.points?.[r.ancla];
    if (!p || p.clase !== 'referencia_contextual' || !Number.isFinite(p.lon) || !Number.isFinite(p.lat)) throw new Error(`Referencia regional sin punto contextual: ${r.id}`);
    if (![r.nombre, r.periodo, r.ubicacion, r.texto, r.incertidumbre, r.fuente?.titulo].every(x => typeof x === 'string' && x.trim()) || !/^https:\/\//.test(r.fuente?.url ?? '')) throw new Error(`Ficha sin respaldo: ${r.id}`);
    if (r.fuenteComplementaria && !/^https:\/\//.test(r.fuenteComplementaria.url ?? '')) throw new Error(`Fuente complementaria inválida: ${r.id}`);
    regiones.push({ id: r.id, nombre: r.nombre, periodo: r.periodo, ubicacion: r.ubicacion, texto: r.texto, incertidumbre: r.incertidumbre,
      ancla: r.ancla, coordenadas: [p.lon, p.lat], referencia: p.name,
      fuentes: [r.fuente, ...(r.fuenteComplementaria ? [r.fuenteComplementaria] : [])] });
  }
  return { schemaVersion: 1, regiones };
}
