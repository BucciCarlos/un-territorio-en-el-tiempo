# Fase 7T-B2 — Primera visualización real de jurisdicciones históricas

## Resultado

**Hay geometrías auténticas del IGN visibles sobre el mapa azul en desarrollo local.** Se cargan cinco intendencias de la capa 18 y seis provincias de la capa 15. No son fixtures y no se dibujaron fronteras nuevas para completar huecos. Los originales, el derivado visual y las capturas permanecen fuera del repositorio y del paquete publicable. Todo aparece como **NO APROBADO**, referencia documental y vigencia no acreditada.

No es una reconstrucción territorial completa ni una certificación de que cada borde corresponde a 1782 o 1820. Se comprobó la identidad de las entidades seleccionadas, se excluyeron anacronismos conocidos y se conserva explícitamente la incertidumbre geométrica. El carácter oficial del proveedor no sustituye revisión histórica, derechos ni aprobación del autor.

Estado inicial: `integracion-7-i2`, HEAD `c9bb1d50edc6b74dcba977d7d14f4accd6bbb43f`, árbol Git limpio. Se consultaron 7T-B1, 7T-A conversacional, 6S, contratos temporales y protección 6P.

## 1. Cómo abrirlo ahora

Servidor existente: **http://127.0.0.1:5199/**. No se ejecutaron comandos para detener ni reiniciar su proceso. Vite aplicó los cambios de código/configuración local por su mecanismo de recarga. No se abrió un segundo servidor de desarrollo.

- Referencia colonial de 1782: http://127.0.0.1:5199/#h=qc-intendencias
- Continuidad en un acontecimiento de 1810: http://127.0.0.1:5199/#h=s06&e=h04-mayo
- Referencia provincial anterior al acontecimiento de 1852: http://127.0.0.1:5199/#h=s11&e=h28-dos-organizaciones
- Censo de 1869 con organización política independiente: http://127.0.0.1:5199/#p=corte-1869

Para ver juntas las provincias se puede pulsar **Vista general**, el control existente del mapa. La cámara de una ficha puede estar centrada en una ciudad; eso no elimina los polígonos de la capa.

Configuración privada: `frontend/.env.local`, ignorada por Git, contiene únicamente la nueva variable del piloto, que apunta a:

```text
/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b2/preview.json
```

No hay GeoJSON reales dentro del repositorio. La carpeta externa conserva originales, metadatos de consulta, selección, resumen de hashes, derivado y capturas. La copia inicial de trabajo en `/tmp/un-territorio-7t-b2` también queda fuera del paquete. El visor utiliza la ubicación persistente, no depende de que sobreviva `/tmp`.

## 2. Capas adquiridas y selección individual

Servicio: https://ide.ign.gob.ar/geoservicios/rest/services/ANIDA/argymundo_formterrit/MapServer

| Capa | Inspección/adquisición local | Selección dibujada |
|---|---|---|
| 18, Virreinato «1782» | Los 13 polígonos, metadatos y conteo del servidor | OBJECTID **1, 7, 8, 9, 12**: Buenos Aires, Potosí, Charcas, Paraguay y La Paz, todas como intendencias de referencia nominal |
| 17, límites «1782» | Metadatos, conteo **2.667** y una muestra geométrica de un registro | Ningún segmento: solo OBJECTID, sin identificación funcional/temporal suficiente; no se equipara el conjunto a una frontera nacional |
| 15, Provincias Unidas «1820» | Los 24 polígonos, metadatos y conteo | OBJECTID **3, 4, 7, 8, 9, 10**: Mendoza, San Luis, Córdoba, San Juan, La Rioja y Santiago del Estero |
| 14, límites «1820» | Los 31 registros geométricos y sus atributos | Ningún segmento: mezcla frontera con territorios indígenas y límites interprovinciales expresamente rotulados **1820–1825**, sin fechas individuales |

Las líneas visibles proceden de los **contornos de los polígonos originales seleccionados**, con simplificación visual declarada. No son un trazado inventado ni una selección atribuida falsamente a las capas 17/14. Tampoco hay departamentos/partidos históricos nuevos ni un contorno nacional colonial completo. Los trazos menores del censo conservan exclusivamente su significado estadístico.

La tabla completa de los **37 polígonos examinados**, con sus 11 inclusiones y 26 exclusiones, más las decisiones sobre las dos capas lineales, está en [ENTIDADES.csv](ENTIDADES.csv). Los identificadores remotos no se seleccionan ciegamente: el script comprueba también sus nombres y el inventario esperado, y se detiene si cambian.

## 3. Qué se excluyó y por qué

- Capa 18: Córdoba del Tucumán, Salta del Tucumán y Cochabamba quedan fuera del subconjunto de 1782 por la reorganización de 1783. El resto de las exclusiones son de alcance/dependencia pendiente o contexto externo, no se presentan todas como anacronismos probados.
- Capa 15: se excluyen las dos entidades de Buenos Aires anotadas **1823**, Catamarca —autonomía de **1821**— y Cisplatina por su cronología posterior/en disputa. Tucumán, Salta y la República de Entre Ríos tienen cambios y deslindes pendientes; no se asumieron continuidades geométricas.
- Gran Chaco no se convirtió en un polígono étnico ni en representación exhaustiva de presencia indígena. Se mantienen las evidencias indígenas/arqueológicas existentes.
- No se adquirieron capas de 1825, 1852, 1884, 1943 ni 1955.

