# E18 — Integración histórica, narrativa cartográfica y preparación de producción

Fecha: 2026-10-29. Agente principal: Claude Opus 5.5 (arquitectura, reparto, integración, derechos, QA y verificación). Subagentes:
- H: integración E16, Sonnet;
- M: cartografía y capas temporales, Opus;
- P: producción y experiencia pública, Sonnet.

**Sin commits, push ni despliegue. Sin aprobaciones registradas. Las seis retenciones siguen intactas. Se conservan las 303 unidades.** `content/aprobaciones.json` sin cambios (md5 `fd03b872…`, `sin_aprobaciones`, `declaracionPublica` vacía). Servidor 5199 sin tocar; los servidores propios (4301, 4321, 4331) quedaron cerrados.

> Documento interno de proceso. `research/` no llega al paquete compilado: 0 coincidencias de `research/e1x` en el build.

Informes de detalle: [`AGENTE-H.md`](AGENTE-H.md), [`AGENTE-M.md`](AGENTE-M.md), [`AGENTE-P.md`](AGENTE-P.md).

## 1. Estado inicial

- **Rama y HEAD:** `integracion-7-i2`, HEAD `0b2f96b`. 106 entradas sin commit (E15-I y E17), listadas en `evidencia/estado-git-inicial.txt`.
- **Respaldos:** el de E17 (`/home/bucci/respaldos/e17-20261029-004441/`) se conservó intacto. Nuevo punto de recuperación verificado: `/home/bucci/respaldos/e18-20261029-062316/`. Contiene árbol completo, parche, archivos sin seguimiento y sumas. Se restauró en un directorio temporal: el `git status` y el parche resultaron idénticos.
- **Base de hashes:** `evidencia/unidades-inicial.json` (303 unidades).
- **Interrupciones:** la sesión se cortó dos veces (vencimiento de sesión y límite de uso). Los subagentes se reanudaron desde su transcripción, sin reiniciar el trabajo.

## 2. Informes E16 incorporados

Ver [`../e16/INDICE.md`](../e16/INDICE.md). Los cuatro archivos «Pasted text*.txt» de la raíz se identificaron por su contenido y se movieron sin editarlos:

| Informe | Ubicación |
|---|---|
| E16-D1 (Barco I–III y Santiago) | `research/e16/E16-D1-barco-santiago.md` |
| E16-D2 (fundaciones, actores, autonomías) | `research/e16/E16-D2-fundaciones-actores-autonomias.md` |
| E16-D3 (expansión, leyes, retenciones) | `research/e16/E16-D3-expansion-leyes-retenciones.md` |
| E16-D4 (Malvinas y transición) | `research/e16/E16-D4-malvinas-transicion.md` |

**No localizados:** E16-C, E16-V y E16-B1/B2/B3. **B16** (intendencias 1782–1784) no figura en ningún informe: queda bloqueado y no se reconstruyó.

## 3. Agentes y responsabilidades (propiedad exclusiva de escritura)

| Agente | Escritura |
|---|---|
| H (Sonnet) | Datos de origen en `research/ampliacion-concurso/**` y `research/contenido-editorial/**`; `content/localizaciones.base.json`; `scripts/lib/history.mjs` (+ `.d.mts`); `src/bibliography/identities.mjs`; generadores narrativos; pruebas `e18-historia-*` y pruebas que fijaban datos anteriores |
| M (Opus) | `src/map/**`, `src/temporal/**`, `src/story/StoryMap.tsx`, `src/story/Story.tsx`, `src/story/mapa/**`, `src/styles/mapa-historico.css`, `src/domain/territorios.ts`; nuevos `content/territorios-historicos.base.json`, `scripts/build-territorios-historicos.mjs` y `public/data/territorios/`; dos scripts en `package.json`; pruebas `e18-mapa-*` |
| P (Sonnet) | `src/story/**` (salvo lo de M), `src/components/**`, `src/styles/story.css`, `scripts/check-public-texts.mjs`; pruebas `e18-publico-*` |
| Principal | Reubicación e índice E16, respaldo, derechos, acceso a «Sobre este atlas» en la barra superior (`Story.tsx`, una vez terminado M), huellas protegidas (`estados-tiempos.test.ts`), ajuste preciso de `fase6h`, regeneración de expedientes y revisión, verificación final |

## 4. Correcciones históricas integradas (H)

El detalle con «antes → después» está en `AGENTE-H.md`; el script reproducible es `research/e18/aplicar-e16.mjs`, con `--check`.

