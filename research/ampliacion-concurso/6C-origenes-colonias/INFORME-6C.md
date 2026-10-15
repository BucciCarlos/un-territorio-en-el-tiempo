# Fase 6C — Orígenes y formación colonial del territorio

**Corte de investigación: 15/10/2026.** Paquete de investigación; no es material aprobado ni listo para publicar. Todos los eventos conservan `publicable: false`. No se descargaron recursos gráficos; `recursos/` queda reservado para activos con licencia verificada.

## Síntesis y uso editorial

La secuencia propuesta comienza con una introducción breve a sociedades y territorios anteriores a la colonización, sin dibujar fronteras étnicas ni proyectar sobre el pasado el contorno nacional actual. Luego sigue la creación de asentamientos españoles, las mudanzas y refundaciones, y los cambios de jurisdicción que desembocan en el orden de intendencias vigente en 1810. Una ciudad española fue un nodo de conquista, gobierno y circulación; no significa que el lugar estuviera vacío ni que su jurisdicción equivaliera a control uniforme.

Los antecedentes 5F, 5H y 6B se leyeron. 5F no provee puntos cartográficos de eventos (sus registros quedan sin localizar); 5H no investigó fundaciones coloniales y señala falta de fuentes indígenas leídas en su propio alcance; 6B recomienda no asociar automáticamente eventos y capas. 5G documenta que los polígonos abiertos pre-1884 auditados son inadecuados o pendientes, y que aun su candidato de virreinato hereda bordes cartográficos cuestionables. No se reutilizan esas geometrías.

## Introducción precolombina: guion de apertura

Mucho antes de que la Corona española organizara gobernaciones, en las regiones que hoy quedan dentro de Argentina vivían sociedades diversas, con historias largas y conexiones que excedían límites actuales. En los Andes y el Noroeste hubo comunidades agropastoriles, aldeas y centros de ocupación de distinta escala; en ciertas épocas, sectores quedaron incorporados a redes estatales incas. En las sierras centrales, los valles, el Litoral, el Chaco, las pampas y la Patagonia hubo otras formas de asentamiento, movilidad, intercambio y organización. Los nombres arqueológicos, etnónimos y categorías coloniales no son intercambiables ni trazan fronteras nítidas.

El Atlas histórico y geográfico del CONICET describe una pluralidad de trayectorias en el Noroeste y recuerda que la arqueología participa en historias y reivindicaciones de pueblos que siguen vivos. El estudio colaborativo de Flores y Acuto propone hacer dialogar arqueología y voces indígenas. En consecuencia, esta introducción debe leerse como síntesis provisional basada sobre todo en investigación académica; no sustituye voces, memorias ni autorrepresentación indígena. No hay aquí polígonos de pueblos, ni una lista cerrada que represente todo el actual territorio.

## Cronología candidata y nivel de confianza

`eventos.candidatos.json` contiene registros narrativos, no una secuencia exhaustiva. Para Santiago del Estero se preserva el problema historiográfico entre el asentamiento de El Barco (1550, Núñez del Prado) y la fundación que se conmemora en 1553 (Francisco de Aguirre); no se codifican como una misma acta ni se elige una continuidad jurídica automática. San Miguel de Tucumán y Santa Fe se muestran con dos emplazamientos. Córdoba distingue acto inicial y traza/emplazamiento de agosto. Buenos Aires 1536 y 1580 son dos acontecimientos diferentes, con abandono intermedio del asentamiento de Mendoza. Salta conserva discrepancia 1580/1582 en la bibliografía: se prioriza 1582 como fecha de fundación asentada en fuentes consultadas y se registra la alternativa.

La selección incluye además Mendoza, San Juan, La Rioja, Jujuy, Corrientes, San Luis, Catamarca, Londres, Esteco y Orán. Son relevantes los intentos fallidos o efímeros: no toda fundación produjo continuidad urbana. Los registros de la secuencia principal están asociados a referencias académicas o institucionales de la columna `sources`; los niveles de certeza distinguen día documentado/referido, año y fecha disputada. No son todos los asentamientos pertinentes: quedan por investigar, entre otros, Barco I–III y Santiago, Londres y sus traslados, Talavera/Esteco, Ciudad de Vera, reducciones y misiones guaraníes, fuerte de Sancti Spiritu y poblaciones indígenas preexistentes.

### Cambios institucionales

