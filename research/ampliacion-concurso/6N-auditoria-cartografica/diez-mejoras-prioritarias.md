# Diez mejoras prioritarias — auditoría independiente

**Base visual: cinco capturas 6J, no la versión final de 6M.** Código leído y conservado en `instantanea-codigo.json`. Verificar qué resolvió Sonnet antes de aplicar cambios. No se tocó código.

Costes: Estimaciones de un desarrollador familiarizado con el proyecto; horas de implementación excluyen permisos, revisión histórica y validación. No son promesas ni suma obligatoria.

## 1. N01 · P0 — Apagar la referencia provincial por defecto

- **Problema:** En s05 el mapa actual y sus rótulos dominan una escena de 1776–1784.
- **Evidencia:** V1; instantánea Story.tsx showProvinces y scenes.ts NO_PROVINCES
- **Recomendación:** Interruptor independiente conservado; inicio apagado en historia y aviso breve al activarlo.
- **Riesgo:** Anacronismo visual pese a leyenda correcta.
- **Coste aproximado:** 1–2 h
- **Posibilidad antes del cierre:** Sí, tras revisión de presentación

## 2. N02 · P0 — Dar protagonismo al mapa histórico cuando exista; base física mientras falte

- **Problema:** La silueta nacional actual rellena de azul reaparece en épocas previas al Estado.
- **Evidencia:** V1 y V4; instantánea outline.ts: contorno derivado de base censal
- **Recomendación:** Separar base física, capa histórica fechada y referencia actual. Preparar Natural Earth tierra/costa como contexto sudamericano, sin límites de países. Para hoy atenuar contorno actual y declarar ausencia de capa histórica.
- **Riesgo:** Confundir forma actual con resultado ya existente; nuevos datos requieren QA.
- **Coste aproximado:** 2–4 h para atenuación; 1–2 jornadas para nueva base física
- **Posibilidad antes del cierre:** Solo atenuación/aviso; base nueva condicionada a preparación

## 3. N03 · P0 — Separar cuatro significados territoriales en leyenda y tiempo

- **Problema:** Un cambio de ley o categoría puede parecer expansión de ocupación.
- **Evidencia:** 5G/6B; matriz TN1884, VIR1782, TF1990; V1 leyenda genérica
- **Recomendación:** Rotular por capa presencia, jurisdicción nominal, reclamo o control documentado; fecha del acto separada de fecha de evidencia; cortes discretos sin interpolar fronteras.
- **Riesgo:** Animar crecimiento de superficie sin fuente, o hacer desaparecer presencia indígena al cambiar jurisdicción.
- **Coste aproximado:** 3–6 h para etiquetas/cortes; reconstrucción GIS adicional no estimada
- **Posibilidad antes del cierre:** Etiquetas sí; nuevas fronteras no

## 4. N04 · P0 — Excluir geometrías y contenido condicionados de selección pública

- **Problema:** Tener botones de revisión o un dato en una fecha no lo habilita para publicación.
- **Evidencia:** 6K/6L; s13, 1884, p1983; h1841 asignado a paso de 1833
- **Recomendación:** Selección explícita por ID/versión; no heredar permisos del padre. Mantener 1884 fuera. Resolver año principal y acontecimientos fuera de intervalo antes de estilizar.
- **Riesgo:** Una presentación convincente amplifica afirmaciones sin respaldo.
- **Coste aproximado:** 3–6 h de filtro/consistencia, más decisiones humanas
- **Posibilidad antes del cierre:** Contrato revisable; implementación y autorización pendientes

## 5. N05 · P1 — Tratar presencia indígena como evidencia temporal persistente

- **Problema:** La apertura breve puede quedar seguida de un mapa estatal continuo; un blur podría sugerir densidad inventada.
- **Evidencia:** 6C/5C revisión indígena; fuentes CALCHAQUI, INCA y SALINAS
- **Recomendación:** Mantener referencias documentadas a lo largo del recorrido. Piloto Calchaquí con registros fechados y retornos; definir semántica y extensión antes de suavizar bordes. No crear manchas para el estreno.
- **Riesgo:** Homogeneización étnica, falsa densidad o desaparición automática.
- **Coste aproximado:** 2–4 h de texto/leyenda; al menos 5–10 jornadas de investigación GIS más revisión externa para piloto
- **Posibilidad antes del cierre:** Solo relato/contexto revisado; áreas no

## 6. N06 · P1 — Enfocar localidades sin dominar con límites actuales

