# OpenHistoricalMap — auditoría de 1776–1880

14/10/2026. Se auditaron **30 relaciones** de OHM (más 1 de contexto: Bolivia 1825) y **451 vías** miembro, sin dar por buena ninguna por estar fechada. Todo es reproducible con `scripts/ohm_auditoria.py` y `scripts/ohm_fuentes_por_relacion.py`; resultados en `muestras/ohm/auditoria-ohm.json` y `muestras/ohm/fuentes-por-relacion.csv`. SHA-256 de las respuestas de Overpass: relaciones `914ab716…a6ddf`, vías `25eb2684…debd` (capturado el 14/10/2026; las relaciones se editan a diario).

## 1. Conclusión
**Ninguna geometría de OHM anterior a 1884 alcanza «apto para integración provisional».** Qué quedó de cada período:

| Período | Relaciones | Decisión | Motivo en una línea |
|---|---|---|---|
| **1776–1810** | Virreinato 2848673, 2860720, 2875952 | **CANDIDATO PENDIENTE DE VALIDACIÓN** (el más avanzado) | 23/27 ciudades del Atlas coinciden; el contorno exterior no está verificado contra texto primario |
| **1810–1825** | Provincias Unidas (9 tramos; 8 con el defecto) | **RECHAZADO POR DEFECTOS** | Unión con el reclamo boliviano de 1825 (+443 847 km², exacto) y una arista de 1 002 km |
| | Liga Federal 2860700, 2860699 | **BLOQUEADO POR DERECHOS** (hasta acreditar atribución y procedencia) | Geometría declarada como derivada de un PNG de Commons CC BY 4.0 |
| | República de Entre Ríos 2848639; Tucumán 2907173/4 | **CANDIDATO PENDIENTE** (sin respaldo independiente) | Fuente: una imagen de Commons y un artículo de Wikipedia |
| **1852–1861** | Estado de Buenos Aires 2848674; Confederación 2848677 | **RECHAZADO POR DEFECTOS** | El primero es la provincia actual; la segunda incluye las Malvinas |
| | Disputa Chile-Argentina 2848697 | **CANDIDATO PENDIENTE** | Reclamo (bien modelado como categoría), pero un único polígono para dos reclamos distintos |
| **1861–1880** | Argentina 2848675, 2863121; provincia de Buenos Aires 2854261 | **RECHAZADO POR DEFECTOS** | Mezcla de contorno actual, reclamos y control |
| | Disputas del Chaco/Formosa 2863118, 2863119, 2863123 | **CANDIDATO PENDIENTE** | Reclamos sin fuente en las etiquetas |

Los **eventos y fechas** de OHM (`start_event`, `end_event`) sirven como cronología a verificar; las **geometrías**, no.

## 2. Qué se examinó en cada relación
Etiquetas (`license*`, `source*`, `start_date`, `end_date`, `admin_level`, `boundary`, `claimed_by`, `place`), metadatos de edición, geometría ensamblada con shapely (validez, área, aristas rectas largas), etiquetas de procedencia en las vías, y pruebas contra fuentes externas.