Respaldo interno: 6S `cronologia-jurisdicciones.csv`, T09/T10 para 1782/1783 y T18–T25 para las autonomías de 1820/1821; fuentes S20/S21 y S29–S39. Estas fuentes documentan entidades y acontecimientos; **no validan automáticamente los contornos IGN**. Las geometrías conservan `validity: null`, `quality: contextual` y licencia pendiente.

## 4. Método y límites de la transformación visual

Los GeoJSON originales se conservaron completos y con SHA-256. El subconjunto colonial original tiene **820.646 vértices**, de ellos 815.483 en Buenos Aires; el subconjunto provincial tiene **5.426**. Para evitar cargar decenas de megabytes en el SVG se produjo un derivado mediante Douglas–Peucker, tolerancia angular **0,005 grados**: **50.497** y **312** vértices, respectivamente.

El algoritmo selecciona vértices existentes, conserva las entidades, polígonos/anillos y su cierre; no fusiona territorios, agrega fronteras ni usa límites actuales como reemplazo. Los anillos que quedarían con menos de cuatro posiciones se mantienen originales. La tolerancia es una generalización visual en coordenadas geográficas, **no un error histórico certificado en metros**. No se certificó topología ni hidrografía de época; los originales permiten cotejo posterior. D3 conserva además la preparación de dibujo de 7T-B1 sin modificar los archivos externos originales.

[ADQUISICION.json](ADQUISICION.json) registra URLs exactas, tamaños, fecha de adquisición del archivo, revisión local y SHA-256 de los originales/derivado. No contiene coordenadas ni formas. El script reproducible es `preparar_piloto.py`, estándar de Python, sin dependencias adicionales; rechaza salidas dentro del repositorio.

## 5. Continuidad temporal y reservas

Se extendió el proveedor existente de 7T-B1, sin otro motor, con `referenceOnly`. Esta modalidad acepta representaciones contextuales documentales de jurisdicción nominal, **nunca control efectivo**, y no les fabrica una vigencia. No se alteraron los validadores existentes ni se reclasificaron estas geometrías como `verified`.

Una referencia anual 1782 puede mostrarse al consultar el año completo 1782, como documento del año. No se anticipa por ello a un día concreto de ese año ni a 1781. Los cortes respaldados de 7T-B1 conservan su regla estricta. La ventana provincial **1820–1825 es una decisión conservadora de presentación**, informada por los atributos de la capa lineal; no acredita que cada polígono de la capa 15 sea de 1825 ni establece una vigencia jurídica. Se pospone su utilización hasta después de la ventana completa: desde 1826.

| Fecha consultada en navegador | Resultado |
|---|---|
| 1776, antes de 1782 | Sin polígonos históricos nuevos; ninguna geometría futura |
| 1782, precisión anual | Cinco intendencias; «Referencia documental del año; vigencia no acreditada» |
| 1810 | Las mismas cinco; referencia anterior fechada 1782 |
| 1820 | Conserva la referencia colonial; no anticipa las formas provinciales de ventana mixta |
| 1825 | Conserva la referencia colonial; no presume un momento exacto dentro de 1825 |
| 1852 | Seis provincias de la referencia anterior 1820–1825; **no mapa de 1852** |
| 1869 | Las seis provincias como referencia anterior y, separadamente, divisiones censales 3B |

Por tanto, **ninguna fecha de este piloto tiene vigencia geométrica certificada**. Hay documentación nominal y reproducción contextual real. Siguen faltando geometrías homogéneas para 1783/1784, 1810, 1820 exacto, 1825 exacto y las fechas posteriores. La continuidad visual no resuelve esa falta documental.

Para verificar fechas sin hito propio se incorporó un inspector exclusivamente dev: `?fechaTerritorial=1825#h=s10`. La leyenda distingue **Fecha del relato** y **Consulta de investigación**; no refecha escenas ni mueve el marcador narrativo. No está en el build público. Las pruebas normales de navegación se hicieron también **sin ese parámetro**, usando acontecimiento, clic en censo e historial real del navegador.

## 6. Visualización y evidencia local

Se conservó mapa azul, base física, línea principal de referencia contemporánea claramente identificada y capas indígenas. Las jurisdicciones documentales se dibujan sin relleno, con línea discontinua y nombres del recurso; la estadística censal queda más fina. No se dibuja un límite principal colonial no acreditado. El nivel de límite histórico principal de 7T-B1 continúa disponible para recursos futuros con evidencia suficiente.

La leyenda mantiene fechas y NO APROBADA visibles; nombres completos, fuente, precisión y reservas se abren en «Jurisdicciones, fuente y limitaciones». Las capturas reales se inspeccionaron visualmente en escritorio y móvil; no se guardaron en Git por los derechos pendientes de las formas representadas.

