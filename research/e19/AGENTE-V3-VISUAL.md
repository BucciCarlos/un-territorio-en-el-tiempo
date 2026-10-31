# E19-V3 — Narrativa cartográfica visual, entrega para revisión del autor

Fecha: 31-X-2026. Rama `rescate/e19-interrumpido-20261030`, HEAD `6ee3c13bd58a9b90daaa9d82443d3bb0a7ad0b3b`. Sin commit, tag estable, push ni despliegue. El build de revisión aislado está en `/tmp/e19-v3/cierre-dist`, servido en `http://127.0.0.1:4407/`.

## 1. Resultado y alcance

Se implementó una capa reutilizable de énfasis cartográfico para todo el catálogo navegable. Consume las escenas y la consulta E19 existentes: no interpreta fechas desde títulos ni reescribe F0–F3. La entrega está preparada para revisión visual del autor, con limitaciones de información identificadas. No certifica la reconstrucción de todas las fronteras ni autoriza publicación. La reserva de memoria de F6C frente a E18 continúa independiente de esta fase.

El problema inicial era concreto: Solís se explicaba en un recuadro mientras el mapa general no identificaba visualmente su región. En varios acontecimientos con ubicaciones ya resueltas, el encuadre anterior tampoco las incluía. V3 agrega signos geográficos y encuadres pertinentes, manteniendo contexto, incertidumbre y restricciones.

## 2. Preservación inicial

Antes de editar se comprobaron directorio, rama/HEAD, worktree único, estado Git y espacio (23GiB disponibles). Había tres archivos rastreados modificados y 751 archivos sin seguimiento, coherentes con F6C y sus evidencias. No se detectó escritura concurrente en las fuentes; los especialistas trabajaron en paths separados y el visor tuvo un único integrador.

Respaldo externo: `/home/bucci/respaldos/E19-V3-preimplementacion-20261031-095049`, 754 archivos, 111.718.370 bytes. Copia verificada por SHA-256 y relectura de origen; restauración no destructiva de cuatro archivos representativos. Incluye todos los archivos sin seguimiento, no solo las 170 capturas antiguas. Al cierre, los 751 archivos inicialmente sin seguimiento siguen presentes y coinciden en bytes. Rail.tsx y el informe E19-I con cambios previos F6C se conservan como estaban al comenzar V3.

## 3. Componentes nuevos y reutilizados

- `narrativeProcesses.ts`: plan de énfasis por ID y metadatos explícitos; veto de futuros, retenciones y escenas excluidas; anclas desde frames publicados o ubicaciones ya resueltas. Referencia física actual del estuario reutilizada de StoryMap, no coordenada histórica nueva.
- `NarrativeProcessLayer.tsx`: corchetes regionales abiertos, glifos por familia, vector ilustrativo, agrupación trazable con todos los IDs relacionados y disposición de rótulos. Distingue tamaño gráfico de extensión geográfica. Máscara de interfaz y comprobación del vector impiden invadir controles; no se borran entidades del plan.
- `processFrame`: encuadra emplazamientos, sedes y contexto de red resueltos. En proyección pública parcial conserva las ciudades autorizadas junto a una sede secundaria. Los centros de cámara no se convierten en puntos históricos ni superficies.

Se reutilizan proyección y cámara D3, `HistoricalLayers`, `layoutHistorical`, `PlacesLayer`, iconos BT/IN, capa indígena temporal y `AttributionLayer`. La identidad del Set de grupos y la memoización F6C de trazados/Rail permanecen intactas y sus regresiones pasan.

## 4. Composición aprobada para 1516

B+A+C se concreta dentro del SVG: referencia regional abierta en el estuario; signo marítimo y vector gráfico de dirección general desde el espacio marítimo; texto subordinado «Dirección general ilustrativa; no itinerario documentado». Se retira el recuadro anterior en este caso.

El vector no tiene origen geográfico, puerto, llegada puntual, costa recorrida ni geometría de derrota. Se orienta con la derivada local de la proyección, conserva longitud en píxeles y termina separado del signo regional. El punto físico `[-57.2,-34.9]` ya servía a la nomenclatura contemporánea: no acredita un desembarco. La cámara es regional y las señales se retiran al cambiar de selección. Si el vector no cabe o cruza un control se retira solamente ese signo, manteniendo región/plan.

