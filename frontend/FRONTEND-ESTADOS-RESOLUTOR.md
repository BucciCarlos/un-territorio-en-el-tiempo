# R2-C / E2 — Resolutor temporal de estados históricos

Implementación aislada de H0 v1, 25-10-2026. No conecta el resolutor con Story, StoryMap, CensusView ni Rail; no cambia datos, generadores, aprobaciones ni compuertas. E3 y E4 pertenecen a Claude. El plan R2-D mantiene esa dependencia: E2 y E3 pueden avanzar separados sobre H0; E4 requiere su integración verificada.

## Arquitectura y archivos nuevos

| Archivo | Responsabilidad |
|---|---|
| `src/temporal/estados/types.ts` | Bloque TypeScript de H0 copiado literalmente, incluidas sus declaraciones. |
| `src/temporal/estados/dates.ts` | Fechas E1/E3, adaptación al modelo temporal existente y días gregorianos reales. |
| `src/temporal/estados/catalogo.ts` | Validación del subconjunto consumido, copia congelada del catálogo e índices de estados, cambios, grupos y retenciones. |
| `src/temporal/estados/resolver.ts` | Consulta pura, vigencias ciertas/posibles, planos, controles, portadores y adaptación de entradas E3. |
| `src/temporal/estados/leyenda.ts` | Textos obligatorios para mostrar en E4. |
| `src/temporal/estados/index.ts` | API pública: tipos y las ocho exportaciones de ejecución de H0. |
| `tests/fixtures/estados-fixture.ts` | Catálogo y tiempos ficticios en memoria, sin aprobaciones reales. |
| `tests/estados-resolver.test.ts` | Casos de aceptación, catálogo real, casos negativos y determinismo. |
| `FRONTEND-ESTADOS-RESOLUTOR.md` | Este informe y las condiciones de integración. |

Solo se importan tipos y funciones puras de `temporal/model` y `temporal/time`. No hay React, E/S, reloj, fetch, caché global ni memoria entre consultas. El catálogo real se carga fuera del módulo: no se incorpora al bundle por importar el resolutor.

`indexarCatalogo` valida forma y referencias usadas por E2, sin sustituir la auditoría histórica ni los validadores E1. Produce una instantánea: cambiar el documento original después no altera el índice. Cada resultado devuelve objetos independientes; modificarlo no contamina el catálogo ni la próxima consulta. Para actualizar datos, crear otro índice.

## API exportada

```ts
indexarCatalogo(doc: EstadosDoc): CatalogoIndexado
resolverEstado(catalogo: CatalogoIndexado, consulta: ConsultaEstado): ResultadoEstado
consultaDeEntrada(id: string, tiempos: TiemposDoc,
  opciones: { compilacion: 'revision' | 'publica'; entradaPadre?: string }): ConsultaEstado
fechaCatACotas(fecha: FechaCat): Cotas
fechaEstadoAConsulta(fecha: FechaEstado): FechaConsulta
temporalDateACotas(fecha: TemporalDate): Cotas | null
cotasATemporalDate(cotas: Cotas, etiqueta: string): TemporalDate
ProxyParcialNoHabilitado extends Error
```

Importar valores y tipos desde `src/temporal/estados/index.ts`. Las funciones declaradas en `types.ts` son la especificación de H0; sus implementaciones se exportan desde el índice.

## Reglas operativas

