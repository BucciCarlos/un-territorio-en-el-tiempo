# GeoJSON de capas

Contiene **solo** los diez cortes censales sincronizados desde el paquete `data/` (Fase 3B):
`geo/censos/{1869,1895,1914,1947,1960,1970,1980,1991,2001,2010}.geojson`.

**No editar a mano.** Se regeneran con `npm run sync` (copia byte a byte verificada con sha256);
`npm run sync:check` comprueba que no haya diferencias con `../data`. Trazabilidad: `../census/SYNC.json`.

Cualquier otro archivo que se agregue acá debe:

1. estar declarado en `layers.json` (`geometry.href`) con su `dataStatus`, licencia y fuentes;
2. tener `properties.id` único en cada Feature;
3. venir de una fuente con **licencia verificada** y sin restricción de obras derivadas;
4. NO provenir de capas ANIDA/IGN restringidas (CC BY-NC-ND), ni de IPUMS o INDEC 2022 sin licencia confirmada;
5. pasar `npm test`.
