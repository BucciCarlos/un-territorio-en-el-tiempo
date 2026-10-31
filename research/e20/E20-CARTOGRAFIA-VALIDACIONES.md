# E20 — Cartografía y validaciones: implementación focalizada

31/10/2026. Base: `4579eae`, rama `rescate/e19-interrumpido-20261030`.

## Decisión de licencia efectivamente recibida

El autor acepta utilizar la licencia **CC BY 2.5 Argentina** publicada por el productor para los datos identificados del Handle [11336/149867](http://hdl.handle.net/11336/149867), **con reserva expresa sobre los insumos anteriores cuya cadena de derechos no está individualmente acreditada**. Confirmó registrar la decisión como **«Autor del atlas», 2026-10-31**, sin firma personal. No es una aprobación por hash ni una afirmación de que todos los derechos de terceros estén verificados.

Identidad ya comprobada y reutilizada, sin una nueva auditoría:

- ZIP `Base_deptos_1869-2022.zip`, 155.302.403 bytes; SHA-256 `5622a1a093664b571094566f4f6cfe0491835c9b98a426a46dbd5d24f00f1594`.
- Diez cortes **departamentales** 1869–2010; procesamiento **3B + corrección focal E11-F**. Las tres sustituciones de Isla Martín García provienen de la misma fuente, mediante el candidato 5B.1; no se sustituyó todo el procesamiento 3B por 5B.1.
- La versión 2026 v2 consta en la respuesta oficial archivada: `research/auditoria-censal/evidencia/conicet-ficha-actual.html` y `consultas-licencias.json`. Los metadatos web históricos pueden describir versiones anteriores; no se afirma que confirmen la versión archivada.
- La referencia provincial aproximada deriva de 2010; no es IGN actual ni acredita límites oficiales de 2026.
- No se incorpora el conjunto de radios censales 11336/149711, las alternativas separadas IPUMS, INDEC 2022 ni otras cartografías candidatas.

La fuente única de la decisión y del crédito completo es `frontend/content/jurisdicciones.base.json`. `sync-data.mjs` conserva la ficha bibliográfica de origen y traslada su licencia/atribución editorial a `sources.json`, registrando el hash de esa entrada en `census/SYNC.json`. Los generadores de atribuciones, estados y referencia provincial trasladan la misma decisión. No se alteran geometrías, fechas ni certezas históricas. Los bloqueos de aprobación humana permanecen; solo deja de declararse pendiente una licencia ya aceptada. Una licencia nuevamente pendiente vuelve a bloquear.

Se conservan [la atribución y las condiciones CC BY 2.5 Argentina](https://creativecommons.org/licenses/by/2.5/ar/): autoría, enlace al permiso e identificación de modificaciones, sin sugerir aval. No se trasladan licencias de artículos o de materiales externos a las capas del atlas. La falta de acreditación exhaustiva de insumos previos permanece como reserva documental; no se oculta ni se califica como riesgo bajo.

## Seis ranuras auxiliares

`validation.status: "not_applicable"` significa **«No aplicable: sin datos incorporados»**, nunca «cartografía validada». Se admite exclusivamente en registros de `layers.json` con **`geometry: null`, `derivation: "none"`, `dataStatus: "no_data"`**. Un predicado compartido lo controla tanto en el validador del atlas como en el de dependencias de publicación. Se rechaza para períodos, acontecimientos, regiones y contenidos editoriales; incorporar datos obliga a abandonar ese estado. No se elimina la detección de `"pending"` del paquete público.

| ID | Resultado |
|---|---|
| `jurisdicciones-administrativas` | Ranura vacía: `not_applicable`; no acredita jurisdicciones cartográficas. |
| `control-territorial` | Ranura vacía: `not_applicable`; no acredita control efectivo. |
| `presencia-areas-culturales` | Ranura vacía: `not_applicable`; no valida áreas culturales ni el trabajo «ANTES». |
| `reclamados-disputados` | Ranura vacía: `not_applicable`; no resuelve reclamaciones ni soberanía. |
| `acontecimientos` | Ranura vacía: `not_applicable`; no sustituye la validación de acontecimientos efectivos. |
| `referencia-contemporanea` | Ranura vacía: `not_applicable`; distinta del archivo efectivo de referencia provincial derivado de 2010. |

Se preservan IDs, relaciones, licencias de los textos propios y `dataStatus: "no_data"`. Las capas censales efectivas conservan `in_review` / `pending_validation`, fuentes, incertidumbres, controles de revisión humana y aplicabilidad. El manifiesto permanece parcial.

## Cinco textos propuestos para aprobación del autor

**Son propuestas exactas, no aplicadas al contenido activo.** Los cinco registros de `periods.base.json` y su salida siguen `validation.status: "pending"` y `summaryStatus: "drafted"`. No se modifica ninguna fecha, aprobación ni relación. Las fuentes institucionales se mantienen como tales; no se promueven automáticamente a evidencia primaria o académica.

### `precolonial`

> Los pueblos indígenas preexisten a la formación del Estado argentino, como reconoce la Constitución Nacional en su artículo 75, inciso 17. No se fija un año de inicio para esta etapa ni se representan sus ámbitos como fronteras estatales. El rótulo «precolonial» organiza el relato y no implica que los pueblos desaparezcan al comenzar la colonización. La ausencia de polígonos no indica ausencia de población ni de historia.

Fuente registrada: `constitucion-texto-oficial`, [Constitución Nacional, art. 75 inc. 17](https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto). Motivo: separar reconocimiento constitucional, periodización y representación espacial, sin inventar un inicio ni fronteras. Reserva: el artículo no aporta una distribución geográfica histórica ni autoriza a deducirla.

### `colonizacion-temprana`

> La colonización temprana se presenta como un conjunto de procesos, no como un territorio de límites uniformes. En Buenos Aires, las obras del Fuerte comenzaron a fines del siglo XVI y el edificio se transformó durante los siglos siguientes. Este caso localizado no representa por sí solo toda la región ni permite deducir áreas de control efectivo. La periodización se superpone con la etapa virreinal: no describe una sucesión de territorios excluyentes.

Fuente registrada: `museo-casa-rosada-fuerte`, [El Fuerte — Museo Casa Rosada](https://www.argentina.gob.ar/node/479088), que menciona **1594**. Contraste puntual de la discrepancia ya identificada: [Historia edilicia — Museo Casa Rosada](https://www.argentina.gob.ar/node/445255), que menciona **1595**. Motivo: evitar una exactitud no resuelta entre dos fuentes institucionales. Reserva: ambas son síntesis institucionales, no un deslinde ni una prueba de control territorial. La segunda se propone como referencia adicional si el autor aprueba el texto; no se modifica todavía el catálogo de fuentes.

### `virreinato`

> En 1776 se creó el Virreinato del Río de la Plata. Esa creación institucional no implica que sus jurisdicciones conservaran límites invariables ni que existiera un control territorial homogéneo. La formación de la Primera Junta en Buenos Aires el 25 de mayo de 1810 constituye otro hito político, sin significar la desaparición simultánea de todas las jurisdicciones anteriores. Las fechas 1776–1810 organizan este tramo del relato; no definen por sí solas un polígono histórico.

Fuentes registradas: `museo-casa-rosada-fuerte`, [El Fuerte](https://www.argentina.gob.ar/node/479088), para 1776; `mecon-revolucion-mayo`, [25 de mayo de 1810](https://www.argentina.gob.ar/node/431366), para la Primera Junta. Motivo: diferenciar creación institucional, cambios posteriores y control efectivo. Reserva: las síntesis institucionales no acreditan geometría ni continuidad jurisdiccional uniforme. La transcripción de la Real Cédula y el estudio de Comadrán Ruiz ya registrados en el atlas pueden respaldar una revisión especializada posterior; no se eleva aquí su lectura ni se declaran derechos de reproducción nuevos.

### `independencia`

> La formación de la Primera Junta en Buenos Aires en mayo de 1810 y la declaración de independencia del 9 de julio de 1816 en Tucumán son hitos distintos. La referencia «c. 1860» es una convención editorial aproximada para organizar este tramo del relato, no una fecha exacta de culminación de la independencia ni de la organización territorial. Las jurisdicciones y el control efectivo requieren sus propias fechas y evidencias; no se deduce una frontera constante para todo el intervalo.

Fuentes registradas: `mecon-revolucion-mayo`, [25 de mayo de 1810](https://www.argentina.gob.ar/node/431366), y `sigen-independencia-1816`, [9 de Julio: Día de la Independencia](https://www.argentina.gob.ar/node/204987). Motivo: distinguir 1810 de 1816 y explicitar la naturaleza editorial de «c. 1860». Reserva: esas fuentes no fundamentan un final histórico exacto en 1860. El autor debe aprobar expresamente conservar esa convención aproximada.

### `actualidad`

> La Constitución Nacional establece una forma de gobierno federal, reserva a las provincias los poderes no delegados y reconoce un régimen autónomo para la ciudad de Buenos Aires en sus artículos 1, 121 y 129. Ese marco institucional no determina por sí solo la forma de cada límite. La referencia provincial aproximada del atlas deriva de unidades del corte censal de 2010: no es cartografía oficial del IGN actualizada a 2026 ni acredita por sí misma todos los límites vigentes.

Fuente registrada: `constitucion-texto-oficial`, [Constitución Nacional, arts. 1, 121 y 129](https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto). Procedencia cartográfica: `conicet-deptos-censales`, [Handle 11336/149867](http://hdl.handle.net/11336/149867), y derivación documentada de `geo/censos/2010.geojson`. Motivo: sustituir la referencia a un IGN candidato por la procedencia real del recurso incorporado. Si se aprueba, `actualidad.sourceIds` debe incluir `conicet-deptos-censales` y retirar `ign-capas-sig` como respaldo de esa geometría; la ficha IGN puede conservarse como candidata de la ranura vacía. Reserva: describir instituciones actuales no actualiza las geometrías de 2010.

## Validación y cierre

Comandos ejecutados desde `frontend/` sobre el árbol final:

- `npm run typecheck`: correcto.
- `npm run test -- tests/e20-validaciones.test.tsx tests/contract.test.ts tests/data-integrity.test.ts tests/editorial.test.ts tests/jurisdicciones.test.ts tests/estados.test.ts`: **186 pruebas aprobadas, 6 archivos, cero fallos y cero omisiones**. De ellas, **26** son casos nuevos E20. El primer intento encontró un `spawnSync node EPERM` del sandbox en la comprobación editorial `--check`; la repetición con ejecución de subprocesos habilitada pasó. No se alteró esa prueba para evitar el bloqueo.
- Generación mediante `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b npm run sync`, `npm run provincias`, `npm run jurisdicciones`, `npm run estados`, `npm run estados:tiempos`. No se editaron JSON generados a mano.
- Comprobaciones finales: `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b npm run sync:check` (17 archivos), `provincias:check`, `jurisdicciones:check`, `estados:check`, `estados:tiempos:check`: correctas.
- `git diff --check`: correcto.

Conservación comprobada por lectura y comparación: los diez GeoJSON censales permanecen idénticos; en los cinco archivos de atribución y la referencia provincial cambian **únicamente `license` y `attribution`**. En el catálogo de estados cambian exclusivamente esos metadatos y los bloqueos de derechos derivados; en `tiempos.json`, únicamente el hash de la tabla de entrada. Los cinco períodos activos siguen idénticos a HEAD. El registro real mantiene **cero aprobaciones**. Se contrastaron los **303 IDs originales** con el inventario actual: están todos presentes, junto al componente territorial adicional (**304 unidades**), y permanecen las **seis retenciones**.

Un snapshot externo en `/tmp/e20-licencias-validacion-20261031/` permitió comprobar 2.103 archivos, incluidas las 2.082 imágenes sin seguimiento encontradas al iniciar. Ninguna fue eliminada ni alterada; este directorio temporal no sustituye los respaldos anteriores. Las capturas no forman parte del commit.

Permanecen avisos geométricos/documentales preexistentes del generador (cruces del contorno/anillos anidados de la malla y el tramo cierto vacío de `E-tierra-del-fuego-3b`). No se corrigen en este bloque: las geometrías y reglas históricas se comprobaron sin cambios.

No se ejecuta una nueva auditoría histórica, matriz de 511 años, suite completa, compilación ni publicación real. El cierre de los cinco textos y sus eventuales cambios de referencias requiere la aprobación editorial del autor; este bloque no la simula. La aprobación de las fuentes institucionales no las convierte en evidencia primaria o académica: deberán conservar su clasificación y satisfacer los controles aplicables. Los demás permisos y aprobaciones continúan fuera de alcance.

## Archivos de este bloque

La lista siguiente distingue fuentes, generadores, validadores, pruebas y salidas regeneradas. Los hashes permiten identificar exactamente los bytes documentados; se excluye el propio informe del hash para evitar autorreferencia.

| Archivo | SHA-256 |
|---|---|

| `data/LICENCIAS.md` | `a9a79a556a6b55471bf1eb612cb2795121db433df36f6a2aabc5c7ec135b13c8` |
| `data/derived/fase5b/baseline-3b/LICENCIAS.md` | `7e288d90abbe92b17011ae3865d28a723f52985043b5078654ad5ca018ea2672` |
| `frontend/content/jurisdicciones.base.json` | `6d91f506647d6e2cb88fcd9211b46beecb18b153aebf1e01f9d56a324218d09e` |
| `frontend/content/layers.base.json` | `f3c77ce74c50b305e2cd4209717bedfd4d3aede09acf0c5604885a7626741329` |
| `frontend/public/data/census/SYNC.json` | `7ec3755a8d7445569525f48fdca8ae8210488a22fb51b41132c214c006ef4ce1` |
| `frontend/public/data/estados/estados.json` | `4fe575a1d526de4b9d140c517e1f29c4ce08c97467bdeef930bc65ad3f2cc768` |
| `frontend/public/data/estados/tiempos.json` | `d80ecfac8d9d06fa741905ee54de507e8bdbe24fc30ffcb53357fb693d379ef7` |
| `frontend/public/data/geo/jurisdicciones/1869.json` | `e7b711126b116dc0dbe8a0aa6fe6f38da882de38c5deca9b60effe47ac9d7909` |
| `frontend/public/data/geo/jurisdicciones/1895.json` | `88368a7dba49dbe50432fa77cac204c4a8e790eafcc9dd74fb345625104c3e49` |
| `frontend/public/data/geo/jurisdicciones/1947.json` | `437a9609b8871a45e836a4a884373dd79f5061ae78e4b9c9d9c2d2c28ece3d94` |
| `frontend/public/data/geo/jurisdicciones/1960.json` | `2bfca655568363793e0289c5836418e5326eb002464c55b22894f2b906a55e48` |
| `frontend/public/data/geo/jurisdicciones/1991.json` | `6415dcd6e7afdb4ae399782ea29471533a6968398faff047589f3d24be40157a` |
| `frontend/public/data/geo/referencia/limites-provinciales-actuales.json` | `905e0787900c6445074a9d5252eeff4cd6cd8d02d6567eeea7e8561656360759` |
| `frontend/public/data/layers.json` | `8563309f72c6acddd41803a1944992c5766a76446cb8a5c91d7e0f6ee42172c5` |
| `frontend/public/data/sources.json` | `44e72b1dcba5fd4d611a595593e713563735a138af8584e54acb3af8e58de615` |
| `frontend/scripts/build-estados.mjs` | `ea49de4fee29d877387c2989442275c99af0630ab6b778a6d9e8045dd4d08221` |
| `frontend/scripts/build-provincial-reference.mjs` | `ec2887c7d12ef8b71732114682cf8b977270de5d59095149c3eeaf8f54c194e0` |
| `frontend/scripts/lib/estados.mjs` | `0f0682ca7717dc0c7a401d466db6cebabb9683e45015dccf2b08db4dda591925` |
| `frontend/scripts/lib/estadosPublico.mjs` | `25ea69386b75b99b216b542bd4a0e53f833f74d65a28b12a9d7c18591ae87f24` |
| `frontend/scripts/lib/publication.mjs` | `df0cdefbd995f5187cb24bd7c92c45ca4ce4da178c396e8b8ac5a88c3e91e3ea` |
| `frontend/scripts/lib/publicationDependencies.mjs` | `db0c12783b6695286ddf48bb7c1a3420b5aa9ed04c9811e0dcdb08c95d39d5c9` |
| `frontend/scripts/sync-data.mjs` | `e5847a32afd1d46aaf1816ab8eadde69bd3369d666495dcb8d36092db2b1efdd` |
| `frontend/src/components/Badges.tsx` | `91db2ff634fa739e66b905ad860c19fce2a495fda9f014cc0b65eb39a795df2c` |
| `frontend/src/domain/types.ts` | `1249fcf06586b94515eff98656516888ac94247af4dbfb4bb5c3938729ab1d0e` |
| `frontend/src/domain/validate.ts` | `f986590e0a53cbff64c4f17663d0cdfbfec0f018ce08ea544b7919478df6fbc9` |
| `frontend/src/domain/validateEditorial.ts` | `95708ddbf7cf7944f3c6820ccc9c1c61ad49ae7bd20aeb1a2c8752a5896f27cb` |
| `frontend/src/domain/visualContract.ts` | `f253832926672235c5c4a070d614c1394fe318b85158f57c1506dcbf20e2902a` |
| `frontend/tests/data-integrity.test.ts` | `f50d41d3478ec1da2e32f559373657a000a590497991613431ee80651975f748` |
| `frontend/tests/estados.test.ts` | `a242d6811d5585016bddce5822dbaf63eb85d2aa3cf6ac5efcda144485d9e2bf` |
| `frontend/tests/fixtures/synthetic.ts` | `48f6be8e30e8aa57317e5849b6bf945f160ae45b35a3e7917c9f0144bcfe31ac` |
| `frontend/tests/jurisdicciones.test.ts` | `f2ee7231588f462773b4dadeead38d8e0fbdc734a4fa7beb32305aa22fb1bea6` |
| `frontend/scripts/lib/empty-layer-slot.mjs` | `0a2c5ed91ef84f692ec15a8dad18548d5355e109a52eadfe68cc77fd2cdfb6e2` |
| `frontend/scripts/lib/empty-layer-slot.d.mts` | `e374f73cd5667aaa2480460b62f19a99fffc0752888bbbb9eeeef62976a6d86d` |
| `frontend/scripts/lib/publicationDependencies.d.mts` | `d3c78634d5d9cd96f51e4c17d6804f5f11965bf3e8075aac4cf04069f5566af3` |
| `frontend/tests/e20-validaciones.test.tsx` | `bb89954e2c5421ab6e013e135f6731f9dd407bb3f12cfb7b61d269d1c5208a89` |

Informe adicional: `research/e20/E20-CARTOGRAFIA-VALIDACIONES.md`. Total previsto: **36 archivos**. El commit es local y específico; no constituye certificación general ni autorización de publicación.