- La fecha de cambio es el primer día posible del estado nuevo. El anterior termina el día previo. Una consulta es cierta solo si todo su intervalo cae en el tramo cierto; la certeza documental de existencia, condición y límites se conserva por separado.
- Los tramos se calculan desde las referencias a cambios según H0 §2.1. Un abierto declarado se limita al alcance inclusivo del catálogo. Una cota desconocida permite informar posibilidad, pero nunca acredita certeza ilimitada.
- Los conflictos abiertos con candidatas conservan también los días entre ellas: se evalúa la envolvente inclusiva, sin escoger una candidata. En su última candidata el estado afectado sigue como posible por H0 §3.3. Los conflictos sin candidatas mantienen las cotas documentales de su cambio; no se inventan fechas a partir del texto de sus versiones. La resolución provisional solo añade información y nunca elimina la incertidumbre del cambio.
- El código disponible `conflicto_de_fecha_abierto` también lleva los avisos de resolución provisional con nivel `info` y texto explícito, como pide H0 §3.3; E4 debe leer nivel y texto, no tratar el código solo como una prohibición.
- Los planos salen del vocabulario explícito o del mapa cerrado de H0 §7. Una condición utilizada sin plano conocido se rechaza. El hilo es metadato de la consulta, no una selección arbitraria de entidades.
- El control efectivo solo proviene de evidencias documentadas. Sus extremos son inclusivos; las dos evidencias de un extremo compartido son posibles ese día. Los ámbitos se conservan literalmente: la observación sobre Georgias no se convierte en control de todo el conjunto austral ni del sector antártico.
- Se evalúan todos los portadores, incluyendo los grupos que representarían otro estado. Una entidad posible impide el marco completo. No se mezclan mallas, interpolan polígonos ni prolongan ventanas por continuidad administrativa. Los estados `parte_de_otra_entidad` y `sin_atribucion` están exentos y no generan grupos dibujables propios.
- Solo se usa una observación dentro de su fecha o una referencia dentro de su ventana explícita. Entre candidatos aplicables gana la menor distancia en días reales; empate, el corte más antiguo y luego el id para estabilizar un empate residual. `observacion_exacta` exige contener toda la consulta dentro de `fechaCorte`, no basta tocarla.
- `marco.candidatos` conserva impedimentos por entidad para cada malla. Cuando hay una entidad posible común a todos los candidatos, el motivo principal es `estado_posible_no_cierto`; de lo contrario, `sin_portador_para_el_estado`. `marco.impedimentos` conserva el candidato con menos impedimentos y desempata por distancia/corte. No hay dibujo parcial.
- `proxyParcial` omitido o `false` mantiene `marco_completo`; `true` en ejecución lanza `ProxyParcialNoHabilitado`. El tipo no permite habilitarlo accidentalmente.
- `geometria:'suprimida'` conserva las fichas resueltas, pero vacía grupos y portador. Un epílogo o entrada `sin_estado` no consulta ni hereda un estado territorial.
- La incertidumbre de E3 exige intervalos de hasta **366 días inclusivos** y `semantica:'incertidumbre'`. La API directa admite también intervalos más amplios para diagnóstico conservador (caso H0 §8.5): no selecciona una fecha representativa. E3 debe pasar por su validador y `fechaEstadoAConsulta`.

## Derechos y compilación pública

Se calcula el conjunto de normas retenidas a partir de los cambios con `restricciones`. Toda fuente estatal correspondiente queda `restringida:true`; los cambios llevan `restringido` y se conservan los ids `ret:`. Las referencias de control solo contienen ids de acontecimientos/normas, nunca textos de acontecimientos. Un respaldo interno no libera una retención.

El contrato actual exige `publicable:false` en estados y portadores. E2 lo mantiene siempre. Con `compilacion:'publica'` devuelve `entidades:[]`, grupos/candidatos/impedimentos vacíos, portador nulo y `compilacion_publica_sin_aprobacion`; no emite fichas ni fuentes de investigación. Se conservan únicamente los metadatos de consulta, alcance, advertencia y derechos previstos por H0. El módulo no aprueba unidades ni modifica la compuerta. Una futura autorización del catálogo necesita revisar el contrato de derechos; no se habilita aquí.

La comprobación de bundle del módulo aislado con definición de compilación pública no incluye datos estáticos ni React y mantiene esa respuesta vacía. **No equivale a una compilación pública aprobada de la aplicación.** `npm run publish:check` sigue bloqueado por el registro y las restricciones existentes.

## Ventanas obtenidas con el catálogo real

