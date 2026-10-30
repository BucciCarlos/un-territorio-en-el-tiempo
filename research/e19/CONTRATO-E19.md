# E19 · Contrato temporal y visual común (F0) y contrato parcial `parcial-v1` (F2)

Versión: `e19-consulta-1` + `parcial-v1` + política de aplicabilidad `cotas-por-cambios-v1`. Fecha: 2026-10-29. Integrador técnico (tanda 1).

Este contrato **amplía** los existentes (`temporal/model.ts`, `temporal/estados/*`); no crea un segundo motor. Es la referencia para que los especialistas entreguen datos. **No concede aprobaciones** ni levanta ninguna de las seis retenciones.

## 1. Una sola consulta temporal por pantalla

Implementación: `frontend/src/temporal/consulta.ts` (`ConsultaTemporal`, `consultaDeSeleccion`, `consultaDirecta`, `consultaPorAnio`).

| Campo | Significado |
|---|---|
| `fecha.desde/hasta` | ISO inclusivas. Todas las capas (estado administrativo, ciudades, sedes, conexiones, acontecimientos visibles) se resuelven para **esta** fecha. |
| `fecha.semantica` | `dia` · `incertidumbre` (no se sabe qué día: fecha de estado de tipo intervalo/mes/año) · `periodo` (se pregunta por todo el intervalo: consulta anual o mensual directa; el resultado informa **tramos** internos) · `operativo` (duración de un censo). |
| `origen` | `fecha_de_estado` (E3 `tiempos.json`, la misma del resolutor) · `ancla_de_la_seleccion` (sin documento de fechas, p. ej. compilación pública sin ese componente) · `consulta_directa` (año/mes/día/período) · `sin_fecha` (+ `sinFecha`: prehispánico, epílogo, cultural, portada…). |
| `geometria` | `suprimida` en las entradas que lo declaran (p. ej. 1982): solo afecta a la capa administrativa. |
| `enfasis` | `sceneId`, `eventoId`, `rangoNarrativo` (años que **cuenta** la escena). Es énfasis, **no** fecha: no activa acontecimientos posteriores a la consulta. |
| `clave` | Clave temporal completa (versión, origen, fecha, semántica, supresión, énfasis). Identifica la consulta en cachés y en la derivación de resultados. |

Reglas:
- Año = período 1-I…31-XII, nunca un día representativo. Los límites 1516–2026 son límites de **consulta**.
- Consulta directa de revisión: `#h=<escena>&fecha=AAAA[-MM[-DD]]` (o `AAAA..AAAA`). Solo en la vista de revisión; un valor no estructurado se ignora.
- Acontecimientos de una escena cuya primera fecha posible es posterior a la consulta no se muestran como ocurridos (`acontecimientosFuturos`).

## 2. Extremos tipados (`Extremo`)

`null` **no** es un extremo. Todo inicio o fin debe declararse como:

| Tipo | Campos | Efecto en la vigencia |
|---|---|---|
| `documentado` | `cotas {lo, hi, precision}`, `segun` | Cierta hasta `lo−1`, posible hasta `hi−1`. |
| `continuidad_documentada` | `constatacion {lo, hi}`, `segun` | Cierta hasta la constatación; **posible** después (una constatación no es la fecha del cambio). |
| `desconocido` | `motivo` | Solo el inicio es seguro; después, posible (`fin_desconocido`). Nunca «hasta hoy». |
| `fuera_del_alcance_verificado` | `limite`, `segun` | Cierta hasta el límite; nada se afirma después. |
| `transformacion` | `cotas`, `en`, `motivo` (traslado, sucesión, cambio de condición), `segun` | Como `documentado`, y la identidad continúa en `en`. |

`evaluarVigencia(inicio, fin, desde, hasta)` → `cierta | posible | fuera | desconocida`, con `fase` (`inicio`/`fin`/`ambos`) y `motivo`. La precisión de la fecha citada se conserva (día, mes, año o intervalo «AAAA-AAAA»).

## 3. Separación de aspectos

