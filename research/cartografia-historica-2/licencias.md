# Licencias — Fase 5E

14/10/2026. Comprobado en la API de Wikimedia Commons (metadatos y `revisions`), en el repositorio de Cliopatria, en la página de copyright de OHM, en los metadatos de Harvard Dataverse y en el PDF del atlas. **No es asesoramiento jurídico**: donde hay una pregunta de derecho de autor, la marco como riesgo y recomiendo consulta.

## 1. Resumen por fuente

| Fuente | Licencia declarada | Cadena de derivación / hallazgo | ¿Se puede modificar y redistribuir? | Decisión |
|---|---|---|---|---|
| F1 Virreinato c. 1783 (SVG) | **CC0** | Deriva de un PNG de 2010 (usuario «Franco-eisenhower», «dominio público», «own work» subido por otro usuario) + Natural Earth (dominio público). La cadena es corta y limpia **en papel**; la autoría original no es verificable | Sí, en teoría sin condiciones | Utilizable como cotejo. Confirmar procedencia antes de derivar |
| F2 Virreinato 1777 (SVG) | **CC BY-SA 4.0** | Deriva de: Cruz Cano 1775 (dominio público), *Virreinato del Perú (1810).svg* (**CC BY-SA 4.0**, ARPS123), *Brazil in 1822.svg* (**CC BY-SA 4.0**, Milenioscuro), Baleato 1793. **El campo «Artista» dice «Juan de la Cruz Cano y Olmedilla»** (autor de 1775), no quien dibujó el SVG: la atribución está mal cargada | Sí, con atribución y **compartir igual** | Solo cotejo. Si se derivara, la atribución correcta saldría del historial (Janitoalevic, 14 de 20 ediciones; Milenioscuro; Augusta 89; otros) |
| F3a 1816 (SVG) | **CC BY 2.5** (+ categoría GFDL) | Su ficha dice «derivado de» *Mapa ARGENTINA 1816.jpg* (BY 2.5) **y de** *Mapa ARGENTINA 1821.svg* (**BY-SA 3.0**). Una obra derivada de una BY-SA debe ser BY-SA, de modo que «BY 2.5» es **inconsistente** | Tratar como **BY-SA 3.0 mínimo** | Cotejo; no derivar |
| F3b 1821 (SVG) | **CC BY-SA 3.0** | Deriva del JPG de 2007 (BY 2.5, «pruxo») + Natural Earth. Coherente (agregar SA a una obra BY es legítimo) | Sí, con atribución y compartir igual | Cotejo |
| F4 1858 (PNG) | **CC BY-SA 4.0** | «Own work» de Half-Time919 (2024); no declara fuentes. El ráster tiene 300×580 px | Sí, con atribución y compartir igual | Referencia visual |
| F5 OHM | **CC0** por defecto; `license=*` por elemento si difiere (https://www.openhistoricalmap.org/copyright) | Algunas geometrías declaran origen en Wikipedia (`source:url`) o en un PNG de Commons **CC BY 4.0** (Liga Federal, `source:geometry`). Un dato de origen CC BY no se vuelve CC0 por subirlo a OHM | Sí. CC0 admite todo | **La muestra 1884 puede usarse**; revisar procedencia por relación antes de integrar otras |
| F6 Cliopatria | **CC BY 4.0** (`LICENSE.md`; API de GitHub: «NOASSERTION») | Datos propios del proyecto Seshat | Sí, citando al autor e indicando cambios | Contexto y contraste |
| F7 Atlas CONICET/UNCPBA | PDF: **«© 2026 – UNCPBA»**, sin licencia abierta. El pie del sitio de IGEHCS dice CC BY 2.5 AR para «los contenidos del CONICET» (aviso del sitio, no del libro) | El PDF no menciona ninguna licencia Creative Commons (comprobé el texto de las primeras 12 páginas y busqué «licencia/Creative Commons/derechos reservados» en todo el texto: nada). Cartografía de La Macchia y Tisnés | **No** hasta tener permiso escrito | Bloqueado por derechos. Usable como **bibliografía** |
| F8 Educ.ar | CC BY-NC-SA **y** «todos los derechos reservados» | Contradictorio; condiciones de uso no legibles | Solo no comercial; ambiguo | Bloqueado, solo referencia |
| X1 HGIS de las Indias | **CC BY-NC-SA 4.0** (Dataverse). Metadatos de tratados: `dc:rights` = BY-SA 4.0 | Contradicción entre repositorio y metadatos internos | NC bloquea el uso comercial y **no es compatible con BY-SA** al combinar | Bloqueado para integrar; excelente para **validar**. Pedir aclaración a los autores (Stangl) |
| X2 Rásteres de época (Commons) | «Dominio público» | Los originales (1775, 1876, 1879, 1890) son antiguos y se presume que sus autores murieron hace más de 70 años, pero **no comprobé fechas de fallecimiento**; la etiqueta de Commons la pone quien sube el archivo, no es una prueba | Sí, si la obra realmente es de dominio público | Probable; confirmar con el repositorio de origen (AGN, BN Chile, NARA, IGA) |
| X3 Mapas «aficionados» | CC0 / BY / BY-SA | Sin fuentes citadas | Sí | No se usan |
| ANIDA | CC BY-NC-ND 4.0 (fases previas) | **Excluida.** No se extrajo, calcó ni redigitalizó nada | No | Fuera |

## 2. Obligaciones concretas de CC BY-SA (F2, F3, F4 y cualquier derivado)
1. **Atribución.** Nombrar a los autores reales (no solo al autor del mapa de época), dar título, enlace al archivo y a la licencia, y **indicar si se modificó**. El historial de cada archivo en Commons dice quién editó.
2. **Compartir igual.** Un trazado, georreferenciación o vectorización de un mapa BY-SA es una **adaptación**: debe publicarse bajo la misma licencia o una compatible. Para adaptaciones de BY-SA 3.0, Creative Commons admite BY-SA 4.0 como licencia compatible (conviene reconfirmarlo en https://creativecommons.org/compatiblelicenses).
3. **No restringir.** No se puede sumar medidas técnicas ni términos que impidan reutilizar la adaptación.
4. **El contagio tiene un límite que no resuelvo aquí.** Poner una imagen BY-SA junto a otras capas puede ser una obra colectiva; derivar polígonos a partir de ella es una adaptación. Si un polígono derivado de F2/F3/F4 se fusionara en una misma tabla con datos CC0 o CC BY, **toda esa tabla** quedaría con la obligación de compartir igual. Recomiendo **no mezclar**: una capa por fuente, cada una con su propia ficha de licencia.
5. **Incompatibilidades.** BY-SA no se combina con CC BY-NC-SA (HGIS) ni con ODbL (si algún dato viniera de OpenStreetMap). Un dato CC0 puede incorporarse a una obra BY-SA sin problema; al revés no.

## 3. Obligaciones del resto
- **CC0 (OHM, F1):** ninguna legal. Se recomienda citar a OpenHistoricalMap y fijar versión/fecha de captura (la base cambia a diario).
- **CC BY 4.0 (Cliopatria):** citar al proyecto y al artículo de construcción (DOI 10.1038/s41597-025-04516-9 según el README; no abrí el artículo), enlazar la licencia, indicar cambios.
- **CC BY 2.5 / BY-SA 3.0 (F3):** misma lógica; las versiones viejas piden mantener el aviso de copyright y el enlace a la licencia.

## 4. Riesgos que quedan abiertos
1. **Autoría del ráster original de F1** (usuario sin página en Commons).
2. **Licencias inconsistentes en F3a** y metadatos contradictorios en HGIS.
3. **El «CC0 de OHM» no depura el origen**: hay geometrías de OHM declaradas como derivadas de Wikipedia o de un PNG CC BY 4.0.
4. **Derecho de autor sobre el trazado de límites históricos.** Una frontera es un hecho; el dibujo concreto de un autor puede ser original. No lo resolví: por eso la muestra se arma desde **un texto legal primario** (Ley 1532) y una geometría CC0, y no calcando F1–F4.
5. **Aviso «CC BY 2.5 AR» de CONICET** podría extenderse al atlas, pero no hay texto que lo diga. Recomiendo escribir a IGEHCS/UNCPBA (https://igehcs.conicet.gov.ar) y pedir una declaración expresa para los mapas.
6. **Vigencia:** todo esto vale al 14/10/2026. Commons y OHM se editan continuamente; guardar la versión (`ohm_version`, fecha y `oldid` de Commons).