Catálogo examinado: 29 entidades, 53 estados, 19 cambios, 13 conflictos y cinco portadores; alcance 1862-01-01–1994-12-31. La incorporación paralela de `plano` explícito por E3 mantiene los resultados.

| Portador del marco completo | Desde | Hasta inclusive |
|---|---|---|
| `atribucion-1869` | 1862-10-17 | 1872-10-10 |
| `atribucion-1895` | 1895-05-10 | 1900-01-08 |
| `atribucion-1947` | 1944-06-05 | 1947-05-12 |
| `atribucion-1960` | 1960-01-01 | 1990-04-25 |
| `atribucion-1991` | 1990-05-15 | 1994-08-21 |

Coinciden con H0 §8. Fuera de esas ventanas el marco completo no se dibuja, aunque haya estados y fuentes. No se aumentaron períodos representados. Las pruebas recorren las particiones definidas por extremos de cambios, candidatas, observaciones y ventanas geométricas; comprueban sus extremos y sus intervalos, además de los días vecinos de cada ventana global. No se presenta ese análisis por particiones como un barrido ejecutado día por día.

## Ejemplos para E3/E4

```ts
import { indexarCatalogo, consultaDeEntrada, resolverEstado } from './temporal/estados';
import type { EstadosDoc, TiemposDoc } from './temporal/estados';

// documentos ya cargados/validados por el futuro consumidor; aquí no hay fetch.
const catalogo = indexarCatalogo(documentoEstados as EstadosDoc);
const consulta = consultaDeEntrada('event:6E:g0402', documentoTiempos as TiemposDoc,
  { compilacion: 'revision', entradaPadre: 'scene:malvinas-06' });
const resultado = resolverEstado(catalogo, consulta);
```

Una entrada propia prevalece sobre el padre. La herencia es solo la indicada mediante `entradaPadre`, nunca la escena anterior. En un `event:` heredado, la consulta conserva el id del acontecimiento y su tipo `acontecimiento`. Si faltan ambos registros, el adaptador lanza un error claro. El adaptador de entradas `sin_estado` rechaza fecha territorial/geometría e informa geometría suprimida en la consulta.

| Consulta de revisión | Resultado relevante |
|---|---|
| 1869-09-16 | Marco 1869, observación en la fecha censal; ciudad dentro de Buenos Aires, sin atribución propia para Puna. |
| 1884-10-05 | Formosa con dos estados posibles, CF-LEY-1532 y sin marco. |
| 1914-06-01 | Los Andes vigente en ficha, sin geometría ni marco completo. |
| 1957-03-10 | Tierra del Fuego incluye un estado posible sin tramo cierto; sin marco. |
| 1982-05-15, geometría permitida | Condición nominal sin cambio; control argentino de facto con ámbito documental; referencia 1960. |
| 1982-05-15, geometría suprimida | Misma información histórica; sin grupos ni portador. |
| 1994-12-31 | Dentro del alcance, autonomía porteña incierta; sin marco. |
| 1995-01-01 | Fuera del alcance, sin estados ni geometría. |
| Epílogo `sin_estado` | Sin estado, sin fecha territorial y sin herencia. |
| Cualquier consulta pública | Sin fichas ni geometrías no aprobadas. |

E4 debe reemplazar el estado/cartografía anterior con cada resultado, también cuando `marco.aplicable` sea falso; mostrar la leyenda redactada, los niveles de avisos y los ámbitos de control sin asignar colores de soberanía. No inferir control desde `plano`, `condicion` o geometría. Una compilación pública debe seguir utilizando exclusivamente la carga autorizada por la compuerta y pasar `compilacion:'publica'`.

## Incompatibilidades y límites conservados