| Aspecto | Dónde vive |
|---|---|
| Vigencia histórica de la entidad | estados del catálogo (`estados.json`), extremos de asentamientos/organizaciones |
| Vigencia de ubicación / sede | `ubicaciones[]` de cada asentamiento; sede acotada por cambios documentados de su entidad (`catalogo.cambios` en `historicos.json`) |
| Fecha y aplicabilidad de la fuente cartográfica | `geometria[].observadaEn` + `geometria[].aplicabilidad` (independiente del tramo del estado) |
| Representación válida | contrato `parcial-v1` (§5) y códigos visuales (§6) |
| Énfasis narrativo | `ConsultaTemporal.enfasis` |
| Incertidumbre temporal | `vigencia: posible` + `motivo`, `tramos` internos |
| Incertidumbre espacial | `clase` del punto (`referencia_contemporanea`, `emplazamiento_comprobado`, `region_documentada`), `certezaLimites`, `noAcredita: frontera_historica` |
| Ausencia/restricción | `MotivoAusencia` (§7) |

## 4. Aplicabilidad espacial por grupo (`cotas-por-cambios-v1`)

Política declarada en `frontend/content/jurisdicciones.base.json › aplicabilidadEspacial`; calculada por `scripts/lib/estados.mjs › aplicabilidadDeGrupo`; publicada en cada `estados.json › estados[].geometria[].aplicabilidad`:

```json
{ "version": 1, "politica": "cotas-por-cambios-v1",
  "observacion": { "desde": "1869-09-15", "hasta": "1869-09-17" },
  "referencia": { "desde": "1862-10-17", "hasta": "1878-10-08",
                  "cotaInferior": { "tipo": "cambio", "cambio": "C-1862-ley-28", "relacion": "vecina", "entidades": ["la-pampa", "patagonia"] },
                  "cotaSuperior": { "tipo": "cambio", "cambio": "C-1878-ley-954", "relacion": "vecina", "entidades": ["patagonia"] } },
  "noAcredita": "frontera_historica" }
```

Criterios (todos explícitos y comprobables):
1. **Observación**: el operativo del censo.
2. **Referencia condicionada**: hasta el cambio documentado más cercano (en cada sentido) que afecte a la entidad del grupo **o a una entidad vecina con la que comparte línea en el mismo portador** (los `arcos` del archivo de atribución). Un cambio que declara por norma la continuidad de los límites de la entidad afectada (`geometria.continuidad: declarada_por_norma`) no acota.
3. Un cambio cuyo intervalo de fecha toca el operativo impide extender en ese sentido.
4. Otra observación habilitada acota (un grupo no se proyecta por encima de un operativo más cercano).
5. El alcance del catálogo (1862–1994) acota ambos extremos.
6. **Restricciones documentales** (`restricciones[]`): una limitación de la propia tabla que declara un cambio de límite sin fecha o una delimitación en disputa deja al grupo solo con su observación (hoy: `chaco-limite-sur` para Chaco y Santiago del Estero 1869; `puna-1895`; `limites-capital` hacia atrás para la Capital 1895).

La ventana legada `usoComoReferencia.ventana` (= tramo del estado) se conserva **solo** para el modo legado `marco_completo`. **Nunca** se deduce aplicabilidad de la ventana del estado. La referencia condicionada **no** prueba que los contornos no cambiaran: es una regla técnica explícita.

## 5. Contrato parcial `parcial-v1`

Pedido explícito: `ConsultaEstado.opciones = { contrato: 'parcial-v1' }`. `proxyParcial: true` sigue lanzando `ProxyParcialNoHabilitado`; una versión desconocida lanza `ContratoParcialDesconocido`. Sin contrato, el resolutor devuelve exactamente el resultado legado (`marco`).