## 5. Familias y ejemplos

| Familia | Implementación y límites |
|---|---|
| Exploraciones | Solís y Caboto: referencia regional y dirección ilustrativa. Los demás esquemas habilitados siguen siendo no geográficos y ahora incluyen un diagrama explícito. Ocho expediciones documentales, cinco esquemas; todas declaran `route:none`. No se inventan rutas para completar las restantes. |
| Establecimientos | Glifo y énfasis en ubicación/contexto sustentado; la ciudad persistente sigue siendo resuelta por E19. Sancti Spíritu no se reemplaza por la expedición asociada ni persiste como ciudad activa tras el abandono. |
| El Barco/Santiago | Se enfatiza la región que ya consume PlacesLayer sin duplicar ciudad. No se trazan caminos entre centros regionales. Se mantienen los cuatro estados documentales y sus limitaciones. |
| Traslados | Santa Fe e Ibatín: extremos resueltos y conexión esquemática existente, mejor encuadrados. Identidad urbana y fases intactas; no es el camino recorrido. |
| Redes | Vínculos sin punta y glifo de nodos, con ciudades vigentes; no acreditan salida física de expediciones desde Santiago. |
| Administración | Sedes y relaciones aplicables, signos pequeños y leyenda de sede/plan/posibilidad. Se conserva la diferencia entre reforma, plan e instalación. Ningún halo territorial. |
| Divisiones | Resolución parcial por entidad y portador aplicable sin cambios. 1869/1874/1880/1884 siguen distinguiendo atribución retrospectiva, norma y fronteras no acreditadas. |
| Batallas/campañas | BT sobre ciudad, sin borrar su marca. 1817 usa Mendoza como referencia, sin pasos o recorrido; Chacabuco no hereda coordenadas. |
| Pactos/leyes | Glifo institucional en localización documentada y disponible en el modo de visualización. Una norma no genera límites; Cuadrilátero y normas sin localización conservan texto/contexto. |
| Malvinas/contemporáneo | Episodios localizados según cobertura, fechas y supresiones E19. No hay posiciones inventadas de buques, combates o trayectorias; 2026 conserva referencia y posiciones documentales, sin reconstrucción administrativa ficticia posterior a 1994. |

## 6. Cobertura completa y matriz por ID

[matriz.csv](evidencia/v3/matriz.csv) y [matriz.json](evidencia/v3/matriz.json) incluyen ID, período/fecha de estado, familia, datos/procedencia, representación, componente, estado, certeza, límites, hash editorial, pruebas y observaciones. Son 304 filas: 303 originales más el componente territorial. 54 escenas, 144 acontecimientos y 7 hijos conservan decisión explícita; 220 selecciones programáticas usan el plan real. No se producen 303 objetos espaciales.

| Decisión técnica por unidad | Cantidad |
|---|---:|
| contexto_persistente_correctamente_representado | 48 |
| pendiente_por_informacion_insuficiente | 7 |
| representacion_cartografica_implementada | 115 |
| representacion_esquematica_implementada | 24 |
| retenido_o_restringido | 8 |
| sin_representacion_espacial_justificada | 102 |

La asociación se obtiene de `sceneEvents`; se corrige el vacío informativo del generador F6B que leía un campo inexistente. 143 de 144 acontecimientos tienen asociación narrativa; el restante está identificado, no se inventa una selección. Las ocho restricciones del cuadro son seis retenciones editoriales y dos protecciones patrimoniales, no ocho retenciones.

Estas cantidades describen decisiones/planes y no equivalen a 303 inspecciones visuales manuales. Se enlazan por separado las observaciones reales y sus SHA-256; la matriz rechaza capturas inexistentes como prueba.

## 7. Capturas reales y revisión visual

