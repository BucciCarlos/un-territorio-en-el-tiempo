# Cobertura del CSV INAI 20240223

Consulta: 2026-10-16. Corte del conjunto: **2024-02-23**. Preparación independiente: **no aprobado, no publicable**.

Fuente: [CSV oficial](https://datos.jus.gob.ar/dataset/32967733-0d1b-4246-a8ef-e9b84ad33b1f/resource/f9b57566-3e7c-4449-b984-49a26897eb77/download/listado-comunidades-indigenas-20240223.csv); [ficha y licencia CC BY 4.0](https://datos.jus.gob.ar/dataset/listado-de-comunidades-indigenas).

SHA-256: `e61e9b0ada3b19a23015f8a4cf50c8da1af506a416c150711ddf8b32f9769a7b`. Tamaño: 678357 bytes. 1879 líneas físicas, 1878 registros de datos y 26 columnas.

**1020 utilizables numéricamente (54.31 %); 858 sin ambos decimales (45.69 %).** No hay parejas parcialmente vacías ni otras coordenadas rechazadas por formato o rango en este corte.

Se usan solo `comunidad_latitud_decimales` y `comunidad_longitud_decimales`. Las 1020 parejas sexagesimales no vacías tienen minutos y segundos cero; se rechazan. No se geocodifica por provincia, municipio o localidad. La ventana de control es [-74,-53] de longitud y [-56,-21] de latitud: control conservador de valores, no validación territorial provincial.

## Duplicados y coincidencias

- Filas idénticas: 0 adicionales. Identificadores repetidos o vacíos: 0.
- Coincidencias de nombre normalizado y provincia: 4 grupos de dos registros. No demuestran duplicación de comunidades.
- Puntos compartidos: 1 grupo con 2 registros, IDs 38023 y 38342; 1019 puntos distintos entre 1020 registros utilizables. No desplazar ni colapsar automáticamente.
- El JSON conserva los IDs de los cuatro grupos de nombres para revisión, sin exportar coordenadas masivas.

## Distribución provincial

| Provincia según el archivo | Total | Utilizables | Sin coordenadas |
|---|---:|---:|---:|
| Buenos Aires | 70 | 65 | 5 |
| Catamarca | 11 | 2 | 9 |
| Chaco | 122 | 40 | 82 |
| Chubut | 113 | 54 | 59 |
| Corrientes | 4 | 0 | 4 |
| Córdoba | 14 | 12 | 2 |
| Entre Ríos | 3 | 2 | 1 |
| Formosa | 160 | 1 | 159 |
| Jujuy | 298 | 178 | 120 |
| La Pampa | 19 | 12 | 7 |
| La Rioja | 1 | 0 | 1 |
| Mendoza | 35 | 12 | 23 |
| Misiones | 126 | 93 | 33 |
| Neuquén | 57 | 31 | 26 |
| Río Negro | 108 | 55 | 53 |
| Salta | 521 | 301 | 220 |
| San Juan | 13 | 11 | 2 |
| San Luis | 3 | 0 | 3 |
| Santa Cruz | 10 | 7 | 3 |
| Santa Fe | 67 | 34 | 33 |
| Santiago del Estero | 103 | 93 | 10 |
| Tierra del Fuego | 2 | 1 | 1 |
| Tucumán | 18 | 16 | 2 |
| **Total** | **1878** | **1020** | **858** |

Se enumeran las 23 denominaciones presentes en el archivo; una provincia ausente del listado no se interpreta como ausencia de comunidades. Formosa tiene 1 punto utilizable entre 160 registros; la desigual cobertura espacial impide interpretar la nube de puntos como distribución de población.

## Incertidumbre y sensibilidad

- Cobertura administrativa del registro y relevamiento, no censo exhaustivo de pueblos o comunidades.
- Corte 2024-02-23: no expresa situación actual ni presencia precolonial.
- Precisión instrumental y datum no declarados en los metadatos consultados; decimales no equivalen a exactitud métrica.
- Puntos de referencia de comunidades: no centroides legales ni límites catastrales.
- Puntos compartidos y nombres coincidentes requieren revisión; no se alteran coordenadas.
- La ventana de control argentina no comprueba pertenencia a provincia ni exactitud de campo.
- Ausencia de coordenadas significa falta de información espacial en este archivo, no ausencia de comunidad.

**Recomendación:** conservar este resumen agregado como primera representación posible tras aprobación. No usar centroides provinciales. Cualquier publicación granular requiere revisar el propósito, actualización, sensibilidad territorial, representación comunitaria y las coincidencias detectadas. La condición abierta del archivo no resuelve por sí sola estas decisiones editoriales.

El ID90002 se selecciona por identificador y nombre completo, no por la cadena “Quilmes”: existe otro registro llamado Comunidad Barrio Quilmes que no es la Comunidad India Quilmes. El punto es una referencia del registro comunitario, sin prueba de que sea sede, centroide, sitio arqueológico o límite catastral. No se publica masivamente el archivo.

## Discrepancia con R2

R2 reporta 2042 líneas y Quilmes en la 2007, y transcribe otro encabezado. En los bytes recuperados hay 1879 líneas y el ID90002 está en la 1849. El diccionario recuperado documenta los 26 campos, incluidos los decimales. Sin un hash del archivo que usó R2 no se determina si hubo otra versión o un error de transcripción; se conserva el contraste y se bloquea la selección hasta revisión.

## Reproducción

```sh
python3 research/fase-7b2-datos/scripts/inai.py /ruta/externa/listado-comunidades-indigenas-20240223.csv --output /tmp/cobertura-inai.json
cmp research/fase-7b2-datos/inai/cobertura-20240223.json /tmp/cobertura-inai.json
```

El comando exige el hash auditado; un cambio de bytes requiere nueva revisión. El CSV completo permanece fuera de Git.
