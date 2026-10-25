# Fase 7T-B3 — Ampliación territorial: referencia de 1852 y evaluación de 1884

## Resultado y alcance

**El piloto local incorpora dos geometrías reales adicionales del IGN**, correspondientes a los nombres «Estado de Buenos Aires» y «Confederación Argentina» en su documento titulado 1852. Se ven sobre el mapa azul, reemplazan la referencia anterior de la misma serie y permanecen al recorrer acontecimientos y censos. No se incorporó una instantánea de 1884.

Se acreditaron proveedor, identidad de los registros y reproducción de sus formas; **no se acreditaron la fecha de cada borde, su vigencia jurídica ni control efectivo**. La representación es parcial y nominal, con `referenceOnly: true`, `quality: contextual`, `validity: null`, derechos pendientes y NO APROBADA. No es una cartografía histórica completa o autorizada para publicación. Las figuras tampoco delimitan presencia indígena ni convierten una reclamación en ocupación efectiva.

Estado inicial comprobado: rama `integracion-7-i2`, HEAD `248f7ff9ff910ae58d7837af91d870153a266c73`, árbol limpio. Se consultaron [7T-B1](../fase-7t-b1/INFORME-7T-B1.md), [7T-B2](../fase-7t-b2/INFORME-7T-B2.md), la investigación [6S](../ampliacion-concurso/6S-jurisdicciones-historicas/cronologia-jurisdicciones.csv), contratos y aislamiento existentes. No había `graphify-out/graph.json`; no se generó un índice.

## 1. Abrir y revisar la visualización

Se reutilizó el servidor permanente **http://127.0.0.1:5199/**. No se detuvo ni se reinició, ni se alteró `.env.local` o la configuración Vite.

- **Escena normal 1854–1858, sin inspector:** http://127.0.0.1:5199/#h=qc-estados — muestra el documento 1852 como referencia anterior, sin presumir que todos sus bordes eran vigentes en 1854.
- **Consulta documental del año 1852:** http://127.0.0.1:5199/?fechaTerritorial=1852#h=s11&e=h28-dos-organizaciones — muestra el documento del año, asociado a la separación de septiembre; no una instantánea de enero.
- **Censo 1869:** http://127.0.0.1:5199/#p=corte-1869 — conserva la referencia nominal 1852 y añade divisiones estadísticas, rotuladas separadamente.
- **Regreso a 1810:** http://127.0.0.1:5199/#h=s06&e=h04-mayo — recupera la referencia colonial de 1782, sin conservar las formas posteriores.

Pulsar **Vista general** permite ver juntas ambas organizaciones. Abrir «Jurisdicciones, fuente y limitaciones» muestra fuente IGN, respaldo contextual 6S, precisión y reservas. El inspector cambia únicamente la consulta cartográfica de investigación; la leyenda mantiene separadas su fecha y la del relato.

La ruta ya configurada sigue siendo `/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b2/preview.json`. Ahora contiene el piloto ampliado B3; su nombre se conservó para que el middleware existente lo lea sin reiniciar Vite. La base B2 original está archivada con su hash en `7t-b3/base-preview.json`. La copia canónica ampliada es `7t-b3/preview.json`, dentro de esa misma carpeta externa de investigación.

## 2. Entidades y segmentos de 1852

Fuente exacta: [servicio IGN/ANIDA](https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer), [polígonos 11](https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/11) y [límites 9](https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/9). Se conservaron metadatos, consultas completas y conteos: cuatro polígonos y doce segmentos. CRS declarado: EPSG:4326; acceso vectorial GeoJSON/JSON/PBF. Los polígonos solo aportan `OBJECTID` y `Detalle`; las líneas solo `OBJECTID`, sin fecha o función individual.

| Recurso | Decisión | Fundamento y límite |
|---|---|---|
| 11 / OBJECTID **2**, Estado de Buenos Aires | Incorporado como referencia nominal parcial | Nombre registrado y forma auténtica; no equiparar su extensión austral a administración/control efectivo. Su borde no tiene datación individual. |
| 11 / OBJECTID **4**, Confederación Argentina | Incorporado como referencia nominal parcial | Documento de la otra organización; sus extensiones, incluidas las orientales, no acreditan posesión o frontera internacional vigente. No aporta provincias interiores. |
| 11 / OBJECTID **1**, Estado de Buenos Aires | Excluido del piloto B3 | Otra extensión austral/insular con el mismo nombre. Alcance, fecha y relación con 11/2 pendientes; no incorporar todas las formas por identidad del rótulo. |
| 11 / OBJECTID **5**, Confederación Argentina | Excluido del piloto B3 | Polígono adicional en el nordeste/Chaco: relación con 11/4 y alcance temporal no acreditados. No inferir control estatal ni ausencia indígena. |
| 9 / OBJECTID **1–12** | Ningún segmento incorporado | Se inspeccionaron atributos y extensiones individualmente. No hay identificación semántica/temporal. El conjunto incluye líneas andinas, orientales, australes y un tramo meridiano; su título no demuestra que todos sean límites entre ambas organizaciones o de 1852. |

