# Validaciones reproducibles — 6N

Biblioteca estándar de Python 3; desde la raíz del repositorio:

```sh
python3 -B research/ampliacion-concurso/6N-auditoria-cartografica/scripts/validar_6n.py
python3 -B research/ampliacion-concurso/6N-auditoria-cartografica/scripts/probar_rechazos.py
```

El primer comando comprueba **17 controles** y solo escribe `6N/validacion.json`. El segundo ejecuta **16 pruebas negativas** en memoria. No requieren red ni ejecutan scripts del frontend. No modifican investigaciones ni estados de publicación.

Los controles cubren 102 insumos, 20 filas de matriz, diez observaciones completas, cinco capturas existentes, seis archivos de código conservados en instantánea, doce consultas de metadatos —once capturadas—, licencias específicas de tres conjuntos HGIS, cadena ANIDA, aviso NC-ND, ausencia de features/consultas de extracción e integridad de la entrega. Las pruebas negativas rechazan promociones de publicación/1884/áreas indígenas, fuentes o precisión ausentes, habilitación de integración, pérdida de observaciones/coste/evidencia/riesgo, prioridad inválida, sustitución de licencia NC-SA y features incrustados.

**No se comprueban mediante estas pruebas:** verdad histórica, metodología GIS que no se ejecutó, permiso de terceros, alcance jurídico de cesión, exactitud geodésica o aspecto de la versión final 6M. Las imágenes se vieron manualmente; su hash no demuestra una interpretación visual.

## Trabajo paralelo

`instantanea-codigo.json` conserva texto y SHA-256 de los seis archivos leídos. El validador comprueba esa instantánea y avisa si los archivos actuales difieren. Una diferencia legítima por 6M **no invalida automáticamente esta auditoría de la captura/documentación anterior**, y no se restaura ningún archivo. Los informes y capturas de antecedentes sí quedan fijados en `insumos.sha256.json`; si cambian, revisar la deriva.

## Regeneración controlada

- `preparar.py` materializa matriz, fuentes y observaciones desde el dictamen explícito; no consulta la red ni produce geometrías. Vuelve a fijar insumos: ejecutar primero el validador y no regenerar para ocultar diferencias.
- Los cinco informes son síntesis editorial de fuentes y capturas; no se regeneran como si una prueba estructural probara sus conclusiones.
- `capturar_metadatos.py [nombre.json]` es opcional y de red. Captura solo endpoints de configuración/metadata/avisos enumerados. No se ejecuta al validar. Repetir cambia fecha/estado/bytes y requiere comparar el expediente.
- `sellar.py` conserva huellas de insumos y actualiza únicamente el manifiesto de entregables, después de cambios autorizados en 6N.

Los controles estructurales no habilitan contenido: todas las filas conservan `publicable=false`, revisión humana pendiente y ninguna nueva frontera política ni área indígena declarada lista.