- **Licencia.** Ninguna de las 30 relaciones tiene etiqueta `license`: rige el CC0 general de OHM (https://www.openhistoricalmap.org/copyright). Pero **la procedencia declarada de las vías es muy irregular** (`fuentes-por-relacion.csv`): en las relaciones del virreinato y las Provincias Unidas, el 72–88 % de la longitud **no declara fuente**; el resto cita IBGE (Brasil; 693 km), Landsat, imágenes Yahoo o Bing, SRTM, el Ministerio del Ambiente del Perú (`minam.gob.pe`, 53 km) y «líneas del editor» (1 282 km). Detalle en `licencias-por-entidad.md`.
- **Fuentes históricas.** Solo `source:url` o `source:geometry` apuntan a **Wikipedia o a imágenes de Commons**: virreinato (una versión de Wikipedia en inglés), Liga Federal (PNG de Commons), Entre Ríos (PNG de Commons), Tucumán (artículo de Wikipedia en español). **Ninguna relación cita una ley, un tratado ni una obra académica.**
- **Validez.** Las 31 relaciones forman polígonos válidos. El problema no es topológico.

## 3. 1776–1810: el virreinato
**Fechas** (a contrastar): creación 1776-08-01; cambio 1777-10-01 («First Treaty of San Ildefonso»); cambio 1796-02-01 («Puno transferred to Peru»); fin 1810-05-25.
- 1-VIII-1776 coincide con varias fuentes secundarias (la cédula es de San Ildefonso, de carácter provisional; una fuente da el 6 de agosto; la creación definitiva se fecha en octubre de 1777: 20 o 27, según la fuente). **No encontré el texto de la cédula.**
- 1-X-1777 es la fecha del tratado de San Ildefonso (de memoria, no verificada aquí).
- **1796 (Puno): no verificado** por ninguna fuente que haya leído (OHM cita un ítem de Wikidata).

**Qué cambia entre las tres versiones** (calculado): 1776→1777 **añade 5 438 km²** (un recuadro de −52,95/−26,72/−51,51/−25,86 en lo que hoy es Brasil; **no corresponde a Colonia ni a las Misiones Orientales**, que son lo que el tratado afectó); 1777→1796 **quita 82 810 km²** (−71,12/−17,3/−68,65/−12,45: la zona de Puno). Es decir, **los efectos del tratado de 1777 sobre Colonia y la frontera con Portugal no se aprecian en los cambios entre versiones**.

**Prueba contra el Atlas (Rebagliati, pp. 24-25).** 27 puntos con respaldo textual:

| Resultado | Detalle |
|---|---|
| **Coinciden 23/27** en las tres relaciones | Buenos Aires, Córdoba, **Mendoza, San Juan y San Luis** (el Atlas las lista bajo la intendencia de Córdoba del Tucumán), La Rioja, Salta, Tucumán, Santiago del Estero, Catamarca, Jujuy, Santa Fe, Corrientes, Asunción, Montevideo, Potosí, La Plata/Chuquisaca, Cochabamba, La Paz, Carmen de Patagones; y **fuera**: Santiago de Chile, Lima, Cusco |
| **Fallan 4** (en las tres) | **Puerto San José (Península Valdés), Puerto Deseado, San Julián/Floridablanca y Puerto Soledad (Malvinas)**: el Atlas los pone bajo la intendencia de Buenos Aires («los enclaves costeros patagónicos… y la gobernación de las Islas Malvinas») |

Los 4 fallos son una **decisión de modelado**: el polígono termina en −41,1° y no contiene enclaves. Además, el reclamo patagónico («Patagonia colonial inheritance», 2940004) **empieza en 1810**, no en 1776, de modo que **durante la colonia nada representa los enclaves ni la Patagonia**. Esto se corrige con puntos (fuertes, con fecha), no con un polígono continuo.

**Otras observaciones.**
- La relación de la **Real Audiencia de Buenos Aires** (2877053, judicial, desde 1778-07-02) abarca 2,14 M km², **íntegra dentro del virreinato**; la fecha de 1778 **no tiene respaldo** (la audiencia se restableció después; no verifiqué cuándo).
- El contorno tiene 26 000–32 000 vértices pero sigue la costa y las fronteras actuales (Natural Earth/IBGE/Landsat/Yahoo), no los límites de entonces.

**Evidencia que falta para «APTO PROVISIONAL»:**
1. Texto de la Real Cédula de 1776 y de la de Puno (1796), y del tratado de San Ildefonso (1777) y el del Pardo (1778) para la frontera con Portugal.
2. Una fuente cartográfica o textual para el límite con el Perú, Chile y Brasil que no sea Wikipedia (las capas de HGIS de las Indias lo resolverían, pero son CC BY-NC-SA: hace falta permiso; ver `permisos-borradores.md`).
3. Decidir la representación de los reclamos y enclaves (puntos y una capa de «reclamo» separada).
4. Verificar las fechas de OHM contra fuentes primarias o académicas.

## 4. 1810–1825: Provincias Unidas, Liga Federal, Entre Ríos y Tucumán
### 4.1 Provincias Unidas (9 relaciones, 2848637 y siguientes): RECHAZADO
**Defecto 1: es el virreinato más el reclamo boliviano de 1825.** La relación de 1810 (2848637) mide **4 597 003 km²**; el virreinato de 1796–1810, **4 153 156 km²**. El exceso es de **443 847 km²** (bbox −73,99/−12,5/−62,87/−7,11), y es **exactamente igual** a lo que el polígono de **Bolivia de 1825-08-06** tiene fuera del virreinato (443 847 km²; intersección 443 847 km²; el virreinato no sale nada fuera del polígono de las Provincias Unidas). Es decir: **se construyó uniendo el reclamo boliviano de 1825**, que incluye una zona (hoy en Brasil y Perú, entre −12,5° y −7,1°) que el propio polígono del virreinato de OHM no contiene.

**Defecto 2: una arista recta de 1 002 km.** La vía 199859666 (CharliePlett, v2, 03/04/2026) va de (−73,799; −7,114) a (−64,638; −7,114): **una sola línea horizontal** (así se ve en la renderización de 5E) que **no existe en el polígono del virreinato** (cuyo límite norte llega a −10,38°). Aparece en **8 de las 9 relaciones**; solo la de 1825-08/11 (sin Bolivia) no la tiene. La misma vía integra relaciones de Bolivia, Perú y Brasil: parece una línea de frontera reutilizada de otro polígono.

**Defecto 3: reclamo y control mezclados.** Una sola entidad cubre el Alto Perú, el Paraguay (hasta 1811), la Banda Oriental y el Chaco. El Atlas dice que tras Huaqui (1811) las minas del Alto Perú quedaron en manos de los realistas y que Buenos Aires «perdía el control… de manera definitiva» hacia 1825 (p. 240). Y para 1820–25 describe **provincias soberanas** (caps. Tío Vallejo y Ayrolo-Medina), no un Estado.

**Contraste con Cliopatria** (CC BY 4.0): Cliopatria dibuja «Río de la Plata» con 0,9–1,7 M km²; la **IoU** con OHM es de 0,23–0,36. Son dos conceptos: OHM = reclamo heredado del virreinato; Cliopatria = área aproximada de control del gobierno de Buenos Aires. **Ninguno es «lo que había».** El solape con las relaciones de «disputa del Chaco/Formosa» (268 946 y 109 094 km²) muestra que el reclamo se modeló por capas, lo cual es una práctica válida.

### 4.2 Liga Federal (2860700 y 2860699): BLOQUEADO POR DERECHOS
- `source:geometry` apunta al PNG de Commons *Argentina durante la Primera Guerra Civil Argentina.png*, que Commons declara **CC BY 4.0**. OHM lo publica como CC0 sin atribución en las etiquetas. Hasta acreditar autoría y atribución (y ver cómo se trazó) **no debe integrarse**.
- Cliopatria dibuja «Federal League» (1815–1819) con IoU 0,826 respecto de OHM; **no es contraste independiente** (probablemente ambas parten de la misma imagen).
- El mapa de partida tiene 1 600×1 451 px: unos 1–2 km por píxel (estimación mía), pero **la Banda Oriental ocupada** tras 1816–17 y los límites exactos no están respaldados por ninguna fuente que haya leído.

### 4.3 Entre Ríos (2848639) y Tucumán (2907173/4): CANDIDATO PENDIENTE
- Entre Ríos: `source:url` = PNG de Commons (declarado dominio público). Tucumán: artículo de Wikipedia. **Sin respaldo independiente.** Tucumán 2907173 y 2907174 tienen **la misma geometría** (266 904 km²) para dos intervalos.

## 5. 1852–1861: Estado de Buenos Aires y Confederación
**Pruebas.** 11/11 puntos coinciden con la separación entre ambos Estados (Paraná, Rosario, Córdoba, Mendoza, Salta, Corrientes, Concepción del Uruguay y Jujuy en la Confederación; la ciudad de Buenos Aires en el Estado; Montevideo y Asunción fuera de ambos); **solape entre los dos polígonos: 0 km²**. Respaldo: Atlas (capital en Paraná; las trece provincias de 1853; «Buenos Aires se separó del resto de las provincias» en 1852).

**El Estado de Buenos Aires de OHM (317 953 km²) es la provincia actual.** Frente al polígono de la provincia de Buenos Aires de Georef/IGN (305 888 km²): **IoU 0,962**; solo en OHM hay **12 144 km²** (11 843 km² en la franja costera/estuario −62,79/−41,09/−56,60/−33,98); solo en Georef, 80 km². Su límite oeste es el **meridiano V (−63,38°)**, que fija la Ley 1532 en **1884**; **en 1852–61 la frontera con el territorio indígena era otra**. La relación 2854261 («Buenos Aires», 1861–1880) tiene la misma geometría.

**Cliopatria («State of Buenos Aires», 1857–59): 242 578 km².** Frente a la provincia actual: le faltan **71 582 km², de los cuales 62 550 km² están en el oeste/sudoeste** (−63,39/−39,73/−61,24/−34,39). Es decir: Cliopatria dibuja una **frontera efectiva** (más al este); OHM, la **provincia actual**. **Esto explica la discrepancia de ~30 % que 5E dejó sin resolver**: no es un error de cálculo sino dos conceptos distintos, y **ninguno es la jurisdicción legal de 1852–61**, que habría que reconstruir.

**La Confederación de OHM (1 843 256 km²)**: IoU 0,613 con el contorno actual (sin Antártida ni islas); **incluye 25 182 km² en las Malvinas** (−61,54/−52,45/−57,61/−50,94) y 58 192 km² del Chaco; le falta la mayor parte de la Patagonia. Las Malvinas estaban bajo administración británica desde 1833 (Atlas, sección sobre Malvinas y Cap. Kloster y Rayes). Es un polígono de **reclamo** presentado como jurisdicción.

**Decisión: RECHAZADO** como están. **Falta para un período «reclamo + jurisdicción»:** la definición legal de los territorios en 1853-54 (Constitución nacional y de Buenos Aires), el Pacto de San José de Flores (1859), la línea de fronteras de 1852–61 (sin fuente abierta defendible) y una decisión explícita sobre Patagonia y Malvinas (reclamo, no jurisdicción).

## 6. 1861–1880
**Argentina 1861–76 (2848675) y 1876–81 (2863121)** comparadas con el contorno actual sin Antártida ni islas (2 780 159 km²):
| | 1861–76 | 1876–81 |
|---|---|---|
| Área OHM | 2 161 209 km² | 2 103 089 km² |
| Solo en OHM | 97 972 km² | 40 014 km² |
| – de ellos, Malvinas | 25 182 km² | 25 182 km² |
| – de ellos, Chaco/Formosa (−61,67/−25,4/−57,15/−23,07) | 58 192 km² | (parte) |
| Solo en el contorno actual | 716 925 km² | 717 087 km² |
| – de ellos, Patagonia (−73,57/−52,4/−62,79/−38,97) | **627 626 km²** | 627 626 km² |
| – de ellos, Puna (−68,59/−26,91/−66,11/−22,09) | 66 866 km² | 66 866 km² |
| IoU | 0,717 | 0,732 |

Son polígonos ad hoc: **contorno actual menos la Patagonia y la Puna, más el Chaco y las Malvinas**. **No distinguen** entre reclamo, jurisdicción y control. Hay una verdad histórica en parte de lo que excluyen (la Puna de Atacama y la Patagonia estaban en disputa), pero no tiene respaldo en etiquetas. Cliopatria dibuja «Argentine Confederation» 1870–84 con IoU 0,72–0,87 respecto de OHM.

**Decisión: RECHAZADO.** Una reconstrucción posible partiría de la **Ley 28 (1862)** y de la 1532, con la técnica de 1884.

## 7. Cómo mejorar OHM (para reportar, no para corregir aquí)
1. Etiquetar el origen de las vías **sin `source`** (72–90 % de la longitud) y agregar `license` donde un dato derive de un recurso con otra licencia (IBGE, MINAM, Commons CC BY).
2. Separar **jurisdicción nominal / control / reclamo** en relaciones distintas, como ya hace con la Patagonia.
3. Quitar la arista 199859666 de las Provincias Unidas y la unión con el reclamo boliviano de 1825.
4. Corregir el Estado de Buenos Aires de 1852–61 (frontera) y las Malvinas en la Confederación y en Argentina 1861–81.
5. Citar leyes, tratados u obras académicas en `source`, no artículos de Wikipedia.

## 8. Lo que no se hizo
- No comparé las geometrías con HGIS de las Indias (licencia NC; no descargué sus datos).
- No verifiqué fechas de Entre Ríos, Tucumán, la Liga Federal ni las de 1811, 1815, 1820 y 1821 con fuentes primarias.
- No analicé los nodos con etiquetas (solo vías y relaciones).
- No incluí las relaciones de Brasil, Perú, Chile, Paraguay y Uruguay.