Condiciones (`CONDICIONES_PARCIAL_V1`):
1. `estado_cierto_en_toda_la_consulta` — una entidad en transición o con conflicto abierto no se dibuja.
2. `geometria_del_mismo_estado` — el grupo pertenece al estado cierto de su entidad.
3. `aplicabilidad_declarada_cubre_la_consulta` — observación o referencia cubren todo el intervalo consultado.
4. `un_solo_portador_sin_mosaico` — se elige el portador que dibuja más entidades; a igualdad, el más cercano y el de corte menor.
5. `arcos_solo_entre_grupos_dibujados` — una línea compartida se traza solo si sus dos lados se dibujan (`map/attributionPaths.ts › arcosDibujables`).
6. `supresion_de_la_entrada`.
7. `sin_calculo_en_compilacion_publica` (documento sin proyectar).

Salida (`ResultadoEstado.parcial: DecisionParcial`): `portador`, `grupos[]` (con `uso` y `aplicabilidad`), `gruposConocidos[]`, `entidades[]` con `representacion: atribucion | sin_atribucion_dibujada`, `motivo` y `tramos[]` (partes del intervalo en que algún grupo sí sería aplicable), `candidatos`, `motivoSinDibujo`. Un grupo del archivo sin estado en el catálogo (p. ej. Martín García 1895) solo se dibuja en la observación exacta de su censo.

En el visor, una **sede** cede su lugar únicamente a la atribución dibujada de **su propia entidad** (`entidadEstados`); desapareció el corte global de 1862.

## 6. Códigos visuales E19-VR

`CODIGOS_VISUALES` en `consulta.ts` declara para RF, CI, EF, PA, TR, SE, VI, RE, AC, BT, IN, RG, FC, RD, TA, AT, CE, AP, LI, TX, RT: capa (0 referencia · 1 territorial · 2 relaciones · 3 ciudades/sedes · 4 acontecimientos · 5/6 foco y rótulos · F ficha), qué afirma, qué **no** afirma, requisito de datos y estado (`implementado`, `parcial`, `condicionado`, `no_habilitado`). RD, TA, AP y LI quedan **no habilitados** (no hay geometría que los respalde). Prioridades de leyenda: P0 imprescindible, P1 contexto sustentado, P2 secundaria (solo en la leyenda completa).

## 7. Motivos de ausencia (`MotivoAusencia`)

`futuro_respecto_de_la_consulta`, `terminado_antes_de_la_consulta`, `transicion_incierta`, `fin_desconocido`, `sin_punto_registrado`, `sin_evidencia_espacial`, `sin_geometria_aplicable`, `aplicabilidad_no_cubre_la_consulta`, `aplicable_en_otro_portador`, `sustituido_por_representacion_de_la_entidad`, `sede_no_sustentada_en_la_fecha`, `fuera_del_alcance_verificado`, `suprimida_por_la_entrada`, `consulta_sin_fecha`, `retencion_editorial`, `proteccion_patrimonial`, `no_publicado_en_esta_edicion`, `densidad_de_rotulos`. Toda aparición o desaparición entre dos consultas debe poder explicarse con uno de ellos (`CapasHistoricas.ausencias`, `DecisionParcial.entidades[].motivo`). La supresión de un rótulo por densidad no borra la marca.

## 8. Formato de entrada para los especialistas de datos

Las propuestas por tramo siguen escribiéndose en `research/e19/propuestas/<tramo>.{json,md}` (FORMATO.md). Para que el integrador pueda incorporarlas sin interpretación, cada registro debe poder traducirse a lo siguiente.

### 8.1 Ciudades y ubicaciones sucesivas

```json
{ "id": "santa-fe", "nombre": "Santa Fe",
  "ubicaciones": [
    { "rotulo": "Santa Fe la Vieja",
      "inicio": { "tipo": "documentado", "fecha": "1573-11-15", "precision": "dia", "fuente": "<ref>", "localizador": "…" },
      "fin": { "tipo": "transformacion", "desde": "1651", "hasta": "1660", "precision": "intervalo", "en": "ubicacion:1", "motivo": "traslado", "fuente": "<ref>" },
      "punto": { "procedencia": "existente:narrative/camara.json#santa-fe-vieja", "clase": "emplazamiento_comprobado" } },
    { "rotulo": "Santa Fe",
      "inicio": { "tipo": "transformacion", "desde": "1651", "hasta": "1660", "precision": "intervalo", "motivo": "traslado", "fuente": "<ref>" },
      "fin": { "tipo": "continuidad_documentada", "constatacion": "<fecha>", "fuente": "<ref>" },
      "punto": { "procedencia": "existente:narrative/camara.json#santa-fe", "clase": "referencia_contemporanea" } } ] }
```

