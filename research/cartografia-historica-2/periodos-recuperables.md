# Períodos recuperables — decisión por período

14/10/2026. Criterios (los mismos para todos):
- **LISTO PARA INTEGRAR:** licencia que permite modificar y redistribuir **y** geometría defendible contra un texto primario o una fuente académica leída **y** sin defectos técnicos conocidos.
- **CANDIDATO, PENDIENTE DE VALIDACIÓN:** hay geometría con licencia utilizable, pero falta validar, corregir o resolver una cuestión concreta (se indica cuál).
- **BLOQUEADO POR DERECHOS:** hay cartografía buena, pero no se puede reutilizar.
- **SIN CARTOGRAFÍA SUFICIENTE:** no hay geometría abierta defendible; el período queda narrativo.

## 1. Tabla de decisión

| Período | Decisión | Fuente(s) a usar | Qué hay que resolver antes de integrar | Qué muestra y qué no |
|---|---|---|---|---|
| **1776–1783** (creación del virreinato e intendencias) | **CANDIDATO, PENDIENTE DE VALIDACIÓN** | OHM 2848673 (1776-08-01→1777-10-01) y 2860720 (1777→1796); estructura de intendencias validada por el Atlas (p. 24); cotejo con F1/F2 | (1) Decidir cómo mostrar los bordes disputados (Patagonia, Chile, Misiones, Portugal) con 3 posiciones o difuminados; (2) las intendencias internas **no** están en OHM: habría que reconstruirlas desde texto de la Ordenanza o pedir permiso a HGIS; (3) verificar la procedencia de los vértices de OHM (citan una versión de Wikipedia) | **Muestra:** el espacio del virreinato como jurisdicción nominal. **No muestra:** control efectivo, presencia indígena, bordes exactos |
| **1783–1810** (virreinato consolidado) | **CANDIDATO, PENDIENTE DE VALIDACIÓN** | OHM 2860720, 2875952 (1796→1810-05-25); HGIS 1787/1800 como control, sin integrarlo | Ídem. Cambio de 1796 (Puno al Perú) a verificar con el Atlas | Ídem. Sirve para mostrar el **cambio de 1796** si se valida |
| **1810–1825** (Revolución, Provincias Unidas, Liga Federal, autonomías) | **CANDIDATO, PENDIENTE DE VALIDACIÓN** — recomendación: **esquema**, no mapa de límites | OHM (9 tramos de Provincias Unidas, Liga Federal, Entre Ríos, Tucumán); F3 solo como cotejo | OHM: borde anómalo y alcance hasta −7,1°; solapamiento claim/control; F3a y F3b con licencias inconsistentes y 5 km/px; soberanía provincial tras 1820 (Atlas). Necesita una **capa de control efectivo** o texto | **Muestra:** que el espacio colonial se fragmentó. **No muestra:** quién controlaba qué, fronteras exactas |
| **1852–1861** (Confederación y Estado de Buenos Aires) | **CANDIDATO, PENDIENTE DE VALIDACIÓN** (el más cercano a «listo» de los que no tienen ley de límites) | OHM 2848677 (Confederación) y 2848674 (Estado de Buenos Aires); Cliopatria para contraste; F4 como esquema | **Discrepancia de ~30 % en el área del Estado de Buenos Aires** (OHM ~316 000 km² vs. Cliopatria 242 535 km²); definir el tratamiento de Patagones y de la Patagonia reclamada (hay una relación de reclamo en OHM) | **Muestra:** dos Estados soberanos coexistiendo. **No muestra:** la frontera interior con los pueblos indígenas |
| **1861–1880** (consolidación nacional, Ley 28 de 1862, campañas) | **No evaluado** (OHM tiene relaciones; también X2: Larsch 1876, Cadot 1879, NARA) | — | Fuera de la prioridad pedida | Pendiente |
| **1884** (gobernaciones de la Ley 1532) | **LISTO PARA INTEGRAR** *(8 gobernaciones: La Pampa, Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego, Formosa, Chaco)* | Muestra `muestra/territorios-1884.geojson` (OHM, CC0) + texto de la ley | Condiciones: (1) rotular **«jurisdicción nominal»**; (2) conservar el snapshot con `ohm_version`; (3) advertir que la frontera con Chile es la actual. **Fuera de la muestra y aún sin resolver:** Misiones («límites actuales») y las provincias de 1884 para completar el país (se podría tomar de `../licencias-complementarias/conicet.md` —CC BY 2.5 AR— o del IGN, ya evaluados) | **Muestra:** qué territorios la Nación declaró bajo su administración en 1884. **No muestra:** ocupación efectiva, presencia indígena, frontera exacta andina |
| **1951–1955** (provincialización) | **CANDIDATO, PENDIENTE DE VALIDACIÓN** (los polígonos que revisé —La Pampa, Chubut, Río Negro, Formosa y «Patagonia»— son consistentes con la ley; Neuquén 1955 no lo revisé y Chaco tiene un defecto) | OHM 2903509 (La Pampa/Eva Perón), 2959521 (Chubut 1955), 2960552 («Patagonia»), 2960402/2959418/2959385 (Formosa, Neuquén, Río Negro), 2959524 (Santa Cruz 1956) | (1) **Chaco «Presidente Perón» (2959823) tiene el anillo abierto**; (2) texto de la Ley 14.037 y de la ley de Misiones (1953) sin leer; (3) separar fecha de ley, fecha de constitución y fecha de nombre; (4) tratar el **Sector Antártico como reclamo**, no como superficie provincial; (5) verificar decreto 11.429 | **Muestra:** el paso de territorios a provincias en tres etapas. **No muestra:** la efectividad de los gobiernos (interrumpida en 1955) |
| **Antes de 1776** (colonial temprano) | **SIN CARTOGRAFÍA SUFICIENTE** para vectores abiertos; **BLOQUEADO POR DERECHOS** para HGIS (1701–1775, NC) | HGIS 1701–1775 (solo validación); Cruz Cano 1775 (ráster PD) | Contactar a HGIS por permiso; evaluar Cruz Cano como base de época | Narrativo. Cliopatria ofrece «Jesuit Reducciones» (1595–1768), una sola entidad |
| **Antes de la colonización europea** | **SIN CARTOGRAFÍA SUFICIENTE** | — | Ver §3 | **Narrativo** |
| **Cualquier período con mapas del Atlas CONICET/UNCPBA o de Educ.ar** | **BLOQUEADO POR DERECHOS** | Solo como bibliografía | Pedir permiso escrito (Atlas); Educ.ar solo no comercial | — |

