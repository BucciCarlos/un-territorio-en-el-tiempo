# Validación reproducible de 6S

Desde la raíz del repositorio, sin red ni dependencias adicionales:

```sh
python3 -B research/ampliacion-concurso/6S-jurisdicciones-historicas/construir_csv.py
python3 -B research/ampliacion-concurso/6S-jurisdicciones-historicas/validar.py
python3 -B research/ampliacion-concurso/6S-jurisdicciones-historicas/consultar_fecha.py 1814-10-08
```

El primer comando escribe seis CSV sólo en esta carpeta. Lee el inventario existente de 6O para preservar los enlaces individuales de cuatro fuentes; no lo modifica. El segundo escribe `resultado-validacion.json` y `manifest-evidencias.json` sólo en 6S. El tercero es de lectura y emite JSON por salida estándar. `-B` evita generar cachés de Python.

## Resultado obtenido

- 63 fuentes; 48 entidades; 37 acontecimientos; 31 relaciones; 15 candidatos; 15 ventanas narrativas.
- IDs únicos y referencias cruzadas existentes.
- Fechas válidas y cronología ordenada por inicio posible de fechas parciales; creación/transformación sin intervalos invertidos.
- Orígenes de relaciones temporalmente compatibles al nivel de precisión declarado. Las vueltas desde una fase institucional a una provincia continuada se conservan; no se exige un árbol ficticio de particiones.
- Ventanas narrativas cubren 1500–1869 sin huecos ni solapamientos; **esto no prueba continuidad cartográfica**.
- Ninguna geometría declarada disponible; ningún período de geometría rellenado; ningún candidato A; 6 B, 7 C, 2 D.
- Todos los campos `publicable` siguen siendo `false`.
- Existencia de archivos documentales y evidencias locales referenciados; comprobación de los diez entregables requeridos.
- Ocho consultas en fechas de control; el evento del decreto de septiembre1814 sólo aparece desde el día10; los acontecimientos de precisión anual permanecen inciertos dentro de ese año.
- Cuatro pruebas negativas en memoria detectan referencia rota, aprobación no autorizada, fecha inválida y archivo geométrico inventado. No se escriben esas alteraciones.
- Manifest de 38 archivos de evidencia con bytes y SHA-256. Los JSON de adquisición conservan éxitos y errores; la huella certifica integridad de la copia local, no autoría ni fidelidad histórica.

`resultado-validacion.json` registra la ejecución real. Si se cambian CSV, evidencias o código, ejecutar de nuevo. El script valida las reglas de esta entrega sin aceptar que aparezca una geometría nueva por accidente; una futura ampliación con geometrías exigirá ampliar expresamente el contrato y sus controles.

## Disponibilidad de fuentes y límites del chequeo

Se verificaron por descarga el catálogo AGN, cinco PDF cartográficos, los términos del sitio, la ficha BL y copias de normas enumeradas en `adquisiciones-textos.json`. El OCR de la ordenanza está adquirido para consulta; no fue cotejado palabra por palabra con todas las páginas de la impresión antigua.

Los enlaces de Córdoba1866 y catastroBA1864 devolvieron404. El servicio de rectificación BL devolvió403. La copia solicitada al IGN Perú falló por certificado SSL; se mantuvo la referencia indexada y no se desactivó la comprobación del certificado. Algunas autoridades, referencias académicas e institucionales se conocen por extractos indexados; están identificadas como tales. Los recursos heredados no se presentan como descargas verificadas de nuevo. No hay un chequeo universal de accesibilidad remota ni garantía de permanencia.

No se validaron perímetros contra trabajo de campo, planos de deslinde ni una serie completa de normas originales. No se midieron RMSE, error métrico o incertidumbre espacial; no se inventaron valores para llenar casilleros. Las discrepancias históricas están en el informe y en filas afectadas. Ningún test concede permiso de reproducción ni aprobación editorial.

## Comprobación manual y de alcance

Se inspeccionaron visualmente las páginas cartográficas de cinco PDF AGN, distinguiendo cubiertas, proyectos, mapas y esquemas. No se generaron imágenes mediante IA. No se digitalizó ANIDA ni se añadieron fronteras actuales o censales a una fecha histórica. No se preparó carpeta de vectores vacíos para aparentar geometrías disponibles.

Las escrituras de esta tarea se limitaron a `research/ampliacion-concurso/6S-jurisdicciones-historicas/`. No se ejecutaron operaciones Git, despliegues ni contactos externos. Las descargas HTTP públicas fueron consultas documentales, no comunicaciones a personas o instituciones.