[Galería](evidencia/v3/index.html), [observaciones](evidencia/v3/visual.json) y cuatro hojas de contacto. 301 observaciones finales: 54 escenas en dos resoluciones, 143 acontecimientos asociados a 1366×768 y 25 controles en ambas resoluciones. 323 capturas del barrido incluyen además zoom, antes/después y móvil mínimo; tres capturas públicas se guardan separadamente. Los controles incluyen todos los 22 años/escenas requeridos más 1685, red y combate localizado de 1982.

Escritorios 1366×768 y 1440×900. Lectura visual de 25 controles por resolución mediante hojas de contacto; ampliaciones de las familias principales. La serie final se volvió a leer en las cuatro hojas de contacto; las ampliaciones se distinguen del barrido programático; el agente declaró 50 observaciones de lectura visual en la serie final. No es aprobación del autor. El resto es inspección programática DOM/captura, no lectura manual de cada rótulo. El barrido encontró 86 IDs de acontecimientos efectivamente agrupados en signos nuevos, además de contexto y representaciones ya existentes.

Resultado: cero errores JS/HTTP, cero controles tapados, cero desbordamientos horizontales y cero colisiones detectadas entre llamadas nuevas y otros rótulos. No se afirma ausencia universal de todo posible solapamiento; las autonomías siguen siendo una composición densa de sedes, con rótulos nuevos limitados a dos. La referencia actual sigue explícitamente diferenciada. Se limitaron los rótulos nuevos en escenas densas, manteniendo marcas y plan; el nombre oceánico cede si colisiona.

La escena inicial `malvinas-07` consulta 3-IV-1982: Grytviken queda fuera del encuadre insular; su selección individual sí permite enfocarlo. No se dibuja una nueva isla o posición militar para llenar ese vacío. La consulta anual 1982 y selección propia del combate se verificaron aparte. Los censos pueden conservar cámara al entrar secuencialmente; el control «Encuadrar todo el corte» sigue disponible. Esto no equivale a pérdida de divisiones del plan.

## 8. Antes/después y errores corregidos

Se conserva un build F6C real y trece comparaciones 1366×768. Solís pasa de texto sobre vista continental a señal regional/marítima integrada. Santa Fe/Ibatín pasan a mostrar ambos extremos con encuadre pertinente. Se enfatizan fundaciones, redes y sedes manteniendo el contexto. Las divisiones no se reinterpretan: su mejora es convivencia y continuidad con el acontecimiento.

Defectos reproducidos y resueltos: prioridad errónea de expedición contextual sobre fundación; Santiago omitido por la deduplicación correcta con PlacesLayer; encuadres sin la ubicación nueva; rótulo oceánico cruzado y saturación de autonomías; vector que podía atravesar controles; pérdida de trazabilidad al agrupar episodios; reserva de leyenda sin dimensiones; encuadre público demasiado estrecho cuando solo se aprobaba una sede secundaria.

## 9. Cambio temporal y navegación

Se reprodujo en prueba ordinaria `#h=s07&e=6D:h08-tucuman&fecha=1516`: el foco exceptuado del veto temporal mostraba la batalla de 1812. Story aplica ahora la excepción únicamente al tiempo propio de la selección; con fecha directa el foco también respeta `acontecimientosFuturos`, y un evento futuro no dirige la cámara. El fallo y la corrección están en los logs de esta fase; no se cambió el motor ni ninguna fecha.

La equivalencia semántica de las 65 entradas permanece cubierta por F6. Nuevos ensayos: ocho comparaciones directa/ida-vuelta en dos resoluciones, seis zoom efectivos con relación afín comprobada, tres paneos reales con anclas coherentes y ráfagas. 511 consultas anuales 1516–2026 también recorridas en el navegador; son distintas de las 511 verificaciones programáticas y de las muestras visuales. Ver [navegacion.json](evidencia/v3/navegacion.json).

## 10. Pruebas técnicas finales

Vitest: **2082 aprobadas, 11 omitidas, 0 fallos; 87 archivos**. [Resultado completo](evidencia/v3/vitest-final.json). Se mantienen las once omisiones previas por falta de representación integrada o comprobación en otra suite, no se agregan `it.fails` ni omisiones para encubrir errores.