- **Problema:** En s04 predominan superficies y fronteras de hoy; el caso Ibatín sigue sin destino.
- **Evidencia:** V4; 6I clases y nueve eventos pendientes
- **Recomendación:** Ocultar rótulos provinciales al acercar; mostrar nombre/fecha/precisión del lugar. Comparar sitios trasladados mediante pasos documentados sin líneas de itinerario.
- **Riesgo:** Presentar una ciudad actual como fundación antigua o inventar trayecto.
- **Coste aproximado:** 3–5 h
- **Posibilidad antes del cierre:** Sí para destinos ya respaldados, tras revisión

## 7. N07 · P1 — Dar forma documental a las transformaciones jurídicas

- **Problema:** Símbolos y actos sin vuelo mantienen un gran mapa actual detrás; fechas compiten.
- **Evidencia:** V5: 1818–1944 frente a hitos 1816/1985; s09/malvinas-05/malvinas-09
- **Recomendación:** Pausas con fecha, documento y consecuencia tipográfica; distinguir creación, adopción y norma. Usar textos de 6L cuando se revisen, sin facsímiles no autorizados.
- **Riesgo:** La ausencia de movimiento parece fallo o se compensa con un mapa engañoso.
- **Coste aproximado:** 3–6 h
- **Posibilidad antes del cierre:** Sí, con revisión de versiones textuales

## 8. N08 · P1 — Reducir competencia de controles en móvil

- **Problema:** La captura de 320 px concentra controles, chips, foco y navegación; se corta texto y se ve parte del enlace Contexto.
- **Evidencia:** V2, captura 6J; no prueba de dispositivos reales ni de 6M
- **Recomendación:** Un bloque de lectura y un control de detalle; conservar acceso claro al mapa, precisión y fuentes. Revisar 320×568 y 390×844 con texto ampliado.
- **Riesgo:** Pérdida de contexto y lectura geográfica; esconder cautelas relevantes.
- **Coste aproximado:** 4–8 h más revisión visual
- **Posibilidad antes del cierre:** Sí, requiere comprobación visual de 6M antes de actuar

## 9. N09 · P1 — Mantener Malvinas como hilo geográfico y documental diferenciado

- **Problema:** El resaltado luminoso del archipiélago convive con el relleno nacional; Georgias/Sandwich quedan fuera del encuadre.
- **Evidencia:** V3; 6J §3; 6I contrato de Malvinas
- **Recomendación:** Resaltado de foco sobrio sin sugerir control. Mostrar accesos separados para historia/guerra/posguerra; nota espacial y, solo con base verificada, localizador físico regional.
- **Riesgo:** Color leído como adjudicación, posiciones de guerra inventadas o equivalencia entre archipiélagos.
- **Coste aproximado:** 3–6 h de presentación; localizador nuevo requiere datos y QA adicionales
- **Posibilidad antes del cierre:** Cambios de foco/texto sí; geometrías nuevas pendientes

## 10. N10 · P2 — Concentrar la lectura y dejar censos como experiencia complementaria

- **Problema:** La navegación mezcla capítulos, 30 escenas, chips, símbolos y acceso destacado a censos; la cronología vuelve de 1990 a 1764.
- **Evidencia:** V1/V3/V5; estructura 6G: 20 maestras y 10 pasos anidados
- **Recomendación:** Una idea y un hito principal por escena; fechas dentro de capítulo, Malvinas con numeración propia y regreso claro. Censos e hitos culturales voluntarios, sin cerrar el relato territorial con resultados deportivos.
- **Riesgo:** Sobrecarga y lectura falsa de una escala temporal proporcional o continua.
- **Coste aproximado:** 3–6 h
- **Posibilidad antes del cierre:** Sí, sujeto a revisión del recorrido final de 6M

## Orden de trabajo sugerido

N01 → N02 en variante mínima → N03/N04 → N08. Luego N06/N07/N09/N10 según revisión de 6M. N05 requiere dos ritmos: contexto y continuidad documentados ahora; superficie difusa solo después de investigación y revisiones. No sumar todas las estimaciones como compromiso de entrega ni reducir control histórico por el plazo.

Las cinco capturas están identificadas por ruta y SHA-256 en `evidencia-visual.json`; los códigos V1–V5 permiten localizar cada observación. N01/N02 cambian la jerarquía contemporánea, N03 la semántica territorial y N04 la autorización de selección: son problemas distintos. Todas las recomendaciones son propuestas, no aprobaciones.