Las líneas dibujadas son **contornos de 11/2 y 11/4**, no una selección supuestamente verificada de la capa 9. No se agregaron límites provinciales, departamentos ni partidos políticos históricos. El subconjunto no constituye un contorno nacional completo; las exclusiones responden a incertidumbre documental, no a una certificación de que las entidades omitidas sean anacrónicas.

6S, registros **T28–T34**, documenta separación en septiembre de 1852 y cambios de 1853, 1854 y 1859–1860; fuentes **S41/S55/S56/S57**. S41 distingue ámbito declarado por la Constitución bonaerense de 1854 y territorio administrado. Esta evidencia permite contextualizar las dos organizaciones; **no fecha los contornos IGN ni convierte en geométrica la fecha de un acto político**. Se mantuvieron las reservas de las fuentes previas sin repetir toda su investigación.

## 3. Evaluación acotada de 1884

Se examinaron todos los registros de atributos de las capas [5](https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/5), [7](https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/7), [8](https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/8) y [4](https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer/4), más dos consultas de extensión por entidad. **No se descargaron geometrías completas de 1884.**

| Capa / registros | Hallazgo | Resultado |
|---|---|---|
| 5, 25 polígonos anunciados | Quince provincias/capital y diez territorios; los nombres no fechan sus contornos | No incorporados. |
| 5/16 y 7/1, Los Andes | La [ley 3906](https://www.argentina.gob.ar/normativa/nacional/ley-3906-285053), sancionada el 9/1/1900, denomina el territorio incorporado por la delimitación de 1899 | Anacronismo comprobado para el rótulo de corte 1884; excluido de ese corte. |
| 7, diez territorios | Misiones, La Pampa, Santa Cruz, Río Negro, Chubut, Formosa, Neuquén, Tierra del Fuego, Chaco y Los Andes | Fuera del piloto: falta cotejo de cada borde contra la organización de época. |
| 7/9, Tierra del Fuego | Su extensión individual llega a latitud −90; no es solo una isla. El atributo equivalente aparece en 5/24, cuya forma individual no se adquirió | No trasladar esa extensión a 1884 ni suponer igualdad geométrica entre capas. Deben separarse anexos, reclamaciones y fechas de delimitación. |
| 8, quince registros | Catorce provincias y Capital Federal; solo `FNA`, `Objeto`, `OBJECTID_1` | Ningún anacronismo nominal adicional establecido en esta fase; límites y revisiones no verificados. No se presenta esto como prueba de exactitud de 1884. |
| 4, 208 líneas | Solo identificador, sin nombre, tipo o fecha por segmento | No descargadas ni incorporadas; carecen de asignación temporal suficiente. |

La [ley 1532](https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923) es referencia oficial para organizar el cotejo, no una validación automática de estos vectores. La investigación anterior [1884-validacion.md](../cartografia-historica-3/1884-validacion.md) trataba geometrías OHM: sus resultados **no se transfieren a IGN**. No se acreditó un subconjunto geométrico de 1884 en esta intervención; no se afirma que sea imposible obtenerlo después.

[ENTIDADES.csv](ENTIDADES.csv) registra **274 decisiones** por identificador: cuatro polígonos y doce segmentos de 1852, cincuenta registros nominales de 1884 entre sus tres capas y 208 líneas. Hay dos inclusiones y 272 no incorporaciones; estos son registros de investigación, no unidades aprobadas o excluidas en 6P.

## 4. Continuidad, fechas e intervalos pendientes

Se reutilizaron sin modificar `createTerritorialProvider`, `useTerritory`, `TerritorialLayer` y `territorialPreviewPlugin`. El tercer snapshot usa la misma serie `jurisdicciones-nominales-parcial`: reemplaza la referencia previa y no acumula sus seis provincias interiores dentro de la Confederación.

| Consulta comprobada en Chrome | Formas seleccionadas | Lectura temporal |
|---|---|---|
| 1776 | Ninguna nueva | Sin geometría futura; se conserva la base/evidencia existente. |
| 1782 anual | Cinco intendencias, capa 18 | Documento del año; vigencia no acreditada. |
| 1810, 1820 y 1825 | Las mismas cinco | Referencia anterior 1782; no se anticipa la ventana provincial mixta. |
| 1852 anual | **Dos organizaciones, capa 11** | Documento del año, posterior a la secesión de septiembre; no acredita enero ni cada borde. |
| 1852-01-01 y 1852-09-11 | Seis provincias, capa 15 | Referencia anterior 1820–1825. La regla existente no anticipa una referencia anual a un día concreto. |
| Escena normal 1854–1858 | **Las dos organizaciones** | Referencia anterior 1852; fecha del relato independiente de la cartografía. |
| Censo 1869 | Las dos organizaciones + estadística 3B | Referencia anterior; no afirmar que la separación política continuaba en 1869. |
| Consultas 1880 y 1884 | Las dos organizaciones | **Referencia anterior 1852, no mapas de 1880/1884**. |

El acontecimiento normal de septiembre de 1852 conserva la referencia 1820–1825: este comportamiento conservador es deliberado; no se alteró su fecha ni se inventó una vigencia para cambiarlo. Para revisar el documento anual se usa el inspector explícito. No hay ningún período nuevo con vigencia geométrica certificada. Persisten los huecos de precisión anteriores y faltan contornos fechados para la reincorporación de Buenos Aires, la organización de 1862, 1880 y 1884.

Se mantiene la jerarquía existente: contornos nominales discontinuos, sin relleno que oculte la base física; departamentos censales más finos y discretos; referencia contemporánea rotulada como actual. El mapa conserva su base azul. No se inventó un límite nacional para destacar un trazo ni se reclasificó una geometría contextual como frontera verificada. La evidencia indígena/arqueológica existente no cambió.

## 5. Procedencia reproducible y evidencia visual

Carpeta externa persistente: `/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b3/`. Contiene originales 11/9, atributos y metadatos de evaluación, base B2, derivado ampliado, selección y capturas. No se copiaron geometrías ni imágenes al repositorio.

- [adquirir.py](adquirir.py): adquiere solo 11/9 completos; de 1884 obtiene atributos y dos extensiones. Rechaza salidas dentro del repositorio, respuestas truncadas, cambios de conteo y geometrías inesperadas en la evaluación de 1884.
- [preparar_piloto.py](preparar_piloto.py): verifica hashes de las adquisiciones, nombres/IDs seleccionados y hash de base B2; archiva la base, reutiliza el simplificador de B2 y prepara el catálogo externo. La activación es atómica y se detiene ante un cambio ajeno del archivo activo.
- [ADQUISICION.json](ADQUISICION.json): URLs exactas, fechas de adquisición de los archivos, tamaños y SHA-256; esas fechas **no son revisión histórica de la geometría**. No contiene formas.

Los dos polígonos suman **390.119 vértices originales** y **2.829 derivados**, mediante Douglas–Peucker de 0,005 grados, como B2. Se comprobó que los **102 anillos** mantienen su número y cierre y que los vértices derivados pertenecen a los originales. No se certificaron topología, costas o precisión histórica. Las once geometrías previas de B2 permanecen idénticas en el payload.

SHA-256 del original completo 11: `6a2618c5e346c3b24171285ea5f166c7d5a6b64f955998fe9c8f856c5a537512`.
SHA-256 del payload ampliado y activo: `437278156a6f77664c5c575af3e118878336eee37d7afd23a314e3bc9bc1a783`.

Capturas inspeccionadas visualmente, todas fuera de Git:

```text
/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b3/visual/
  1782.png
  1852.png          # inspector anual, acontecimiento de septiembre seleccionado
  1854-normal.png   # escena normal, sin inspector
  1869.png          # referencia política y detalle estadístico separados
  1880.png          # consulta de investigación; referencia anterior 1852
  1852-mobile.png
  resultados.json
```

[VALIDACION-NAVEGADOR.json](VALIDACION-NAVEGADOR.json) conserva URLs, IDs, leyendas, resultados y hashes de capturas sin imágenes ni coordenadas. No se utiliza una captura sintética como evidencia histórica.

Reproducción desde la raíz, con servidor ya disponible:

```sh
python3 -B research/fase-7t-b3/adquirir.py --out /home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b3
python3 -B research/fase-7t-b3/preparar_piloto.py --out /home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b3 --base /home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b2/preview.json --activate
cd frontend
SHOTS_DIR=/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b3/visual node scripts/e2e-fase7tb3.mjs
node scripts/check-territorial-isolation.mjs
```

La adquisición reutiliza caché. Una revisión remota nueva requiere otra carpeta y cotejar los resultados. La preparación exige el archivo B2 archivado exacto, no cualquier payload de nombres similares. No se crean servidores de desarrollo con estos scripts.

## 6. Validaciones e integridad editorial

| Comprobación ejecutada | Resultado |
|---|---|
| TypeScript | Correcto. |
| `fase7tb3.test.tsx` | 3/3: tercera referencia, ausencia de futuros, persistencia, regreso, enlaces, exclusiones y modo público; solo fixtures sintéticos. |
| Regresión B1/B2, preview, navegación y censos | 34/34; total **37 tests en seis suites**. Advertencias React `act` de la suite censal existente; ninguna aserción fallida. |
| Chrome real contra 5199 | **31 comprobaciones correctas**, once consultas de fecha, escena normal 1854, censo, salida a escena con el mismo corte, atrás/adelante, enlaces/recarga, móvil y cero errores JavaScript. |
| Archivos externos y transformación | Hashes de adquisiciones correctos; base B2 intacta; formas previas idénticas; activo idéntico al derivado; anillos/vértices cotejados. |
| Bibliografía | Cero errores de integridad del contrato. Esto no cierra derechos o documentación pendientes del catálogo. |
| `editorial:check` | Correcto, sin regenerar contenidos. |
| `publish check --json` | Salida **1 esperada: BLOQUEADO**. 295 unidades, cero aprobaciones. |
| Aislamiento técnico público | Sin coincidencias con endpoint, inspector, ruta externa o identificadores del piloto ampliado. Solicitudes al endpoint y `/@fs` devuelven HTML de fallback, **no geometrías**. |
| Datos y ledger frente a HEAD | Sin diferencias en `frontend/public` o `frontend/content`; se mantienen los hashes editoriales efectivos. Ledger SHA-256 idéntico: `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`. |

Hubo invocaciones de comprobación desde la raíz en vez de `frontend`; se corrigió el directorio y se ejecutaron las órdenes correspondientes. No se instalaron paquetes ni se cambiaron aserciones para ocultar fallos. No se ejecutó la batería general de E2E.

## 7. Derechos, build y límites pendientes

En los metadatos examinados `description` y `copyrightText` están vacíos y no se identifica revisión/metodología temporal ni licencia vectorial explícita. **Eso no concede permiso de adaptación o redistribución.** No se trasladan licencias de publicaciones ilustradas ANIDA a los vectores, no se descargan mapas ND para modificarlos y una consulta prevista o enviada no se presenta como autorización recibida.

El middleware, proveedor y renderer conservan sus cierres de modo público. La única modificación del script de aislamiento amplía los identificadores que busca; no flexibiliza ningún validador. Se probó una compilación técnica con **staging vacío**, en carpeta temporal, y se cerró solo su propio preview efímero. Esto no equivale a generar una entrega editorial aprobada. El resultado tenía únicamente HTML, JS, CSS y fuentes, sin archivos GeoJSON; cero filtraciones detectadas y sin acceso al archivo local de investigación. No se escribió en `public/` o `dist/` del proyecto, ni se desplegó el piloto.

La publicación real continúa bloqueada por ledger vacío, `component:censos` obligatorio sin aprobar, ausencia de escena aprobada y falta de `declaracionPublica`. Las geometrías nuevas son investigación externa, no nuevas aprobaciones 6P ni recursos automáticamente publicables. Antes de promoverlas deben integrarse expresamente sus fuentes, derechos, archivos y unidades al contrato editorial, con revisión individual del autor.

## 8. Siguiente corte recomendado y cierre

**Siguiente conjunto acotado: un subconjunto de territorios nacionales de 1884 cotejado entidad por entidad contra la ley 1532 y cartografía de época**, comenzando por un territorio cuya delimitación pueda acreditarse; excluir Los Andes y mantener Tierra del Fuego pendiente de separar anexos/fechas. Resolver primero la metodología y derechos con IGN; no sustituir la falta de delimitación por polígonos actuales ni transferir el cotejo OHM a IGN. En paralelo documental, falta precisar los bordes de 1852 y su tratamiento tras 1859–1862 antes de certificarlos para un intervalo.

Se entrega una etapa real adicional de **investigación local**, continuidad comprobada y evaluación limitada de 1884. No se modificaron escenas, cronología, capas indígenas, cifras, geometrías censales, fuentes existentes, validadores o `content/aprobaciones.json`. No hubo push, merge, despliegue ni worktrees nuevos. La fase termina aquí.
