# Evidencia conservada — no es un directorio de recursos aprobados

Todos los archivos se conservan para investigación; `publicable=false`. No copiar esta carpeta al frontend ni publicar automáticamente sus documentos/figuras.

- `commons-1.json` / `commons-2.json`: versiones del mapa referido a 1867; contraste con impresión 1934. O06.
- `commons-3.json`: ficha, revisión, URL y derechos declarados de Moussy/Salta-Jujuy 1866. Vista inspeccionada. O05.
- `commons-4.json`: copia British Library/Cruz Cano 1775. Vista inspeccionada, original completo no adquirido. O02.
- `commons-5.json`: Colton 1855. `colton-1855-original.jpg` íntegro; SHA-1 comparado con API. O04.
- `commons-6.json`: Arrowsmith 1806, copia Boston/Digital Commonwealth. Vista inspeccionada, original no adquirido; portal de origen respondió 403. O03.
- `commons-parish1852.json`, `parish1852-ia.json`: origen bibliográfico y declaración PD-US, sin CC0 general confirmado. PDF completo adquirido, SHA-1 comparado. Página PDF491 renderizada y vista. **O19 queda C**.
- `aguadita-zenodo.json`: licencia CC BY 4.0 y MD5 publicado del PDF. El MD5 de `aguadita.pdf` coincide; atribuciones de fondos de figuras deben revisarse por separado. Portada vista. O08.
- `calchaqui-circuitos.pdf` y `.txt`: lectura focal de resumen, lugares y leyendas; licencia NC-SA. No redistribución de figuras aprobada. O09.
- `mignone2026.html`: página original, resumen y licencia; no artículo completo. O10.
- `cnig-*`: ficha, producto, detalle y licencia; sin original JPG. La descarga usa interfaz con verificación. O01.
- `rumsey-derechos.html`: aviso recuperado. `rumsey-arrowsmith.html` **es un challenge**, no la ficha. Esta última se leyó mediante herramienta web y está enlazada en CSV. O07.
- `calchaqui-chicoana.html` **es mantenimiento**, no contenido del artículo; no se usa como evidencia histórica.
- `whg-lugares.html`: aviso de licencia NC-SA del contribuidor y BY separado del enriquecimiento WHG. O16.
- `ohm-santiago-overpass.json`: consulta regional acotada de entidades con nombre y fecha. `ohm-nodo-santiago.json`: nodo 2159384549, v1, sin fuente. O12.
- `wikidata-calchaqui.json`: P625 y referencia de importación desde Commons; no superficie histórica. O13.
- `barco-unse.html`: síntesis académica del proceso y debate fundacional. O11.
- Búsquedas API Commons: pistas de procedencia, no comprobación de cada archivo devuelto.

`adquisiciones.json` registra éxitos/fallos HTTP y distingue respuestas de mantenimiento/challenge. Las capturas API iniciales y algunos derivados locales se fijan directamente en `manifest-sha256.json`. La extracción textual puede contener errores OCR: se usa la imagen cuando importa la disposición cartográfica. No se afirma lectura integral de todos los libros.

La descarga truncada de UNICEN se descartó y no existe en el paquete; no se contó como recurso consultado. No hubo solicitudes de permisos o contactos con personas/instituciones. Los accesos fueron consultas públicas a recursos.

## Reproducción de identidad, sin certificar historia

Desde la raíz del proyecto, el siguiente comando solo imprime discrepancias con los archivos conservados; no modifica nada:

```sh
python3 -B - <<'PY'
import hashlib, json
from pathlib import Path
p = Path('research/ampliacion-concurso/6O-fuentes-alternativas/evidencias')
for item in json.loads((p / 'manifest-sha256.json').read_text()):
    f = p / item['archivo']
    if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest() != item['sha256']:
        print('DIFERENCIA', item['archivo'])
PY
```

La ausencia de diferencias solo prueba identidad respecto del manifiesto. No demuestra permisos, localizaciones, vigencia o corrección histórica. El programa de descarga opcional está en el nivel superior del paquete; no se ejecutó una nueva descarga con ese programa después de redactarlo.