Typecheck y compilación ordinaria: correctos. Quince checks/sync/matriz/inventario: correctos; sync usa `baseline-3b`. Matriz anual `--check`: 511, sin regeneración de datos. Ensayo público sintético: correcto. Advertencia heredada de chunk superior a 500 kB conservada, sin subir umbrales. El integrador de aplicabilidad heredado intentaba escribir incluso con `--check`; el verificador intercepta exclusivamente esa escritura para comparar bytes idénticos, sin cambiar el validador.

La primera suite registró 12 fallos (incluido EPERM de subprocesos y expectativas de diseño anteriores). La posterior encontró seis fallos de pruebas del visor; se corrigieron las causas, con regresiones focales, y se repitió la suite completa. La expectativa antigua del recuadro se sustituyó por señal real dentro del SVG, ausencia de ruta y ausencia de superficie territorial. La whitelist de trazados admite únicamente los nuevos glifos/corchetes bajo su capa, no geometrías arbitrarias. Las expectativas históricas se conservan. La matriz regenerada tras la lectura visual se volvió a comprobar y sus 14 pruebas focales pasaron; no cambió el código después de la suite completa.

## 11. Rendimiento respecto de F6C

48 contextos nuevos, 576 transiciones, seis repeticiones por versión/escenario, orden alternado. Misma máquina/Chrome, 1366×768, DPR 1, movimiento reducido, caché HTTP desactivada; doble GC para heap. Sin pruebas, capturas o builds propios simultáneos. Builds identificados por hash al inicio y final. Se reutiliza el instrumento F6C sin cambiar el silencio 120 ms para favorecer resultados.

| Escenario | p95 DOM F6C / V3 (ms) | Cambio | Heap mediano F6C / V3 (MiB) | Cambio |
|---|---:|---:|---:|---:|
| ciudades | 20.50 / 33.70 | +64.4% | 13.593 / 13.783 | +1.4% |
| atribuciones | 23.80 / 28.20 | +18.5% | 14.889 / 14.978 | +0.6% |
| traslados | 20.70 / 18.10 | -12.6% | 13.671 / 13.772 | +0.7% |
| exploraciones | 17.30 / 17.10 | -1.2% | 13.432 / 13.576 | +1.1% |

[Valores crudos](evidencia/v3/rendimiento-raw.json) y [resumen/variabilidad](evidencia/v3/rendimiento-resumen.json). Cambio temporal, JS y layout están separados del asentamiento DOM. Este último no es pintura GPU. Seis muestras de heap no acreditan una precisión estadística masiva ni ausencia universal de fuga. Solís y traslados cambian cámara/composición; en ciudades la cámara inicial/final coincide en Mendoza; el estado intermedio y el énfasis cambian. Se mide el costo funcional resultante. Atribuciones conserva el control F6C y sus grupos. No es una nueva medición E18 ni levanta la reserva previa de memoria (+11,6% escritorio y+10,4% móvil 390 frente a E18).

El aumento de ciudades es reproducible en las seis parejas (+59,5% a +99,0% en el p95 por repetición); el agregado global es **+13,2 ms DOM**, mientras el p95 de identificación temporal cambia solo +0,4 ms. Un diagnóstico separado, que no se usa para las cifras principales, localizó actualizaciones posteriores de cámara y del atributo `y` de un rectángulo de `mask.process-clip-*`: la nueva capa consume las mediciones de obstáculos después de cambiar la leyenda. No permite atribuir los 13,2 ms enteros a una función. En atribuciones el agregado global es **+4,4 ms**, con +12,1% de script mediano por doce cambios y +10,5% de layout; se agregan signos y disposición en el visor. La variación pareada DOM (+10,4% a +21,5%) indica un costo real, sin demostrar una única causa aislada.

En los 48 contextos hubo **cero descargas durante las transiciones y cero duplicaciones de geometrías**. El heap incremental mediano queda entre +0,6% y +1,4%; esta prueba no acredita una fuga ni excluye una fuga en todo uso prolongado. Los diagnósticos cortos no registraron nuevas long tasks durante los cambios, aparte de las de carga. Ver [detalle de mutaciones](evidencia/v3/diagnostico-mutaciones-detalle.json).