- **D1: cuatro lugares.**
  - Se quitaron las afirmaciones no acreditadas: el 29-VI-1550 presentado como «acreditado», «San Carlos/Angastaco» atribuido a Levillier y Fortuny, Tolombón sin fuente, «borraron la traza» y «mayo de 1553».
  - Fichas verificadas de Fortuny (1966), Christensen (vía Castiglione) y Castiglione, con la **edición 2012** corregida; además Igareta, Carmignani, Lorandi/Boixadós y Vezzosi/Gómez.
  - **Barco II y III dejan de tener problemas técnicos.**
- **D2: actores y fundaciones.**
  - Las 12 listas aprobadas, en una tabla explícita `ACTORES_6S` con fundamento por acontecimiento, sin reintroducir la propagación de autoridades.
  - Examen de los otros 15:
    - 13 reciben actores con respaldo (origen marcado `E18`, **a confirmar por el autor**; T31, T32 y T34 son los más discutibles);
    - T05 queda vacío (evidencia insuficiente según D2);
    - T37 queda vacío (sin respaldo contemporáneo).
  - Reservas prudentes en fundaciones y autonomías, y en la escena `qc-tucuman`.
  - Prueba nueva contra actores anacrónicos.
- **D3.**
  - `s13.map.evidence` corregido: 1878 es la consulta representativa, no un corte de 1884.
  - Localizadores por página en `h32`.
  - Redacciones nuevas de las leyes 947, 14.037 y 23.775 como fichas propuestas, **que siguen retenidas**.
  - Localizadores de T31 y T34.
  - Relación entre la Ley 14.408 y el Decreto-ley 2.191/1957.
- **D4:** `d1973` (Res. 3160), `h1831` (*Lexington*), `h1833-16` (*Sarandí*), `p1982` (pérdidas) y `p1983` (multicausal, en `s20` desde E17, **sigue retenido**).
- **Identidades bibliográficas:** Moreno 2017 y Navarro Floria unificados; identidades propias para los alias nuevos de E15-I; sin códigos inventados.

**Pendientes de H para el autor:**
- El `lead`/`expand` mínimo de `s13`: D3 pide la distinción entre foco y consecuencias, pero no trae texto.
- La fecha de Sancti Spíritu (`history.start` 1527-05) sigue atada a `estados-tiempos.base.json`.
- El juramento del 21-X-1860 en T34 no está acreditado por D3.

## 5. Narrativa cartográfica (M)

### 5.1 Silueta de la Argentina actual (§9)
**Causa:** la base 7T-E dejó sin relleno el contorno de referencia, y lo único que teñía el país era la atribución censal, que solo se dibuja desde 1862 (`estados.json › alcance.desde`).

**Corrección:** una capa propia, siempre visible desde la primera escena, de solo tinte, sin trazo de frontera, con costas y ríos encima. Es independiente de «Mostrar límites actuales», de los estados y del tono de la escena. La leyenda dice «Territorio argentino actual — referencia geográfica, no frontera de la época».

### 5.2 Arquitectura de capas (§6)
1. Referencia: océanos, silueta, contorno, costas y ríos.
2. Organizaciones de época.
3. Asentamientos persistentes.
4. Acontecimientos: encima, con foco y atenuación.
5. Vínculos esquemáticos.

Lo dibujado depende solo de la selección (escena, acontecimiento, corte, epílogo): avanzar, retroceder, saltar de fecha, entrar en un corte o recorrer Malvinas dan siempre el mismo mapa.

### 5.3 Representaciones nuevas y su evidencia (§5)
Todo el material está en `content/territorios-historicos.base.json`, con vigencia, tipo, fuente, certeza y advertencia en cada registro.
- **Generador:** `npm run territorios` / `territorios:check`. Rechaza años distintos del dato citado, puntos inexistentes, sedes distintas, entidades sin decisión y polígonos o itinerarios.
- **Contrato:** `src/domain/territorios.ts`. Rechaza geometrías sin fuente y aproximaciones marcadas como exactas.

| Grado | Qué | Cuántos |
|---|---|---|
| A (documentado/reconstruido) | Jurisdicciones censales y estados desde 1862, ya existentes | sin cambios |
| C (sede documentada, sin límites) | Entidades 6S con halo y rótulo en su sede, solo durante su vigencia, sin polígonos | 23; las otras 24 sin sede ubicable se nombran en la leyenda completa |
| Vínculos | Red del Tucumán (Santiago «Madre de Ciudades», advirtiendo que la red no prueba el origen de cada expedición), 2 traslados, 8 separaciones o cambios de dependencia, todos sin itinerario | 11 |