- Una ciudad = una identidad; un traslado = otra **ubicación** de la misma identidad, nunca otra ciudad.
- `fin` obligatorio y tipado (§2). Una referencia contemporánea (Georef) puede sustentar `continuidad_documentada` **con la fecha del dato** como constatación; no fecha el pasado.
- Puntos: solo existentes en el repositorio o con procedencia verificable (FORMATO: Georef CC BY 4.0 con clase `referencia_contemporanea`). Sin punto ⇒ `sinPunto` con motivo.

### 8.2 Organizaciones, fases y sedes

```json
{ "entidad": "6S:E-BA", "entidadEstados": "buenos-aires",
  "fases": [ { "condicion": "provincia", "inicio": { … }, "fin": { … }, "dependeDe": [ … ] } ],
  "sedes": [ { "asentamiento": "buenos-aires", "inicio": { … }, "fin": { "tipo": "documentado", "fecha": "…", "fuente": "<ref>" } } ] }
```

- Fase, dependencia, implantación, sede y supresión son registros **separados**. Una escisión no extingue la entidad de origen; un cambio de sede no crea otra organización.
- `entidadEstados` enlaza explícitamente con la entidad del catálogo 1862–1994 (hoy 14 provincias en `territorios-historicos.base.json`).
- La vigencia de la organización no completa la de su sede: sin `sedes[].fin` documentado, la sede vale hasta el primer cambio documentado que afecte a su entidad y queda en transición durante sus cotas.

### 8.3 Aplicabilidad geométrica por grupo

Entregar como restricción o ampliación de `aplicabilidadEspacial` (no editar la geometría):

```json
{ "corte": "1869", "reglas": ["1869-santa-fe"], "lado": "posterior",
  "tipo": "solo_observacion | ampliar_hasta", "hasta": "AAAA-MM-DD",
  "fundamento": { "fuente": "<ref>", "localizador": "…", "lectura": "directa" }, "motivo": "…" }
```

- `solo_observacion` exige una limitación o fuente que declare un cambio de límite. `ampliar_hasta` exige una fuente que acredite **continuidad geométrica** del límite (no basta la continuidad jurídica). La ampliación está prevista en el contrato pero **no implementada** en esta tanda (ninguna fuente entregada).

### 8.4 Conexiones

```json
{ "id": "traslado-santa-fe", "tipo": "traslado | dependencia | separacion | red | expedicion",
  "desde": { "asentamiento|organizacion": "…" }, "hacia": { … },
  "fecha": { "desde": "1651", "hasta": "1660", "precision": "intervalo", "fuente": "<ref>" },
  "trayecto": "esquematico", "enfasis": ["<eventos>"] }
```

- `trayecto` solo `esquematico` mientras no exista geometría (RD/TA no habilitados). Las expediciones se representan con FC **por ID** (`EXPEDICIONES_CON_ESQUEMA`), con origen y región nombrados y `route: none`.

## 9. Evaluación de `propuestas/FORMATO.md`