La entrega queda **lista para revisión visual con reserva de rendimiento**. Los tiempos absolutos medidos son 17,1–33,7 ms, pero ciudades y atribuciones superan una referencia relativa del 10% frente a F6C; no se declara cumplido ese presupuesto ni se interpreta la funcionalidad nueva como una excepción aprobada. La consolidación debe revisar este costo junto con la reserva F6C frente a E18. La medición focal no se convierte en un refactor ni en una campaña general de optimización.

## 12. Límites históricos y de información pendientes

- `event:6C:intendencias-1782-1784`: Registro documental sin asociación en sceneEvents: no tiene selección narrativa propia ni se simula una escena para certificarlo.
- `place:lugar-ind-tastil`: Exploración patrimonial funciona; el catálogo carece de período verificado para activación temporal. No inventar continuidad.
- `place:lugar-ind-ranchillos`: Exploración patrimonial funciona; el catálogo carece de período verificado para activación temporal. No inventar continuidad.
- `place:lugar-ind-ciudacita`: Exploración patrimonial funciona; el catálogo carece de período verificado para activación temporal. No inventar continuidad.
- `place:lugar-ind-pucara-aconquija`: Exploración patrimonial funciona; el catálogo carece de período verificado para activación temporal. No inventar continuidad.
- `place:lugar-ind-llullaillaco`: Exploración patrimonial funciona; el catálogo carece de período verificado para activación temporal. No inventar continuidad.
- `place:lugar-ind-quilmes-ciudad-antigua`: Texto y período analítico disponibles; ninguna coordenada independiente verificada. Continúa deliberadamente sin punto.

No se requieren invenciones para cerrar estos faltantes. Se mantiene además ausencia de itinerarios de las ocho expediciones, localización independiente de combates sin coordenadas y polígonos administrativos no acreditados. La evidencia indígena no se transforma en duración de pueblos ni áreas étnicas. Sitios protegidos conservan su política y la diferencia entre revisión/público.

## 13. Publicación, identidades y derechos

303 originales+1 componente, 304 hashes editoriales sin cambios. Seis retenciones exactas y cero aprobaciones reales. Los 367 archivos protegidos y las 170 capturas originales verificadas permanecen intactos; también los 751 archivos originalmente sin seguimiento. E18 y los checkpoints se conservan.

La publicación real sigue bloqueada por autorizaciones/derechos. El sintético se crea en copia temporal con autorizaciones exclusivas del fixture: no publica ni contamina el ledger. Navegador público final: tres casos (Solís/Mayo/Tucumán), seis intentos retenidos rechazados, 25 solicitudes autorizadas, 19 JSON sin identificadores retenidos; cero errores JS/red. Ver [publico-visual.json](evidencia/v3/publico-visual.json). Los procesos solo consumen escenas/frames/documento del manifiesto; no hay respaldo de datos de revisión en público. Relaciones y signos no promueven contenidos retenidos.

## 14. Archivos y hashes afectados

Solo se cambió producción en Story, StoryMap, EsquemaDireccion y CSS histórico, y se agregaron dos módulos de presentación. No se escribieron datos, generadores de contenido, especificaciones originales, narrativa ni epílogo. Se agregaron tres archivos de pruebas y se actualizaron dos expectativas anteriores del visor. La evidencia y sus instrumentos viven en `research/e19/evidencia/v3/`.

[Hashes antes/después](evidencia/v3/hashes-fuentes.json):

