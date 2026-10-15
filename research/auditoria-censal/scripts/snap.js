/* Instrumenta el algoritmo INSTALADO para aislar snap de la simplificación.
 * Solo exporta trazas en auditoria-censal; no escribe en data ni frontend.
 * El análisis de sus resultados lo hace auditar_snap.py con otra metodología.
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const out = path.resolve(__dirname, '..');
const mapshaper = require(path.join(root, 'data/node_modules/mapshaper'));
const M = mapshaper.internal;
for (const year of [1869, 1947, 1960, 2010]) {
  const input = path.join(out, 'experimentos', `entrada-${year}.geojson`);
  const content = fs.readFileSync(input, 'utf8');
  const dataset = M.importContent({json: {content, filename: input}}, {no_topology: true});
  const vertex = dataset.arcs.getVertexData();
  const x0 = vertex.xx.slice(), y0 = vertex.yy.slice();
  const average = M.getAvgSegment(dataset.arcs);
  const tolerance = average * 0.0025;
  // Es la misma función que snapCoords invoca. Mantener índices hasta medir;
  // la deduplicación de vértices y la construcción topológica vienen después.
  const moved = M.snapCoordsByInterval(dataset.arcs, tolerance);
  const changes = [];
  let start=0;
  const arcOwners=new Map();
  dataset.layers[0].shapes.forEach((rings,i)=>{
    if(rings) rings.forEach(arcs=>arcs.forEach(a=>arcOwners.set(a<0?~a:a,i)));
  });
  for(let arc=0;arc<vertex.nn.length;arc++) {
    for(let i=start;i<start+vertex.nn[arc];i++) {
      const dx=vertex.xx[i]-x0[i],dy=vertex.yy[i]-y0[i];
      if(dx!==0||dy!==0) changes.push({feature_index:arcOwners.get(arc),
        before:[x0[i],y0[i]],after:[vertex.xx[i],vertex.yy[i]],distance_degrees:Math.hypot(dx,dy)});
    }
    start+=vertex.nn[arc];
  }
  dataset.arcs.dedupCoords();
  M.buildTopology(dataset);
  const files=M.exportFileContent(dataset,{format:'geojson',file:`snap-${year}.geojson`});
  for(const file of files) fs.writeFileSync(path.join(out,'experimentos',file.filename),file.content);
  fs.writeFileSync(path.join(out,'evidencia',`snap-traza-${year}.json`),JSON.stringify({
    year,version:require(path.join(root,'data/node_modules/mapshaper/package.json')).version,
    average_segment_degrees:average,tolerance_degrees:tolerance,moved_count:moved,changes
  }));
  console.log(year,'snap',moved,'tolerance_degrees',tolerance,'records_changes',changes.length);
}
