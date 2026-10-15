# Resultado de validaciones 6F

Ejecución: 2026-10-15 (UTC local del entorno), desde la raíz del repositorio.

```text
$ python3 research/ampliacion-concurso/6F-simbolos-cultura/validaciones/validar_paquete.py
PASS: JSON válido (2); fuentes únicas: 31; eventos únicos: 9; referencias evento: 19; símbolos: 3; publicable=false en todos; capa cultural inactiva; coordenadas ausentes.

$ python3 - <<'PY'  # control de rectangularidad CSV
... csv.reader; assert len(row) == 9 ...
PASS: CSV rectangular, 31 fuentes
PY
```

Alcance del control: estructura JSON, IDs y referencias internas, aprobación/publicación cerrada por defecto, estado opt-in de capa cultural, ausencia de coordenadas no verificadas y sintaxis/rectangularidad de CSV. No valida por sí solo hechos históricos, vigencia legal, derechos de reproducción ni licencias de imágenes.

Inventario de recursos: cero binarios visuales; por tanto, no hay hashes SHA-256 de imágenes que reportar. `recursos/README.md` identifica los candidatos, su custodio, URL y motivo de no descarga. No se ha atribuido licencia a archivos de terceros.