## 2. Qué períodos pueden mostrar transformaciones territoriales reales

**Ya, con respaldo en ley y geometría abierta:**
1. **1884 → 1951 → 1955: de gobernaciones a provincias.** Es lo que mejor sostiene el hilo del proyecto: nueve gobernaciones (Ley 1532), provincialización de Chaco y La Pampa (Ley 14.037) y de cinco territorios más (Ley 14.408). La geometría ya está y se auditó contra paralelos y meridianos de la ley.
   - Los cambios de superficie son concretos: p. ej. el Chubut de 1884 (42°–46°) coincide con el de 1955 (Ley 14.408); la Gobernación Militar de Comodoro Rivadavia (1944–55) ocupó el sector entre aproximadamente −47,9° y −44,7° según OHM, y desaparece al aplicarse la ley de 1955 (el texto de la ley no la menciona).

**Con una validación más:**
2. **1852–1861:** dos Estados soberanos. Resolver la discrepancia de áreas.
3. **1776–1810:** el virreinato como contorno nominal con bordes disputados, y el cambio de 1796.

## 3. Qué períodos deben seguir siendo narrativos
1. **Antes de la colonización y toda la presencia indígena.** La bibliografía describe territorios abiertos y redes, no polígonos (`../historia/pueblos-indigenas.md`); el Atlas habla de «indios soberanos». No hay datos abiertos con rigor. Si se avanza, que sea con puntos citados, relatos y consulta a las comunidades. **No** convertir en polígono el «Imperio inca» de Cliopatria para sugerir que el Noroeste era «un Estado», ni los mapas aficionados.
2. **La frontera interior (siglos XVIII–XIX) y el «avance» sobre territorio indígena.** Es control efectivo, no jurisdicción. No hay fuente cartográfica abierta defendible.
3. **1810–1825 con detalle.** La soberanía era provincial y los mapas disponibles son esquemas.
4. **Reclamos:** Patagonia (Chile, Argentina), Malvinas, Antártida, Tarija, Misiones, Chaco: mostrar siempre como **reclamo**, con su fecha y su fuente, nunca como superficie nominal.
5. **Cualquier «Argentina» antes de 1853/1862.** El nombre mismo es un anacronismo en muchos mapas (Cliopatria lo rotula «Confederación» hasta 1929).

## 4. Próximos pasos ordenados por rendimiento
| # | Acción | Esfuerzo | Resultado |
|---|---|---|---|
| 1 | Integrar (después de decidir) la muestra 1884 con ficha de licencia y atribución | Bajo | Primer período «real» |
| 2 | Leer Ley 14.037, ley de Misiones (1953), decreto 11.429, Ley 23.775 y corregir/rehacer **Presidente Perón** | Bajo–medio | Cierra 1951–1955 |
| 3 | Resolver la discrepancia OHM/Cliopatria del Estado de Buenos Aires (¿mismo recorte?) | Medio | Cierra 1852–1861 |
| 4 | Pedir a UNCPBA/IGEHCS permiso expreso para usar las figuras del Atlas como referencia o redibujar | Bajo (un correo) | Desbloquea la mejor bibliografía cartográfica del XIX |
| 5 | Escribir a HGIS (W. Stangl) preguntando por una licencia compatible o por uso en un proyecto no comercial | Bajo | Desbloquea 1701–1808 |
| 6 | Georreferenciar **Cruz Cano 1775** y el mapa de Misiones de 1890 con informe de residuos | Medio–alto | Base de época propia, citada, para el período colonial |
| 7 | Reportar los defectos hallados a OHM (Chaco 1951, borde de Provincias Unidas) | Bajo | Mejora la fuente |
| 8 | Evaluar 1861–1880 (OHM + X2) | Medio | Cubre el hueco entre 1861 y 1884 |
