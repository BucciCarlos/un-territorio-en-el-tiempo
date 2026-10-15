# Validaciones reproducibles de 6K

Estado de ejecución al entregar: **16 comprobaciones de integridad PASS y 15 pruebas de rechazo PASS**. No certifican verdad histórica, exactitud métrica, derechos ni aprobación humana.

## Ejecución de lectura

Desde la raíz del repositorio, con Python 3 y biblioteca estándar:

```sh
python3 -B research/ampliacion-concurso/6K-auditoria-editorial/scripts/validar_6k.py
python3 -B research/ampliacion-concurso/6K-auditoria-editorial/scripts/probar_rechazos.py
```

El primer comando solo escribe `validacion.json` dentro de 6K; el segundo ejecuta mutaciones en memoria. Ninguno consulta red, cambia originales o modifica estados. Un cambio de insumos o de entregables produce FAIL; no regenerar huellas para ocultarlo.

## Lo que se comprueba

- Identidad SHA-256 de los 52 insumos fijados y de las 18 huellas históricas de 6I.
- Cobertura exacta de las 20 maestras y 10 subescenas, estados pendientes y cuatro clases permitidas.
- Correspondencia con identidades, fechas originales, referencias, destinos y clases geográficas de 6G/6I.
- Conteos de dictámenes y geografía, 97 registros originales por puntero y sus duplicaciones; 113 fichas seleccionadas con lectura declarada.
- Reconstrucción determinista de diez filas de las 22 fuentes 6C, sin otros cambios de contenido; constatación de la URL S06 mal trasladada a 6I.
- Los 36 puntos de 6I siguen no publicables y sin permiso de marcador de acontecimiento.
- Presencia de los informes y límites de los cinco cotejos nuevos; integridad de los entregables sellados.

Las quince pruebas negativas comprueban rechazo de: publicación activada, aprobación simulada, clase inválida, prioridad inválida, precisión promovida, destino inventado, referencia inventada, fecha original cambiada, decisión vacía, ID duplicado, escena ausente, ficha ausente, lectura indebidamente promovida, cambio ajeno en reconstrucción bibliográfica y registro histórico alterado.

## Regeneración controlada

`construir_auditoria.py` contiene el dictamen editorial explícito y produce CSV/JSON. `redactar_informes.py` produce los documentos y el registro de cotejos. Ambos escriben solamente en 6K. Regenerar cambia artefactos y puede volver a fijar insumos; no es un mecanismo de revisión ni de aprobación automática. Primero ejecutar el validador y examinar cualquier deriva. Tras una modificación autorizada de 6K, `sellar_entrega.py` conserva las huellas de insumos y actualiza únicamente el manifiesto de artefactos.

No se ejecutaron pruebas ni constructores de otras fases. No se validó la integración 6J. Las huellas acreditan los insumos fijados, no un inventario exhaustivo de cambios concurrentes en el repositorio.