No se creó **ningún** polígono histórico, envolvente ni Voronoi.

Santiago «Madre de Ciudades»:
- la imagen del CCB se usó solo como referencia conceptual; no está en el repositorio;
- se incluyen solo las relaciones ya registradas en `history.connections`;
- el debate de 1553 sigue intacto.

### 5.4 Persistencia de asentamientos (§10)
Hay 14 ciudades con punto ya registrado; no se añadió **ninguna coordenada nueva**.
- Aparecen desde su fundación y no antes.
- Traslados con cambio de punto: Santa Fe de Cayastá al sitio actual (1651–1660) e Ibatín a La Toma (1685).
- Sancti Spíritu desaparece después de 1529; antes, s04 y s05 la seguían mostrando.
- El Barco I, II y III solo aparecen atenuados dentro de su secuencia.
- Una batalla se dibuja encima del contexto, sin reemplazarlo.
- La densidad se controla por prioridad, sin borrar datos.

### 5.5 Cobertura por período (sin presentar como completo lo parcial)

| Período | Resultado |
|---|---|
| Precolonial | Silueta + capa indígena existente; nada político (correcto) |
| 1516–1549 | Silueta; Sancti Spíritu 1527–1529. **Parcial:** Perú, Chile, Río de la Plata, Paraguay y las concesiones no tienen sede ubicable; solo se nombran |
| 1550–1553 | Secuencia del Barco atenuada; Santiago por la capa de localizaciones |
| 1561–1700 | Ciudades persistentes, red del Tucumán y traslados; Gobernación del Río de la Plata desde 1617. **Parcial:** la sede de la Gobernación del Tucumán no tiene inicio registrado y solo se muestra donde la escena la nombra |
| 1776–1815 | Virreinato (solo donde se lo nombra), intendencias, provincias de la Revolución y separaciones |
| 1820–1861 | Provincias autónomas en sus sedes; Estado de Buenos Aires 1852–1860. **Parcial:** Entre Ríos, San Luis, La Rioja, Catamarca y la Confederación no tienen punto, así que se nombran sin dibujarse |
| 1862–1994 | Grado A existente cuando el resolutor lo admite, más ciudades. En fechas inciertas (s14, s16): silueta + ciudades |

**Faltan puntos con procedencia** para La Rioja, Catamarca, San Luis, Paraná, Concepción del Uruguay, Asunción, Potosí, Lima y Santiago de Chile. Es la principal limitación para completar 1561–1861. **Pendiente a confirmar:** Buenos Aires 1580 se dibuja con el punto de la ciudad actual.

### 5.6 Publicación de las capas nuevas
El archivo `territorios/historicos.json` **no viaja** a la edición pública. Allí hoy solo se ve la silueta (que es parte de la base). Para publicar organizaciones, ciudades y vínculos hace falta:
- declarar un componente aprobable (`component:territorios-historicos`) en `publication.mjs`;
- declarar `files.territorios` en el manifiesto;
- decidir qué mostrar cuando un acontecimiento citado no está aprobado.

No se tocó `publication.mjs`, para no alterar la compuerta sin decisión.

## 6. Producción y experiencia pública (P)

- **«Sobre este atlas»:** texto literal aprobado en `src/story/sobreEsteAtlas.ts`, con una prueba de coincidencia literal. Es un diálogo accesible: foco atrapado, Escape, devuelve el foco, resto de la interfaz inerte. Se abre desde la portada, el pie del cajón, el epílogo y, en escritorio, la barra superior (este último acceso lo añadió el principal).
  - **`declaracionPublica` en `aprobaciones.json` no se escribió:** es el registro del autor y queda para él, con este mismo texto.
- **Previsualización pública completa:** se hizo en una carpeta temporal, con un registro sintético que intentó aprobar las 303 unidades. La compuerta rechazó 10:
  - las 6 retenciones;
  - Barco II y III, porque P corrió antes de que terminara H;
  - `component:jurisdicciones` y `component:estados`.

  Se compiló con `publish.mjs build` real y pasó el inspector. Se recorrieron las 64 estaciones en escritorio, 390×844 y 360×640, con todos los paneles: sin errores de consola.
  - Interfaz: **0** textos internos tras corregir, con guardas de compilación y no con CSS. Afectaba al panel «Qué no se muestra», a «paquete 3B», a los localizadores «Candidato heredado 6C» y a las lecturas con fase interna, entre otros.
  - Retenidos en lo público: **0** (21/21 comprobaciones).
  - Quedan **293 apariciones en campos de datos** (detalle en `AGENTE-P.md` §2b):
    - `map.evidence` «según 6I» en 28 escenas;
    - `reservas` con instrucciones al equipo;
    - fechas del tipo «día en revisión»;
    - «consultado en E16-D1»;
    - en `src/bibliography/**`, ids de unidades en «Usos».

    Corregirlos cambia hashes y textos de unidades, así que queda para una pasada de datos acordada con el autor.
