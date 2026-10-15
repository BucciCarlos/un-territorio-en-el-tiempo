# Fase 4B — Dictamen

## APTO para integración interna, pero publicación condicionada

El paquete puede usarse como **candidato censal en un entorno interno**: los registros están trazados a la fuente, la diferencia de 21 está explicada, los tamaños son reproducibles y las 4.770 geometrías de salida son individualmente válidas. No se detectaron huecos cerrados nuevos. La reproducción aislada de dos cortes coincide por hash y las copias actuales del frontend coinciden con 3B.

**No queda aprobado para publicación sin resolver las condiciones siguientes. No se ha aprobado la revisión histórica humana.** La presente auditoría no publica ni cambia estados del paquete o frontend.

## Condiciones de cierre antes de publicar

| Gate | Requisito concreto | Evidencia necesaria para cerrarlo |
|---|---|---|
| 1. Fidelidad visual local | Resolver la pérdida de forma de D.E. 21 de 1960/1970 y Martín García; revisar las ocho unidades-corte con cambio de área >20 % y las 55 >5 %. | Nueva geometría con generalización adaptada/detalle por escala, o una decisión de representación que impida atribuir la forma deformada a la unidad. Comparación con fuente y revisión visual a los zooms permitidos. No basta «no apto para medir». |
| 2. Topología verificable | Sustituir la afirmación de cero solapamientos por mediciones finales con umbrales explícitos. | Recalcular intersecciones sobre los archivos finales, informar todos los pares relevantes y comprobarlos independientemente. Puede aceptarse residual para uso visual si se documenta; no presentarlo como cobertura exacta ni usarlo para análisis territorial. |
| 3. Transformaciones transparentes | Hacer visibles Montecarlo excluido, pérdida de componentes, reparaciones y relleno del hueco fuente de Santa Cruz. | Ledger de exclusiones/cambios asociado a versión y archivo, sin inventar geometrías ni declarar reparado un significado histórico desconocido. |
| 4. Permisos y procedencia | Distinguir permiso publicado por CONICET de derechos previos no auditados; no ampliar la licencia a terceros del ZIP. | Ficha/licencia/versiones/hash y lista exacta de componentes, atribución y cambios. Decisión editorial documentada sobre la reserva de insumos, o trazabilidad adicional si la política exige cadena completa. |
| 5. Revisión histórica humana | Revisar cortes, rótulos, aproximaciones y categorías por una persona competente. | Registro de revisión por corte/categoría y pendientes. Hasta entonces mantener `in_review` y `pending_validation`; nunca inferir control efectivo, fronteras políticas exactas o territorios indígenas. |
| 6. Integración real | Comprobar representación a escala nacional y de detalle, islas, orientación, legibilidad/interacción y tratamiento antártico. | QA del frontend con la versión que se vaya a publicar, hashes sincronizados y avisos visibles en pantalla y exportaciones. La lectura de código y las copias idénticas no sustituyen una prueba de interacción. |

Los límites de 5 % y 20 % se usan para **priorizar revisión**, no como estándares universales de precisión histórica. La aceptación visual debe corresponder al propósito y escala de la app. No se exige precisión topográfica a un atlas general; sí se impide que una unidad que conserva apenas el 8,8 % de su forma original se presente sin una solución específica.

## Defectos técnicos frente a límites de la fuente

**Técnicos/documentales de 3B:** generalización excesiva de algunas unidades pequeñas; afirmación de cero solapamientos incompatible con sus propios JSON y con esta medición; verificador que consulta informes con tolerancia de 1 km² sin recalcular; necesidad de documentar componentes y huecos rellenados con un método de área consistente. Son corregibles sin inventar historia.

**Inherentes a la fuente:** reconstrucción retrospectiva aproximada sobre cartografía moderna; algunas unidades nominales/artificiales; códigos cuya igualdad entre años no prueba identidad; Montecarlo de 1947 sin polígono utilizable; genealogía de insumos parcialmente documentada. No se resuelven con snap, simplificación, `make_valid` o una licencia de salida.

**Discrepancias resueltas:** los 21 registros son 20 auxiliares y una exclusión, no una pérdida accidental masiva; los tamaños comparaban distinto detalle y niveles de compresión; el ZIP sí tiene CPG UTF-8. No corresponde recuperar los 21 como nuevos polígonos del corte principal ni inflar el paquete a 111 MB para considerarlo correcto.

## Evidencias que debe recibir integración

- [Comparación y conciliación de conteos/tamaños](comparacion.md).
- [Topología, snap, componentes y casos de deformación](topologia.md), con [figura](figuras/comparacion-unidades-pequenas.png).
- [Licencias, archivos utilizados y cadena conocida](licencias.md).
- [Incidencias con acción y criterio de cierre](incidencias.md).
- [Resumen numérico](evidencia/resumen.json), [tabla por corte](evidencia/resumen-cortes.csv), [tabla por unidad](evidencia/unidades.csv), [procedencia](evidencia/procedencia.json) y diez informes `evidencia/corte-AAAA.json`.

El resultado audita la versión fijada por los hashes, no futuras regeneraciones. Una nueva versión deberá presentar su diff de datos y las pruebas pertinentes; una etiqueta de estado no sustituye esa evidencia.

## Reproducir sin escribir en las fuentes

Los scripts independientes solo escriben en `research/auditoria-censal/`. Se usó el intérprete existente de 2C con `PYTHONDONTWRITEBYTECODE=1` y `-B`, sin modificarlo. Los GIS de referencia son pyshp 2.3.1, Shapely 2.1.2 y pyproj 3.7.2. Las figuras usan Matplotlib 3.10.7 instalado en `.deps` de esta carpeta, con caché local.

```sh
PYTHONDONTWRITEBYTECODE=1 research/cartografia-abierta/.venv/bin/python -B research/auditoria-censal/scripts/auditar.py
PYTHONDONTWRITEBYTECODE=1 research/cartografia-abierta/.venv/bin/python -B research/auditoria-censal/scripts/contrastar_2c.py
PYTHONDONTWRITEBYTECODE=1 research/cartografia-abierta/.venv/bin/python -B research/auditoria-censal/scripts/huecos_fuente.py
PYTHONDONTWRITEBYTECODE=1 research/cartografia-abierta/.venv/bin/python -B research/auditoria-censal/scripts/auditar_snap.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B research/auditoria-censal/scripts/reproducir_3b.py
PYTHONDONTWRITEBYTECODE=1 research/cartografia-abierta/.venv/bin/python -B research/auditoria-censal/scripts/resumir.py
```

El último comando de reproducción 3B usa su algoritmo únicamente como **contraste de reproducibilidad**, con todos los destinos redirigidos a esta carpeta; no es el fundamento independiente de las mediciones. No ejecutar directamente `data/scripts/run_all.sh` ni `07_verify.py` bajo este encargo, pues escriben en `data/`.

El control de escrituras compara los hashes de la línea base fuera de esta carpeta con el estado final: [resultado](evidencia/estado-final.json). Los archivos de data y 2C auditados están sin cambios. Se detecta actividad concurrente en frontend (cambios, altas y bajas); no se atribuye su autor mediante hashes ni se revierte. Mis comandos escribieron solo artefactos de proyecto dentro de esta carpeta. La comprobación de workspace inmóvil falla y queda registrada; las verificaciones técnicas del paquete siguen pasando porque sus entradas no cambiaron. No hubo commits, push, despliegue ni contacto institucional desde esta auditoría.
