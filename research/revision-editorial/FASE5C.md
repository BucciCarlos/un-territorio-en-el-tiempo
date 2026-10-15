# Fase 5C — Profundización y verificación editorial de fuentes históricas

14/10/2026. Continuación de la Fase 4C. Escribí **solo** en `research/revision-editorial/`. No modifiqué `research/contenido-editorial/`, `data/`, `frontend/` ni ningún otro informe; no hice commits, push ni despliegues; no contacté a nadie. **Nada está validado ni integrado.** Espero aprobación para la etapa siguiente.

## 1. Qué se entrega

| Archivo | Contenido |
|---|---|
| `verificacion-hechos.md` | Los cinco condicionados verificados; 13 contradicciones clasificadas (aparentes, reales, abiertas); nominal frente a efectivo; fe de erratas de 4C (E-01 a E-09); qué excluir |
| `fuentes-complementarias.md` / `.json` | 40 fuentes con lectura, autoría, independencia y licencia de la obra |
| `revision-indigena.md` | Examen crítico de las representaciones indígenas; afirmaciones que requieren consulta; pistas de fuentes de autoría indígena |
| `contrato-editorial-propuesto.md` + `contrato/` | Contrato v2 (tipos TypeScript, JSON Schema, reglas) como delta sobre 3A, 5D y 5A |
| `ejemplos/` | Siete acontecimientos, cuatro períodos y 29 fuentes en el formato v2; `excluded.example.json`; piezas de la ranura de 5A |
| `decisiones-pendientes.md` | D-01 a D-16 |
| `scripts/`, `muestras/` | Todo lo necesario para reproducir (`scripts/run_all.sh`) y copias de trabajo de los textos leídos (no se redistribuyen) |

## 2. Los hechos, en cinco grupos

### 2.1 Hechos corroborados (propuesta; **no es validación**)
Criterio: texto primario leído, o dos grupos de investigación independientes con lectura de los pasajes, y ninguna discrepancia sin explicar sobre lo que se muestra.

- **Gran Alzamiento Diaguita** (desde 1630), con reservas: tres trabajos de tres grupos; el **cierre varía** (1637, 1640 o 1643: contradicción real); sin voz indígena. Se descarta como respaldo a Iglesias y Moralejo (licencia **CC BY-NC-ND**, que el validador rechaza).
- **Ley 947** (octubre de 1878), con reservas: dos transcripciones completas coinciden; el día es 4 o 5 (se muestra solo el mes). **Errata de 4C:** «remover» no es palabra de la ley («sometimiento o desalojo»).
- **Ley 14.037** (sanción el 20 de julio de 1951), con reservas: Diario de Sesiones leído; **la fecha del 21 de julio queda descartada**; **la ley no dio nombre a las provincias** (el artículo propuesto se retiró); en el Chaco, la ley es de 1951 y las autoridades electas asumieron el 4 de junio de 1953.
- **Ley 23.775** (26 de abril de 1990), con reservas y **errata importante de 4C**: el decreto 905/90 **observó el párrafo de límites del artículo 1** (promulgación parcial el 10 de mayo; B.O. 15/5/1990); 4C describió el alcance territorial con ese párrafo.
- **Real Ordenanza de Intendentes (1782)** y **Pacto de Flores (1859)**, que ya eran sólidos: la contradicción entre la lista del artículo I y las capas «1782» del IGN es **aparente y resuelta** (Real Orden del 5/8/1783; vigencia desde el 25/11/1783); la fecha de Flores sigue **abierta** (firma el 10, «Convenio del 11»).

### 2.2 Hechos condicionados
- **Calfucurá y los 37 caciques en Salinas Grandes** (junio de 1841): la evidencia mejoró (texto completo de De Jong y Ratto 2008; Ratto 2011 cita el legajo AGN, Sala X, 26.1.2) pero **todo viene de un solo grupo de investigación** y el legajo no se consultó. Sigue retenido hasta una segunda línea independiente y consulta (D-06, D-13).
- Siguen condicionadas en lo que no se verificó: la implementación de las provincializaciones (La Pampa, Río Negro y sur), la fecha de la constitución chaqueña (21 o 22 de diciembre), el decreto de promulgación de la Ley 14.037 y la página 1202 de su texto sancionado.

### 2.3 Hechos y afirmaciones que deben excluirse
- **Afirmaciones:** el alcance territorial de la Ley 23.775 tomado del párrafo observado; «remover» entre comillas; «5 de octubre» como dato firme; Iglesias y Moralejo como respaldo; los nombres de las provincias como atribuidos por la ley.
- **Candidatos que siguen excluidos como acontecimiento:** creación del Virreinato (1776), Ley 954 (Gobernación de la Patagonia), y los de 4C (Los Andes, Zona Militar de Comodoro Rivadavia, Ley 14.294, Caseros/Cepeda/Pavón, Congreso de Tucumán, campañas de 1879–1884, Guerras Calchaquíes, incorporación inca, fundaciones).
- **Candidatos nuevos en evaluación** (no incluidos): Ley 215 de 1867; masacre de Napalpí y su sentencia (2022); caso Lhaka Honhat (2020).
- **Ningún acontecimiento se excluye del todo por esta verificación.**