- **`check-public-texts.mjs` ampliado:** detecta patrones de interfaz, datos (con la ruta del campo) y retenidos, sin falsos positivos sobre advertencias legítimas. No se conectó a `publish:check`.
- **Móvil (390, 360 y 740×360):**
  - cero controles tapados;
  - el diálogo cabe en pantalla;
  - se corrigió el epílogo en pantallas apaisadas bajas.

En la **vista de revisión** (la del puerto 5199) siguen, a propósito y rotulados, «Vista local de revisión · contenido provisional» y las insignias de estado: es la modalidad interna. En lo público no aparecen.

## 7. Derechos y catálogos

- Los cinco registros adicionales de E17 (`periods.base.json`: `corte-1869`…`corte-1960`) son textos propios: título y nota de cobertura. CC BY 4.0 es correcto, y su nota ya separa la licencia CC BY 2.5 AR de la geometría.
- **Clase D, CONICET (11 registros): sigue bloqueada.** E16-C no está y el contrato exige `decision {por, fecha}`; esa fecha no consta en ningún documento y no se inventó.
- **Revisiones `validation: pending` (11):** sin cambios y veraces. Cada una necesita la firma individual del autor; no se asignó revisor, fecha ni `validated`.
- **Fotos:** Macha (CC BY-SA 3.0) y réplica de los Andes (CC BY 2.5), con créditos intactos.
- Incidencias de derechos: 20, igual que al cierre de E17.

## 8. Inventario y hashes

- **Unidades:** 303 → 303, 303 ids únicos, ni altas ni bajas.
- **Estados técnicos:** aprobables con reconocimientos 270 → 272, aprobables 21, excluidas 6, con problemas 6 → 4. Las cuatro restantes son componentes de derechos: `censos`, `limites-actuales`, `jurisdicciones` y `estados`.
- **Hashes que cambian: 53**, todos por la integración E16 (H). Lista con antes y después en `evidencia/hashes-cambiados.json`:
  - `scene:qc-tucuman` y `scene:s13` (D2/D3);
  - 3 `event:ret:*` (fichas propuestas D3, siguen retenidas);
  - `5D:pacto-flores-1859` (fuentes compartidas: identidad Moreno 2017) y `5D:ley-14408-1955` (relación con el Decreto-ley 2.191/1957, D3);
  - `6C`: `sancti-spiritu-1527`, `santa-fe-1573`, `mendoza-1561`, `jujuy-1593`, `buenos-aires-1580`, `virreinato-1776` (D2);
  - `6D:h32-conquista` (D3);
  - `6E`: `d1973`, `h1831`, `h1833-16`, `p1982`, `p1983` (D4);
  - `6R`: `gobernacion-tucuman-1563`, `la-rioja-1591`, `santa-fe-old-to-current` (D2);
  - `6S` ×26 (actores D2 y examen propio, localizadores T31/T34);
  - 4 lugares (D1);
  - `component:estados`, por efecto indirecto de las fuentes y actores que usa.
- Los cambios de mapa y de interfaz no alteran el contenido hasheado. Las capas nuevas no son unidades (§5.6).

## 9. Pruebas y controles

| Comprobación | Resultado |
|---|---|
| Suite completa (`npx vitest run --max-workers=4 --min-workers=1`) | **65/65 archivos, 1693/1693** (línea base E17: 1581); 163 s |
| `typecheck` | 0 |
| `:check` de provincias, jurisdicciones, estados, estados:tiempos, geobase, events, editorial, narrative, resources, corrections, lugares, **territorios** | todos 0 |
| `sync:check` (`ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b`) | 0 |
| `research/e10/generar-expediente.mjs --check` · `aplicar-e16.mjs --check` | 0 |
| `check-bibliography.mjs` | 0 errores |
| Compilación ordinaria (`vite build`, a un directorio aislado) | OK |
| `e2e-publicacion.mjs` (registro sintético, carpeta temporal) | **31/31** |
| Previsualización pública completa (P) | interfaz 0 textos internos, retenidos 0 |
| `publish:check` | **BLOQUEADA (código 1), como corresponde** |