Carpeta de evidencia:

```text
/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b2/visual/
  1782.png
  1852.png       # referencia anterior, consulta de investigación 1852
  1869.png
  1782-mobile.png
  resultados.json
```

[VALIDACION-NAVEGADOR.json](VALIDACION-NAVEGADOR.json) conserva las mediciones, URLs, estados, IDs exactos y hashes de las capturas, sin imágenes ni coordenadas. Se verificó el conjunto exacto de IDs de las siete consultas contra las mediciones del navegador.

## 7. Pruebas

| Comprobación | Resultado |
|---|---|
| TypeScript | Correcto |
| `fase7tb2.test.tsx` | 5/5: modalidad documental, año sin precisión falsa, ventana mixta, prohibición de control efectivo y nombres/leyenda |
| `fase7tb1.test.tsx` | 11/11 |
| `territorial-preview.test.ts` | 2/2 |
| `temporal-navigation.test.ts` | 8/8 |
| `fase7tc.test.tsx` | 8/8 |
| `temporal.test.ts` | 47/47 |
| `fase7dm1.test.tsx` | 8/8; conserva unidades, avisos y paleta censal |
| Chrome real sobre 5199 | **20 comprobaciones correctas**, siete fechas, IDs, continuidad SPA, historial atrás/adelante, enlaces/recarga, móvil 390 px y cero errores JavaScript |
| Bibliografía / editorial | Cero problemas de contrato bibliográfico; `editorial:check` correcto |
| Aislamiento público | Compilación técnica y solicitudes de rutas: sin geometrías ni acceso al archivo externo |

Total: **89 tests en siete suites**, además de las 20 comprobaciones en navegador. Se corrigió una errata de asignación en la preparación de un test nuevo; no se cambiaron sus aserciones para ocultar un fallo. Una suite existente de cronología emitió el aviso React sobre `act`; los casos terminaron correctos. No se repitió la batería general de E2E.

Reproducción, desde la raíz salvo lo indicado:

```sh
python3 research/fase-7t-b2/preparar_piloto.py --out /home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b2
# Con el servidor permanente ya disponible:
cd frontend
SHOTS_DIR=/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-b2/visual node scripts/e2e-fase7tb2.mjs
node scripts/check-territorial-isolation.mjs
```

El primer comando reutiliza adquisiciones locales existentes para no repetir descargas. Una revisión remota nueva requiere otra carpeta de salida y cotejar los hashes/inventario. Los scripts no aprueban ni despliegan datos.

## 8. Derechos y aislamiento público

La licencia vectorial IGN sigue sin acreditarse. No se trasladó la licencia NC-ND de publicaciones ilustradas a estos vectores, no se descargaron mapas ilustrados para modificarlos y no se interpreta acceso público como permiso de redistribución.

Se reutilizó `territorialPreviewPlugin`: solo Vite dev, archivo externo absoluto, sin rutas arbitrarias, respuesta sin caché. Se agregó lectura de la variable desde `.env.local` para activar el servidor existente sin reemplazarlo. La configuración ignora el piloto durante builds y tests; el proveedor, hook y renderer mantienen sus guardas públicas.

El script de aislamiento genera únicamente una **compilación técnica con staging vacío**, no una entrega editorial aprobada. La salida no contiene GeoJSON, IDs de los recursos locales, ruta privada, endpoint de investigación ni inspector de fecha. Un preview de producción temporal propio respondió HTML de fallback a las rutas de investigación y `/@fs/...`, **sin GeoJSON**; HTTP 200 no se interpretó como acceso al recurso. Se cerró exclusivamente ese servidor temporal de prueba, sin intervenir 5199. Ver [AISLAMIENTO-PUBLICO.json](AISLAMIENTO-PUBLICO.json).

No se incorporaron geometrías a `frontend/public`, `dist`, Git ni Netlify. Los metadatos propios versionados no contienen coordenadas. No se modificaron escenas, cronología, cifras, geometrías censales, fuentes existentes, validadores ni ledger. Se conservan **295 unidades y cero aprobaciones**; los hashes editoriales de datos no cambiaron. La publicación real continúa bloqueada por ledger vacío, componente censal obligatorio sin aprobar, ausencia de escena aprobada y falta de declaración pública.

## 9. Próximo conjunto recomendado

Cerrar primero con IGN condiciones de adaptación/redistribución, atribución, metodología y fecha por entidad. Después completar **Córdoba y Salta del Tucumán en la reorganización de 1783**, con evidencia de sus límites y no solo de su existencia. Para el primer conjunto provincial, resolver las geometrías de Cuyo y sus fechas específicas antes de promover una instantánea de 1820. Mantener ambos como documentos hasta esa resolución. Esta fase no investigó ni incorporó nuevos cortes de 1852 en adelante.

Se entrega una visualización real de investigación y continuidad comprobada, con cobertura parcial y límites explícitos; no una cartografía histórica completa ni autorizada para publicación. No se hizo push, merge ni despliegue.