| Elemento | Decisión |
|---|---|
| `inicio {anio, fecha, precision, fuente}` | **Adoptado** (se traduce a `Extremo.documentado` con su precisión). |
| `fin: null` + `finDesconocido` | **Adoptado con traducción**: `fin: null` solo si se declara además el tipo; `finDesconocido:true` ⇒ `desconocido`; nada se lee como «hasta hoy». |
| `continuaHoy: true` | **No adoptado tal cual**: debe venir con fuente y fecha de constatación ⇒ `continuidad_documentada`. Sin ellas ⇒ `desconocido`. |
| `traslados[]` | **Adoptado** como `ubicaciones[]` sucesivas con `transformacion`. |
| `punto.clase` (`referencia_contemporanea` / `emplazamiento_historico_aproximado` / `emplazamiento_verificado`) | **Adoptado con equivalencia**: `emplazamiento_verificado` ≈ `emplazamiento_comprobado`; `emplazamiento_historico_aproximado` exige método y fuente y no está habilitado como clase dibujable en esta tanda. |
| `jurisdicciones[].creacion / implantacion / reformas / fin / dependeDe / sede[]` | **Adoptado** (§8.2); `sede[].hasta` debe ser un extremo tipado. |
| `ambito.representable: aproximado` | **No habilitado** (AP requiere descripción espacial, método y derechos; ninguna entregada). |
| `conexiones[].trayecto: conocido|aproximado` | **No habilitado** (RD/TA); solo `esquematico`. |
| `indigenas[]` | Adoptado como TX/PA con período propio; nunca fronteras. |
| `vacios[]` | **Adoptado**: alimenta los motivos de ausencia y la matriz anual. |

## 9 bis. Formatos integrados en la tanda 2

- **Aplicabilidad declarada** (`jurisdicciones.base.json › aplicabilidadEspacial.declaradas[grupo] = [{desde, hasta, modo, certezaEspacial, continuaPorRegla?, fundamento:{propuesta, texto}}]`): sustituye la regla `cotas-por-cambios-v1` para ese grupo (política publicada `cotas-por-cambios-v1+declarada`; en lo publicado el fundamento es solo `{propuesta, agente, grupo, tramo}`). Lista vacía = el grupo no tiene tramo aceptado. `continuaPorRegla`: el `hasta` es el fin del tramo de trabajo de la propuesta, no un fin; se extiende hasta la cota calculada.
- **Reutilización homóloga** (`aplicabilidadEspacial.reutilizaciones[] = {estado, grupo, homologo, desde, hasta, certezaEspacial, fundamento}`): un estado usa la forma de un grupo del MISMO portador ya dibujado cuyo contorno es homólogo medido (Chaco 1872–1884: 1869-chaco ≙ 1895-chaco). Nunca mezcla portadores.
- **Capa territorial E19** (`territorios-historicos.base.json › e19`): `puntos` (Georef = `referencia_contemporanea`), `continuidad` de ciudades, `ajustes` (fin tipado, `identidad`, `continuidadIdentidad`), `asentamientos` nuevos, `organizaciones.{ajustar,agregar}` con `fasesSede[] = {desde, hasta, estado: documentada|posible|proyectada, punto?}`, `acontecimientosVisuales` (BT/IN/AC por dato, `ancla` ≠ campo de batalla) y `expediciones` (esquema FC por dato). Cada registro cita su propuesta (`segun: {propuesta, …}`) y el generador comprueba la cita contra el JSON de la propuesta.
- Una fase sin `punto` = sede desconocida (no se dibuja). Fuera del alcance del catálogo (> 1994-12-31) no se listan sedes.

## 10. Archivos del contrato

`frontend/src/temporal/consulta.ts`, `temporal/estados/{types,catalogo,resolver,index}.ts`, `temporal/estadoAtlas.ts`, `temporal/useEstadoAtlas.ts`, `domain/territorios.ts`, `story/mapa/{contexto.ts,EsquemaDireccion.tsx,LeyendaHistorica.tsx}` (`clasificacionVisual.ts` se retiró en la tanda 2: la clasificación BT/IN/AC es dato), `map/{attributionPaths.ts,AttributionLayer.tsx,HistoricalLayers.tsx,historicalLayout.ts}`; datos: `content/jurisdicciones.base.json › aplicabilidadEspacial`, `content/territorios-historicos.base.json › {entidadEstados, e19}`; scripts de integración: `research/e19/evidencia/{integrar-aplicabilidad,integrar-territorios}.mjs`.