| Fuente/prueba | SHA-256 final |
|---|---|
| `frontend/src/story/Story.tsx` | `ffd46843ffa009e5a1b5c5d3f6fa9ec411a7f55a2cf22a5e327caae25cbec235` |
| `frontend/src/story/StoryMap.tsx` | `bd0e84408ad5c75b934c4a66ebc5fcc564a81afda537685569bcfa7df04789b5` |
| `frontend/src/story/mapa/EsquemaDireccion.tsx` | `cc81b0ade476c41e454a7485080f4817957bb9cc57463b06dca6a340837a3d0d` |
| `frontend/src/story/mapa/narrativeProcesses.ts` | `8c66b4fb1b2f7ca653e0896dacb39b0ccc5621e5de8b34b2ada0861f77636fc3` |
| `frontend/src/map/NarrativeProcessLayer.tsx` | `f87d3c59266f69d0da8faf0a1ca59aee3bbb495f3f5be311684928e944e5fe2b` |
| `frontend/src/styles/mapa-historico.css` | `34e242c571dc45cb4c98dc9cafa37128cf94853e612bc731235cd7f1aaf255d6` |
| `frontend/tests/e19-visor.test.tsx` | `3a45c78cdf8961c12928ce4674a9d49e22deeeb865aa2289d53ecc140e5bfaa7` |
| `frontend/tests/fase6h.test.tsx` | `0dd4584aa74002b3e00ba9812a240a79f553586675c06ece613b5d7fc32e6124` |
| `frontend/tests/e19-v3-procesos.test.tsx` | `0da2988aa2741f768bf83cc23686499ef3e077151440c03b393933b4ec4b5f0c` |
| `frontend/tests/e19-v3-publico.test.ts` | `3412269bd8b4798608e5d910723467e15f7ef6603bdcc18b7c048e5c82a66a8e` |
| `frontend/tests/e19-v3-cobertura.test.ts` | `c511738909797285423d288640264525cdadb3d2be0fd2d2ea7279b1650f47d6` |

El [manifiesto final](evidencia/v3/manifiesto-final.json) enumera las evidencias con tamaños/hashes. Los cambios previos de F6C en Rail y E19-I no se atribuyen a V3. Estado Git final: 8 archivos rastreados modificados y 2.094 sin seguimiento, incluyendo el material previo y las series V3. El árbol no está limpio; no se ha creado ningún commit. La evidencia completa conservada por esta fase ocupa aproximadamente 217 MB y tiene manifiesto verificable. Las series nuevas preliminares se conservan en `capturas-iniciales/`, `capturas-intermedias/` y `capturas-pre-cierre/`; la galería enlaza la serie final `capturas/`. No sustituyen a las 170 capturas originales.

## 15. Reproducción

Desde `frontend/`: `npm run typecheck`; `node node_modules/vitest/vitest.mjs run --maxWorkers=4 --minWorkers=1 --reporter=json --outputFile=/tmp/e19-v3/vitest-cierre.json`; `npm run build -- --outDir <carpeta nueva en /tmp>`.

Desde raíz, con builds aislados ya servidos: `V3_BASE=http://127.0.0.1:4407/ node research/e19/evidencia/v3/validar-visual.mjs`; `V3_BASE=http://127.0.0.1:4407/ node research/e19/evidencia/v3/navegacion.mjs`; `node research/e19/evidencia/v3/verificar.mjs --synthetic-out <carpeta NUEVA en /tmp>`; `V3_PUBLIC_DIST=<salida sintética> node research/e19/evidencia/v3/publico-visual.mjs`.

Matriz desde frontend: `node node_modules/vite-node/vite-node.mjs --script ../research/e19/evidencia/v3/matriz.ts -- --check`. Para regenerar solamente el informe de decisiones omitir `-- --check`; nunca regenera datos históricos. Rendimiento desde raíz: `node research/e19/evidencia/v3/rendimiento.mjs`, con F6C en 4396 y V3 en 4407 y sin otras tareas propias de pruebas/capturas/builds. Los scripts no reinician servidores ajenos.

## 16. Móvil

Comprobación mínima 390×844 en 1516/1651/1982: sin controles tapados, errores o desborde horizontal. No se diseñó una versión móvil nueva ni se declara validación exhaustiva móvil/tablet. La reserva adicional de cámara es exclusiva de escritorio.

## 17. Omisiones heredadas de Vitest

