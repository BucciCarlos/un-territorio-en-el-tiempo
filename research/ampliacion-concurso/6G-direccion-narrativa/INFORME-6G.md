# Fase 6G — Dirección narrativa, cronología maestra y plan de integración

**Corte: 15 de octubre de 2026.** Esta entrega convierte los paquetes 5D, 5F–5H y 6B–6F en una arquitectura de contenido para integrar después de 6A. No investiga de nuevo la historia, no modifica la interfaz ni reemplaza fuentes. Toda escena es candidata a revisión; el paquete permanece `publicationApproved=false`.

## Resultado

- **7 capítulos**, alineados con la agrupación temporal de 5D.
- **20 escenas maestras**, dentro del rango solicitado, con 10 escenas de Malvinas anidadas como pasos ampliables del capítulo especial.
- Secuencia asimétrica: capítulo colonial desarrollado; revolución/independencia y organización estatal con profundidad; precolombino breve; siglo XX selectivo; Malvinas con acceso destacado y revisión sensible.
- Símbolos en el contexto de sus acontecimientos (1812–1816), con ampliaciones sobre el sol y la estandarización posterior. Los campeonatos de 1978, 1986 y 2022 quedan en una capa cultural opcional y apagada.
- Contrato de consumo aditivo para 6A/5D y 6B; estados `pending`, `not_approved` y relaciones cartográficas `none` preservados.
- Validador reproducible de sintaxis, referencias, conteo, orden de las diez subescenas, coordenadas y gates. Su `PASS` no confirma los hechos ni derechos.

## Inventario consolidado y equivalencias

Los 131 registros brutos son 23 (6C) + 48 (6D) + 51 (6E) + 9 (6F). Esta suma cuenta filas de paquetes: **no equivale a hechos independientes**. La consolidación 6G se expresa como referencias cruzadas, no como edición de los paquetes:

- `mayo-1810-threshold` (6C) y `h04-mayo` (6D) narran la Revolución de Mayo. 6C aporta el límite interpretativo explícito —no es independencia—; 6D desarrolla la secuencia de autoridad.
- `intendencias-1782-1784` (6C), `ordenanza-intendentes-1782` (5H/6B) y el hito 1782 ya cargado en 5D representan el mismo proceso documental con escalas de fecha distintas (norma, reforma, implantación). La escena s05 enlaza las fuentes y mantiene el intervalo.
- Hay **12 IDs compartidos de manera exacta entre 6D y 5H/6B**: `pacto-pilar-1820`, `tratado-cuadrilatero-1822`, `ley-fundamental-1825`, `acuerdo-san-nicolas-1852`, `constitucion-1853`, `pacto-flores-1859`, `ley-28-1862`, `ley-947-1878`, `ley-1532-1884`, `ley-14037-1951`, `ley-14408-1955` y `ley-23775-1990`. Se tratan una vez en el relato y preservan ambas procedencias. Además, 6D declara 33 IDs retomados de 5F y describe los casos compuestos que no repite: `h21-cepeda-pilar` se separa en batalla + Pacto del Pilar; `h27-caseros-acuerdo` en batalla + Acuerdo de San Nicolás; `h29-cepeda-flores` en batalla + Pacto de Flores; `h35-territorios` remite a la ficha específica de Ley 1532. 6D deja Virreinato/Intendencias fuera de la ventana 5F y documenta que la Ordenanza se excluye allí como antecedente; 6G conserva la relación conceptual sin presentar dos veces el mismo hito.
- `h26-malvinas-1833` (6D) y el conjunto 6E `h1833-02`, `h1833-03`, `h1833-16` y `h1833-protesta` se solapan en el acontecimiento general, pero 6E desglosa fechas, documentos y personas. 6G privilegia ese desglose dentro del capítulo Malvinas; el resumen 6D no se añade como escena duplicada.
- `ley-14408-1955` (5H/6D) y `ley-14408-provincializaciones-1955` (6F) son el mismo proceso legal con IDs y fuentes de paquete distintos. Se remiten desde s16 sin duplicar. Ley 14.037 (1951) y Ley 23.775 (1990) ya existen en 5H/6D; 6F ofrece contexto complementario, no nuevas copias del evento.
- Los símbolos son nueve registros heterogéneos de 6F: cuatro hitos institucionales, dos símbolos/desarrollos normativos adicionales según detalle del archivo y tres finales deportivas. La capa no debe agregarlos todos a la cronología territorial.
- Varias secuencias 6D tienen registros compuestos y ampliaciones `b-*` de batalla. No son paradas nuevas salvo decisión futura. El paquete excluye rutas sin fuentes de itinerario y deja vacíos sus GeoJSON.

