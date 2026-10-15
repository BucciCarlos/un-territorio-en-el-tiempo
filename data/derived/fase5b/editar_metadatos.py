from pathlib import Path
p=Path('data/scripts/05_build_metadata.py');s=p.read_text()
s=s.replace('from common import CUTS,', 'from geometry_quality import POLICY, AREA_METHOD\nfrom common import CUTS,')
s=s.replace('simplificación, recorte, reasignación de identificadores','simplificación adaptativa, snap, redondeo, reparaciones y reasignación de identificadores')
s=s.replace('"Trasladar el aviso de no oficialidad del autor"','"Trasladar el aviso de no oficialidad del autor", "Declaración del productor verificada; cadena de derechos de insumos previos parcialmente documentada. No constituye autorización de publicación del proyecto"')
s=s.replace('"Geometría simplificada para la web (intervalo de 500 m). No apta para mediciones ni análisis topológico. Las unidades pequeñas (sobre todo en Capital Federal) pueden diferir varios por ciento en superficie respecto del original."','"Generalización adaptativa para la web: componentes de hasta 25 km² sin simplificación; otros con intervalo máximo de 200 m, reducido según controles por entidad. Grid de seis decimales; no expresa exactitud histórica. Persisten solapamientos y diferencias de costa: no usar para medir ni como partición topológica exacta."')
s=s.replace('COMMON = [','WARNINGS["PROCEDENCIA_PREVIA_PARCIAL"] = ("Procedencia previa parcialmente documentada", "El depósito declara CC BY 2.5 AR. No se ha acreditado la cadena completa de derechos de todos los insumos previos del autor. La publicación del proyecto queda condicionada a una decisión editorial documentada y a revisión humana.")\nCOMMON = ["PROCEDENCIA_PREVIA_PARCIAL",')
s=s.replace('Fase 3B: validación técnica automatizada (data/scripts); falta revisión histórica humana','Fase 5B: corrección técnica automatizada (data/scripts); falta revisión histórica humana y autorización editorial de publicación')
s=s.replace('administrative_jurisdiction','census_division_reconstruction')
s=s.replace('no se usan los archivos IPUMS ni la capa INDEC 2022 del paquete.','no se usan los archivos separados IPUMS ni la capa INDEC 2022 del paquete. Esto no prueba ausencia de insumos previos de esos organismos en la reconstrucción del autor. No se encontró licencia autónoma por SHP ni cadena completa de derechos; decisión editorial de publicación pendiente.')
a=s.index('        "transformaciones": [');b=s.index('        "herramientas":',a)
s=s[:a]+'''        "packageVersion":"5B.1",
        "estado_publicacion":"condicionada; no autorizada en esta fase",
        "derechos":{
            "declaracion_productor":"CC BY 2.5 AR verificada en la ficha CONICET; no licencia autónoma por archivo",
            "cadena_previa":"parcialmente documentada; permisos por borde/insumo no acreditados en su totalidad",
            "decision_editorial":"pendiente", "revision_historica_humana":"pendiente",
            "evidencia":"research/auditoria-censal/licencias.md y evidencia/licencias-por-componente.json (lectura, sin modificación)"
        },
        "qualityPolicy":POLICY,
        "areaMethod":AREA_METHOD,
        "transformaciones": [
            "Lectura de diez shapefiles WGS84 UTF-8 autorizados por allowlist; originales intactos.",
            "Exclusión nominal explícita de Montecarlo 1947, fila 478, casi colineal; no umbral genérico para otras unidades pequeñas.",
            "Reparación make_valid de originales inválidos en memoria, registrada; desagregación por componente conservando su identificador original.",
            "Snap automático mapshaper; Visvalingam variable: intervalo 0 para componentes <=25 km², máximo 200 m para otros; el arco compartido toma el mínimo de sus componentes.",
            "Reducción adaptativa del intervalo por entidad cuando excede el presupuesto de área, diferencia simétrica o cobertura por componente; sin recortes contra vecinos ni reconstrucciones manuales.",
            "Exportación mapshaper a seis decimales; reparaciones explícitas y reagrupación de componentes; orientación horaria exterior.",
            "Identificadores y atributos del contrato conservados; flags de reparaciones recalculados para esta versión.",
        ],
''' + s[b:]
p.write_text(s)
p=Path('data/scripts/06_integrity.py');s=p.read_text().replace('import sys','import sys\nimport shapely')
s=s.replace('gzip.compress(f.read(), 9)','gzip.compress(f.read(), 9, mtime=0)')
s=s.replace('"vertices": rep["vertices_capa"]','"vertices": sum(int(shapely.get_num_coordinates(g)) for g in geoms)')
s=s.replace('"schemaVersion": 1,','"schemaVersion": 1,\n        "packageVersion": "5B.1",\n        "compression": "gzip nivel 9, mtime=0; tamaño calculado, no archivo .gz almacenado",')
p.write_text(s)
p=Path('data/package.json');s=p.read_text().replace('^0.6.104','0.6.104');p.write_text(s)
p=Path('data/package-lock.json');s=p.read_text().replace('"mapshaper": "^0.6.104"','"mapshaper": "0.6.104"');p.write_text(s)
