# Inventario de capas — ANIDA / argymundo_formterrit

Verificado el 14/10/2026 contra el servicio vivo. Reproducible con `scripts/inventario.py` (salida: `muestras/inventario.json`, `muestras/layers.json`).

Servicio: https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer
Descripción del servicio: «Información relativa al proceso histórico de formación del territorio de la República Argentina y de la delimitación interna y externa de sus fronteras.»
Versión ArcGIS Server 10.91. Sin autenticación. CRS nativo: WGS84 (EPSG:4326). `maxRecordCount` 1000. Formatos de consulta: JSON, geoJSON, PBF.

## Las 22 capas (IDs reales)

| ID | Nombre oficial | Geometría | Entidades | Campos útiles |
|---|---|---|---|---|
| 0 | Límites (1955) | Línea | 1735 | — |
| **1** | **República Argentina (1955)** | Polígono | 24 | Detalle, Objeto |
| 2 | Límites (1943) | Línea | 188 | — |
| **3** | **República Argentina (1943)** | Polígono | 25 | Objeto, Detalle |
| 4 | Límites (1884) | Línea | 208 | — |
| **5** | **República Argentina (1884)** | Polígono | 25 | Objeto, Nombre |
| 6 | Territorios incorporados a país limítrofe (1884) | Polígono | 2 | Nombre |
| 7 | República Argentina: territorios nacionales (1884) | Polígono | 10 | Objeto, Nombre |
| 8 | República Argentina: provincias (1884) | Polígono | 15 | FNA, Objeto |
| 9 | Límites entre la Confederación Argentina y el Estado de Buenos Aires (1852) | Línea | 12 | — |
| **10** | **Territorios bajo dominio indígena** | Polígono | **2** | Detalle |
| **11** | **Confederación Argentina y Estado de Buenos Aires (1852)** | Polígono | 4 | Detalle |
| 12 | Límites de las Provincias Unidas del Río de la Plata (1825) | Línea | 2709 | — |
| **13** | **Provincias Unidas del Río de la Plata (1825)** | Polígono | 28 | Detalle |
| 14 | Límites de las Provincias Unidas del Río de la Plata (1820) | Línea | 31 | Detalle |
| **15** | **Provincias Unidas del Río de la Plata (1820)** | Polígono | 24 | Detalle |
| 16 | Capitales de intendencias y gobernaciones (1782) | Punto | 8 | Nombre |
| 17 | Límites del Virreinato del Río de la Plata (1782) | Línea | 2667 | — |
| **18** | **Virreinato del Río de la Plata (1782)** | Polígono | 13 | Nombre |
| 19 | Posesiones españolas en América a fines del siglo XVIII | Polígono | 2381 | Detalle |
| 20 | Expansión española | Polígono | 4078 | Periodo, Detalle |
| 21 | «internac ocultar» | Polígono | 1191 | Atributos internos de membresías (ONU, G20…) |

**Los IDs sugeridos (18, 15, 13, 11, 10, 5, 3, 1) son correctos.** Los confirmé por nombre, no por suposición.

Capas útiles para un atlas del territorio argentino: **1, 3, 5 (con 6, 7, 8 como desglose), 10, 11, 13, 15, 16, 18** (y 9/14 como líneas).
Capas fuera de alcance: 0, 2, 4, 12, 17 (solo líneas, redundantes con los polígonos), 19–20 (escala continental, sin foco en Argentina; la 20 tiene `Periodo`: 1483–1520, 1520–1534, 1534–1600, 1552–1600) y 21 (administrativa, no histórica).

## Contenido real por capa (valores de atributo)
Detalle completo en `muestras/atributos_capas.txt` (generado con `scripts/atributos.py`).

- **18, Virreinato 1782:** Intendencias de Buenos Aires, Córdoba del Tucumán, Salta del Tucumán, Potosí, Charcas, Paraguay, Cochabamba, La Paz; Gobernaciones de Montevideo, Misiones, Chiquitos, Moxos; Capitanía General de Chile.
- **15, Provincias Unidas 1820:** provincias del Litoral y del interior, «República de Entre Ríos (1820-1821)», Provincia Cisplatina, territorio ocupado por Brasil, Intendencia de Buenos Aires (1823), unidades altoperuanas, y «Gran Chaco (territorio bajo dominio indígena)».
- **13, Provincias Unidas 1825:** 13 provincias, «Gran Chaco», Estado Oriental (1828), Bolivia (1825), Chile, Paraguay (1842), territorios ocupados por Brasil (1826) y por Chile (1843), «Territorio pretendido por Argentina y Bolivia», y «Buenos Aires (1828). Ocupado por la fuerza por Gran Bretaña (1833)». Una entidad con `Detalle` vacío.
- **11, 1852–1861:** solo dos nombres: «Confederación Argentina» y «Estado de Buenos Aires» (4 polígonos).
- **10, dominio indígena:** «Patagonia (territorio bajo dominio indígena)» y «Gran Chaco (territorio bajo dominio indígena)». Nada más.
- **5, 1884:** 15 provincias, Capital Federal y 9 territorios nacionales (Andes, Misiones, La Pampa, Santa Cruz, Río Negro, Chubut, Formosa, Neuquén, Tierra del Fuego, Chaco). Hay una capa 6 con «Territorio incorporado por Brasil (1895)» y «Territorio Nacional Bermejo (Formosa)».
- **3, 1943:** provincias, territorios nacionales, Capital Federal y una «Zona militar de Comodoro Rivadavia».
- **1, 1955:** 24 unidades (incluye provincias del Chaco, Misiones, La Pampa, Formosa, Neuquén, Río Negro, Chubut, Santa Cruz y el Territorio Nacional de la Tierra del Fuego).

## Capacidades del `/query` (probadas)
| Prueba | Resultado |
|---|---|
| `where=1=1&returnCountOnly=true` | Funciona |
| `outFields=*&returnGeometry=true` | Funciona |
| `outSR=4326&f=geojson` | Funciona. FeatureCollection válido |
| Paginación (`resultOffset`, `resultRecordCount`) | Funciona. Con ≤28 entidades por capa no hizo falta más de una página |
| `orderByFields` | Cuidado: las capas 7 y 8 usan `OBJECTID_1`. Con `OBJECTID` devuelven vacío sin error (lo descubrí y corregí en `scripts/descargar.py`) |
| `maxAllowableOffset=0.02&geometryPrecision=3` | Funciona en el servidor: la capa 18 baja a ≈324 kB (0,05 → 242 kB; 0,1 → 216 kB) |
| CORS | `Access-Control-Allow-Origin` refleja el origen pedido, con `Allow-Credentials: true` |
| Metadatos (`/info/metadata`) | Existen, pero `idCredit` = «IGN» y `useLimit` está **vacío** |
| Velocidad | Lenta con geometría completa: 40 MB por capa tardaron aproximadamente un minuto cada una. Con `maxAllowableOffset`, 3–5 s |

## Descargado
Descargué las 14 capas útiles a resolución completa para medir su calidad (≈ 400 MB en total) y luego **eliminé** esas copias. Se regeneran con `python3 -I scripts/descargar.py <dir> <ids…>`. Conservé las versiones simplificadas (tolerancia 0,02°, ≈ 1,2 MB en total) en `muestras/simplificado_0.02/`. **Son muestras de validación, no para publicar** (ver `licencias.md`).