- **Gobernación del Tucumán (1563):** el texto académico consultado describe la consolidación del gobierno junto con la cadena de ciudades y las dependencias respecto de Lima/Charcas. La gobernación no era una provincia nacional actual.
- **Cuyo:** Mendoza, San Juan y San Luis se fundaron desde la gobernación de Chile y quedaron bajo ella antes de su integración al Virreinato rioplatense; no deben colorearse retrospectivamente como una unidad argentina estable.
- **Gobernaciones del Río de la Plata y Paraguay:** el AGN ofrece contexto institucional sobre gobernadores, corregidores, cabildos y pueblos de indios. Las jurisdicciones fueron cambiantes y superpuestas.
- **Virreinato del Río de la Plata (1776 provisional; organización consolidada por disposiciones de 1777):** unidad monárquica de gran extensión, con capital en Buenos Aires, formada con distritos que antes dependían de Perú/Charcas y Chile. No era “Argentina” ni un territorio controlado de forma homogénea. Se cita como hecho jurídico-administrativo; no se dibuja su contorno.
- **Ordenanza de Intendentes (1782), modificaciones de 1783 e implantación desde 1784:** ocho intendencias —Buenos Aires, Paraguay, Córdoba del Tucumán, Salta del Tucumán, La Plata/Charcas, Potosí, Cochabamba y La Paz— además de gobiernos subordinados. Córdoba recibió Cuyo; Salta reunió ciudades del antiguo Tucumán. La división es administrativa. El Atlas de misiones (IAPH/UNLP) y estudios académicos se leyeron; el mapa esquemático institucional de ANIDA no se reutiliza como dato legal.
- **1810:** la Revolución de Mayo inicia una disputa por autoridad y representación dentro de la monarquía en crisis; no es la independencia declarada ni la creación de un Estado nacional consolidado. Se incluye como umbral temporal, no como frontera territorial.

## Localización y cartografía

No se encontró en las fuentes académicas consultadas un conjunto consistente de coordenadas de emplazamientos fundacionales. `localidades.geojson` contiene una FeatureCollection vacía a propósito. No usar centroides de las ciudades actuales para representar sitios históricos, especialmente Cayastá/Santa Fe, Ibatín/San Miguel del Tucumán o los sitios sucesivos de El Barco/Santiago. Las fichas informan el área/localidad histórica en texto y proponen acercar la cámara solo después de geocodificar con un documento topográfico, excavación publicada o inventario patrimonial institucional.

Las jurisdicciones se narran por nombre y dependencia, no como polígonos. Un mapa del virreinato o de las intendencias tiene que acreditarse como interpretación cartográfica y llevar fecha/autor/leyenda; no convierte automáticamente límites reclamados en control. Ningún mapa histórico fue descargado o copiado en esta fase.

## Fichas narrativas para la integración posterior

Cada evento incluye `narrative.camera`, `narrative.highlight`, `narrative.dateLabel` y `narrative.whyItMatters`. Secuencia sugerida: plano regional precolonial sin fronteras → destacar nodo colonial documentado → mostrar cambio de emplazamiento solo cuando la fuente lo respalde → alejar al ámbito de gobernación/virreinato/intendencia como esquema interpretativo claramente separado. La cámara permanece sin coordenadas numéricas hasta validar el punto; no animar viajes ni áreas de dominio inferidas.

## Pendientes de investigación/revisión

1. Leer actas y probanzas de fundación conservadas en archivos o ediciones críticas; resolver diferencias de fechas, nombres y continuidad entre Barco/Santiago.
2. Completar bibliografía específica para San Juan, Jujuy, Buenos Aires 1536/1580, Salta, Santa Fe y ciudades trasladadas; transcribir localizadores de las obras enteras, no solo resúmenes de catálogo.
3. Buscar fuentes de autoría indígena y participación/consulta con organizaciones, sin presumir autorización. No publicar representación de pueblos sin esa revisión.
4. Georreferenciar sitios originales con estudios arqueológicos/patrimoniales; registrar método, escala y error. Los puntos urbanos actuales no sirven por defecto.
5. Obtener/transcribir los textos legales de creación y modificación jurisdiccional y compararlos con mapas coetáneos antes de proponer cualquier polígono.
6. Verificar derechos por componente antes de reproducir mapas, documentos, fotografías, planos o ilustraciones. La consulta bibliográfica no autoriza reutilización de imágenes.

## Fuentes y reproducibilidad

`fuentes.csv` registra URL, autoría/editor, naturaleza, partes efectivamente leídas, fecha de consulta (15/10/2026), licencia conocida/pendiente y usos. En una referencia web, la publicación en un repositorio académico no implica licencia abierta. No se guardaron descargas; por ello no hay hashes de activos externos. `verificacion.sh` comprueba estructura, trazabilidad, estado de publicación y consistencia básica con Python estándar. Pasa controles mecánicos, no valida verdad histórica, licencias ni revisión humana.