`matriz-consolidacion.csv` permite recorrer las 131 filas originales, sus fechas textuales, fuentes, clúster de equivalencia, asignación a escena y gate original. Una fila con `secondary_or_deferred` queda identificada para expansión o revisión posterior; no es un descarte ni una autorización para mostrarla.

Los períodos 5D quedan en orden I–VII. La arquitectura no fuerza toda la nueva investigación a ser una cronología lineal: separa la trama de símbolos, la capa cultural y el hilo Malvinas. La correspondencia completa, las fuentes por escena y las reservas están en `cronologia-maestra.json` y `storyboard.md`.

## Evidencia geográfica y recursos

6C y 6D entregan GeoJSON vacíos; las fundaciones y conflictos se conservan como ciudad, río, región o teatro descrito por sus fuentes, sin coordenada inventada. En 6E hay topónimos/ubicaciones candidatas, varias sin georreferenciación o con precisión desigual; no se activan como marcador por la sola existencia del archivo. En 5G, las geometrías anteriores a 1884 no superaron la revisión. La capa 1884 tiene seis de nueve jurisdicciones y conserva aproximación/procedencia incompleta; 6B recomienda no activarla inmediatamente. Georef es contemporánea, CC BY 4.0 y debe llevar atribución y aviso de modificación.

No hay imagen, facsímil, mapa, grabación o partitura autorizados para esta propuesta. No se incorporan imágenes generadas por IA. Los derechos se revisan por cada obra/componente, incluidos textos de transcripciones, documentos digitalizados, objetos de museo y bases de lugares.

## Fuentes reutilizadas

Catálogos leídos: 6C 22 fuentes; 6D 84; 6E 41; 6F 31; 5H 53; 5F reporta 70 referencias. **Son 301 entradas de referencia entre paquetes, no 301 obras únicas ni 301 lecturas completas.** Hay herencia y duplicación entre catálogos; los grados de lectura y licencias son distintos. Se citan por código/ID en storyboard y se remite a sus localizadores originales. Se leyeron además los contratos 5D/6B y conclusiones de 5G. La revisión de 5F se limita a su contrato e informes de alcance usados para no importar sus 40 candidatos como lista nueva.

## Publicación hoy: decisión con gates

No puede declararse publicable una escena por su inclusión en esta arquitectura. Antes de mostrar contenido histórico se requiere decisión editorial e histórica por acontecimiento, revisión de los casos indígenas con especialistas y voces pertinentes, prueba geográfica para cualquier marcador/capa, revisión jurídica y de derechos, y aprobación final registrada. Un contenido puede presentarse en maqueta interna con estado pendiente; la publicación queda bloqueada hasta completar las decisiones aplicables.

La ruta prioriza: congelar hashes de paquetes, resolver la integración con la interfaz real de 6A, revisar las filas de mayor impacto, redactar y aprobar textos, despejar derechos, aprobar/retirar recursos cartográficos, ejecutar los validadores reales de 5D/GIS y el build/inspector de la fase integrada, revisar en móvil/accesibilidad y confirmar estados antes de cualquier publicación. 6G no publica ni despliega.

## Reproducción

Desde la raíz del repositorio:

```sh
python3 -I research/ampliacion-concurso/6G-direccion-narrativa/generar_storyboard.py
python3 -I research/ampliacion-concurso/6G-direccion-narrativa/validar_6g.py
```

`validar_6g.py` comprueba integridad estructural y preservación explícita de gates. No verifica verdad histórica, licencias ni compatibilidad real con una interfaz 6A que aún no se ha inspeccionado.