1. **Cierre abierto del generado.** En 25 estados con `hasta.abierto:'vigente_al_cierre_del_alcance'`, `tramoCierto.hasta` dice 1994-12-30. H0 define el borde inclusivo 1994-12-31. El generador aplica un «día anterior» también al cierre del alcance, que no es un cambio histórico. E2 aplica H0 desde las referencias de vigencia y documenta la discrepancia; no corrige E1. Las ventanas geométricas generadas que terminan el 30 siguen respetándose. No aparece ningún marco adicional el 31, por la transición porteña. Claude debe reconciliar esos derivados en E1 antes de la integración definitiva.
2. **Fechas a. C.** H0 §2 manda devolver `null` desde `temporalDateACotas` para año ≤0 y a la vez espera `antes_del_alcance`. `ConsultaEstado.fecha:null` está definido como `sin_fecha`: no permite conservar la distinción. E2 devuelve el `null` especificado y resuelve ese valor como `sin_fecha`, sin inventar un centinela ni modificar tipos. El consumidor debe preservar su fecha original y se requiere aclarar H0 para distinguir esos casos en la interfaz. Las fechas positivas anteriores a 1862 sí dan `antes_del_alcance`.
3. **Fecha incierta no es existencia segura.** Se conserva el tramo cierto vacío de Tierra del Fuego 1956–1957 y de la autonomía porteña dentro del alcance, los conflictos abiertos y todas las certezas de E1. No se reinterpreta ninguna norma ni se decide la fecha de instalación de autoridades.
4. **Ámbitos de control.** La evidencia argentina de 1982 conserva la nota de Georgias «del 3 al 25 de abril» dentro de su ámbito; el catálogo no aporta evidencias estructuradas separadas para derivar otros polígonos o una línea de control por isla. E2 no fabrica esas evidencias.

## Verificación y estado de integración

- Antes de E2: typecheck correcto y 101/101 pruebas en `estados`, `temporal`, `temporal-navigation` y `territorial-preview`.
- Pruebas E2: 95 casos sobre los 18 grupos de aceptación H0, transiciones, fechas y conflictos, portadores, ausencia de geometría, retenciones, público, epílogo, proxy y pureza.
- Typecheck correcto y batería focal final **215/215**: E2 (95) + las cuatro suites de base (101) + Rail (19), seis archivos de pruebas. Registro: `/tmp/r2c-e2/final-tests.log`.
- Regresiones adicionales: `jurisdicciones` 62/62 y `atribucion` 26/26, con avisos React `act(...)` existentes. No se ejecutan E2E visuales: E2 no modifica ni conecta componentes.
- Durante E3 hubo un fallo transitorio de `estados.test.ts` que esperaba solo `estados/estados.json`. Claude actualizó la expectativa para incluir `estados/tiempos.json`; la repetición vuelve a pasar. E2 no editó esa prueba.
- `publicacion.test.tsx` falla en colección: su fixture positivo rechaza la licencia pendiente de `geo/referencia/limites-provinciales-actuales.json` y obtiene `out:null`. Reproducido con `buildInventory/evaluate` sin importar E2; el fixture, la prueba y ese archivo conservan sus hashes de inicio.
- `fase7pb.test.ts`: 29/30; falla la aserción que esperaba `/hash distinto|research/` después de adulterar una copia temporal pública, porque la salida del inspector es vacía. La prueba y el inspector conservan sus hashes previos a E2. No hay una ejecución previa de esa suite en la línea base focal de esta tarea; no se atribuye la causa a E2 ni se declara resuelta. El caso alcanzó una compilación sintética en `/tmp`, nunca una aprobación o build público entregable del checkout.
- `publish:check`: salida 1, publicación bloqueada. No se ejecuta `build:public` sobre el checkout, ni se cambian aprobaciones. Bundle del resolutor aislado y evidencias de esta sesión: `/tmp/r2c-e2/`.

H0 se verifica byte a byte contra `types.ts`. Los hashes de inicio y cierre distinguen cambios propios de E2 de las escrituras paralelas en archivos reservados de E3. No se hizo commit, push o despliegue y no se reinició el servidor 5199.

E2 queda para revisión. Claude conserva la prueba conjunta con los tiempos reales y la implementación E4; E2 no importa E3 ni anticipa cambios de marcador, epílogo o navegación.