- `e19-historia-1601-1775.test.ts`: H2 · 1601–1775: expectativas fechadas de la propuesta #8 1661-04-06 y 1662 — no verificable en el motor: Audiencia de Buenos Aires (AUD-BA-1661) quedó «propuesto_no_integrado» y no se integra (DECISIONES §2.2): sin ficha ni sede en el mapa.
- `e19-historia-1601-1775.test.ts`: H2 · 1601–1775: expectativas fechadas de la propuesta #9 1663-08-03 → 1671 — no verificable en el motor: Ídem: la Audiencia de Buenos Aires 1663–1672 no se integra; solo se verifica que no aparece un polígono jurisdiccional (ninguna atribución antes de 1862).
- `e19-historia-1601-1775.test.ts`: H2 · 1601–1775: expectativas fechadas de la propuesta #19 1724-1726 — no verificable en el motor: Montevideo (Wikidata, fuera del país actual) no se integra (DECISIONES §2.1); no aparece como ciudad en ninguna fecha.
- `e19-historia-1776-1809.test.ts`: H3 · 1776–1809: expectativas fechadas de la propuesta #8 1779 (año completo) — no verificable en el motor: Fuerte del Carmen 1779 sin punto ni fuente primaria: no se integra (DECISIONES §2.1); se verifica solo que no aparece un pin de Patagones antes de 1779.
- `e19-historia-1776-1809.test.ts`: H3 · 1776–1809: expectativas fechadas de la propuesta #17 1796 — no verificable en el motor: La separación de Puno (1796) es contextual sin norma ni geometría; no se integra como relación cartográfica (DECISIONES §2.3).
- `e19-historia-1810-1861.test.ts`: H4 · 1810–1861: expectativas fechadas de la propuesta #20 1833-01-02 / 1833-01-03 — no verificable en el motor: Los tres planos de Malvinas 1833 son del catálogo de control (fuera del alcance 1862–1994) y de la ficha 6E; el mapa solo pone el acontecimiento sobre Puerto Soledad, sin relleno.
- `e19-historia-1862-1913.test.ts`: H5 · 1862–1913: expectativas fechadas de la propuesta #28 1880-12-01 (sede nacional) — no verificable en el motor: La sede del gobierno nacional (Ley 19) y el episodio de Belgrano son fichas, no una organización cartográfica integrada; se verifica en #10 que no se dibuja la Capital con forma.
- `e19-historia-1914-2026.test.ts`: H6 · 1914–2026: expectativas fechadas de la propuesta #21 1982-04-25 — no verificable en el motor: Fin del control en Georgias del Sur (1982-04-25): ficha 6E sin geometría integrada.
- `e19-historia-1914-2026.test.ts`: H6 · 1914–2026: expectativas fechadas de la propuesta #22 1982-05-21.. 1982-06-14 — no verificable en el motor: «Control en disputa» propuesto sin geometría: no se integra un indicador nuevo en esta tanda (DECISIONES §3.6).
- `e19-historia-1914-2026.test.ts`: H6 · 1914–2026: expectativas fechadas de la propuesta #24 1983 — no verificable en el motor: Ausencia de 6E:p 1983 en el paquete público: la verifican las pruebas de publicación (e 19-publico-*, publico-e 7 p 3).
- `e19-historia-1914-2026.test.ts`: H6 · 1914–2026: expectativas fechadas de la propuesta #36 Transversal retenciones — no verificable en el motor: Ausencia de las retenciones en el paquete público, índices, relaciones y red: pruebas de publicación (e 19-publico-*); el motor no publica nada.

## 18. Recomendación de cierre

Revisar la galería de escritorio, especialmente la lectura del vector ilustrativo, la jerarquía de sedes/autonomías y los traslados. La implementación V3 está disponible para esa revisión y posterior consolidación; no se marca E19 estable ni se realiza commit. La consolidación deberá considerar los incrementos DOM de ciudades/atribuciones y la reserva F6C de memoria, las limitaciones cartográficas legítimas y las decisiones del autor.

Para una primera versión pública siguen pendientes aprobaciones por unidad/hash, derechos y dependencias; los faltantes de información señalados requieren decisiones editoriales/investigación específica posterior. Esto corresponde a E20 o a encargos concretos futuros, que no se ejecutaron aquí. No se exige dibujar un objeto para cada unidad ni se simula cobertura de fronteras donde solo hay referencias, sedes o atribuciones retrospectivas.