**Pruebas nuevas:**
- `e18-historia-actores` (7) y `e18-historia-contenido` (18);
- `e18-mapa-territorios` (15) y `e18-mapa-ui` (8);
- `e18-publico-sobre` y `e18-publico-textos`.

**Pruebas actualizadas**, todas porque fijaban el estado anterior y sin debilitarlas:
- `e17-b-actores`, `fase7fb`, `fase7pb`, `fase7b1`, `fase6j` (H);
- `fase6m`, `fase7a`, `data-integrity` (M);
- `estados-tiempos`: huellas de `story.json`/`eventos.json`, en `evidencia/huellas-protegidas.txt` (principal);
- `fase6h`: la exclusión de «Salinas Grandes/alzamiento diaguita» se comprueba ahora por id y título, porque el nombre histórico «Tucumán, Juríes y Diaguitas» del texto aprobado de `qc-tucuman` daba un falso positivo (principal).

## 10. Capturas comparativas

`evidencia/capturas-mapa/`: 18 escenas «antes» y «después», en escritorio 1366×850 y móvil 390×844. Cubren:
- escena temprana: `s01`, `s02`;
- colonial: `s03`, `s04`, `s05`, `qc-santiago`, `qc-cordoba`, `qc-red-norte`;
- independencia: `s06`, `s07`;
- autonomías: `qc-autonomias`;
- mediados del XIX: `qc-estados`, `s11`;
- corte 1869;
- después de 1862: `s14`, `s16`, `s19`;
- Malvinas: `malvinas-07`.

`evidencia/capturas-publico/`: experiencia pública y móvil.

Verificación del principal:
- **1580–1593:** silueta + ciudades persistentes + red del Tucumán.
- **1820–1821:** halos y rótulos de 9 provincias autónomas en sus sedes + vínculos de separación.
- **1527:** silueta tenue, porque el encuadre está muy cerca.

## 11. Pendientes reales

1. **B16:** el texto aceptado no se localizó.
2. **E16-C y E16-V:** no se aportaron.
3. **Clase D CONICET:** falta la fecha documentada de la decisión del autor.
4. **Once revisiones y cuatro textos censales:** falta la firma individual del autor.
5. **Puntos con procedencia** para las sedes que faltan (§5.5).
6. **Componente aprobable para las capas nuevas** antes de publicarlas (§5.6).
7. **Pasada de datos con jerga interna** (293 apariciones; `AGENTE-P.md` §2b).
8. **Decisiones del autor** sobre:
   - el `lead`/`expand` de `s13`;
   - los 13 actores del examen propio;
   - el juramento de T34;
   - Buenos Aires 1580;
   - la fecha de Sancti Spíritu.
9. **Revisión con participación indígena:** no realizada; no se da por hecha.
10. **Controles con falsos positivos (dos rodeos documentados):** `INTERNAL_PATH` marca `/research/` dentro de la URL pública del DANFS, y H la codificó como `r%65search`, igual que E15 con «humanidades». `src/domain/validate.ts` conserva el detector ANIDA antiguo. Conviene acotar ambos.

## 12. Retenciones conservadas

`scene:s13`, `event:6D:h32-conquista`, `event:6E:p1983`, `event:ret:ley-947-1878`, `event:ret:ley-14037-1951` y `event:ret:ley-23775-1990`: las seis siguen denegadas (`excluida_sin_remedio`). Las fichas y textos nuevos viajan como `textoRetenido` o `fichaPropuesta`, sin promoción.

## 13. Riesgos y limitaciones

- Las organizaciones de época son de grado C: sede y rótulo, no área. El mapa colonial mejora mucho, pero no muestra la extensión de las jurisdicciones; esa extensión no está documentada en los datos.
- 13 listas de actores proceden del examen propio de H (marcadas `E18`) y requieren confirmación.
- El cambio de capas en `StoryMap.tsx` y `Story.tsx` es amplio. Lo cubren 35 archivos de pruebas de mapa e interfaz y capturas, pero conviene una revisión visual del autor en el 5199.
- En fechas inciertas (s14, s16) el resolutor no dibuja mapa político, por decisión previa, y se ven solo la silueta y las ciudades.

## 14. Próximas acciones

1. Revisión visual del autor en el servidor de revisión (5199), con las capturas de `evidencia/` como guía.
2. Decidir los puntos de §11.8 y aportar B16, E16-C y la fecha D01.
3. Pasada de datos de jerga interna, con hashes nuevos.
4. Componente aprobable de capas históricas.
5. Puntos de sedes faltantes con procedencia.
6. Solo después: aprobaciones por hash, `declaracionPublica` (texto ya preparado), `publish:check` y `build:public` autorizado.