### 2.4 Cambios necesarios para integración
1. **Contrato v2** (`contrato-editorial-propuesto.md`): delta aditivo y opcional sobre `types.ts` (3A, sin cambios), `editorial.ts` (5D) y `EditorialBeat` (5A). De los diez cambios de 4C, cuatro ya estaban resueltos.
2. **Frontend (5D)**, en una fase propia: ampliar `editorial.ts`; adaptar `build-editorial.mjs`, que hoy exige exactamente 10 sólidos y 5 condicionados y arma los relatos por oraciones; usar `validateEditorialV2`; mostrar incidencias, lugares nombrados y las tres secciones.
3. **Contenido:** una revisión de 4C con los campos v2 (D-15); actualizar `excluded.json` si se promueven los cuatro (D-12); corregir las erratas E-01 a E-09; re-verificar los otros ocho sólidos.
4. **Decisiones** D-01 a D-16, en particular licencias (D-05), consulta (D-13) y Malvinas/Antártida (D-11).

### 2.5 Revisión especializada todavía pendiente
Toda: nada fue revisado por una persona especialista. Roles en D-16: historia colonial y del Noroeste; frontera pampeana y patagónica del siglo XIX; derecho patrio y territorios nacionales; historia indígena; **organizaciones diaguitas, mapuche-tehuelches, ranqueles, qom, moqoit, pilagá, wichí, nivaclé y otras**; revisión jurídica; revisión lingüística de las denominaciones. **No se afirma que se haya hecho consulta con organizaciones indígenas.**

## 3. Hallazgos que conviene conocer

1. **Errata importante de 4C (Ley 23.775).** El texto de biblioteca leído en 4C reproducía el artículo 1 completo; el decreto 905/90 lo observó. Para el atlas importa: las capas censales incluyen unidades insulares y antárticas y 5D prepara un hilo «Malvinas».
2. **El Gran Alzamiento no tiene un cierre común** (1637, 1640 o 1643) y su documentación es del gobernador que lo combatió.
3. **Una fuente clave tiene licencia NC-ND** (Iglesias y Moralejo, 2022) y el validador 3A la rechaza aunque solo se cite: hace falta criterio jurídico, no código (D-05).
4. **Los nombres «Presidente Perón» y «Eva Perón» no estaban en la Ley 14.037**: el artículo que los proponía se retiró en Diputados y el Chaco los adoptó en su constitución.
5. **Una página faltante** en el expediente de la HCDN (p. 1202, arts. 1–20 del texto sancionado de la Ley 14.037).
6. **Concurrencia.** Durante esta fase otras fases trabajaron en `frontend/` (5D), `data/` (5B) y `research/cartografia-historica-2/` (5E). La integración 5D **ya lee el paquete 4C** y publica los diez sólidos; **ningún error hallado en 5C está hoy publicado** (los hechos afectados están retenidos), pero 5D deja «relato pendiente» en los grandes períodos VI y VII porque dependen de los condicionados que 5C propone promover. Un defecto probable en `gp-4` (texto que empieza «1) y acuerdan…») es de 5D; no lo toqué.

## 4. Verificaciones realizadas

Todas se reproducen con `bash research/revision-editorial/scripts/run_all.sh`:

| Verificación | Resultado |
|---|---|
| Localizadores (frase y página impresa en la copia local) | **117/117** |
| Esquema: enumeraciones TS↔JSON Schema, ejemplos e inventario | OK; **20** mutaciones inválidas rechazadas |
| `tsc` del frontend sobre el contrato v2 | OK; v2 «sólido» asignable a `EditorialEvent` (5D) y `HistoricalEvent` (3A); `condicionada` no lo es |
| Validador real de **3A** (datos actuales + ejemplos) | **0 incidencias**; rechaza la fuente NC-ND y el «validado» sin licencia |
| Validador real de **5D** (paquete actual con los 6 acontecimientos revisados) | **0 incidencias**; línea de base (sin cambios) también 0; retiene el condicionado; exige actualizar `excluded.json` |
| Reglas v2 | **0 incidencias** sobre los ejemplos; **30/30** mutaciones detectadas |
| Ranura editorial de **5A** | 12 piezas para 4 períodos; `buildNarrative` las coloca en sus pasos |

**Límites.** Ninguna verificación detecta un dato histórico falso pero bien formado. De los trabajos académicos solo se leyeron los pasajes indicados; de los textos oficiales, el decreto 905/90 y el texto actualizado de la Ley 23.775 se leyeron completos, no se consultó ningún archivo físico, el Registro Nacional, el Boletín Oficial ni el AGN. Las lecturas con herramientas que resumen quedan marcadas como `resumen_herramienta`.

## 5. Riesgos

- **Contenido indígena sin voz indígena ni consulta**: el contrato lo obliga a declararlo y a no pasar a «validado»; sigue siendo el mayor riesgo del atlas.
- **Licencias NC/ND y la cesión del punto 13 de las bases**: sin criterio jurídico no se debe reproducir texto de esas obras.
- **Coordinación con 5D**: el constructor de 5D lee 4C y falla si cambia; corregir 4C obliga a coordinar.
- **Fechas del plazo**: no hay urgencia que justifique saltar la revisión humana.

## 6. Siguiente etapa (a aprobar)

1. **Decidir** D-01 y D-12 y las decisiones de fechas (D-02 a D-04, D-10).
2. **Autorizar (o no)** la consulta con organizaciones indígenas (D-13) y la revisión jurídica (D-05, D-11).
3. **Fase propia de integración** (no esta): emitir 4C.1 con campos v2, adaptar el constructor y los validadores de 5D, re-verificar los ocho sólidos restantes y recién entonces pensar en publicar.
