#!/usr/bin/env python3
"""Audita todos los SHP del ZIP sin extraerlos ni corregirlos."""
from pathlib import Path
from io import BytesIO
from collections import Counter
import hashlib
import json
import logging
import math
import zipfile
import xml.etree.ElementTree as ET
import shapefile
from shapely.geometry import shape
from shapely.validation import explain_validity
from pyproj import CRS

ROOT = Path(__file__).resolve().parents[1]
logging.getLogger('shapefile').setLevel(logging.ERROR)

def read_shp(z, member):
    stem = member[:-4]
    raw = {ext: z.read(stem + '.' + ext) for ext in ('shp', 'shx', 'dbf')}
    # CONICET no trae CPG y declara LDID=0. Validar todo el DBF en UTF-8;
    # el tercero INDEC no pasa esa lectura y se lee CP1252. No reemplazar bytes.
    candidates=[z.read(stem+'.cpg').decode().strip()] if stem+'.cpg' in z.namelist() else ['utf-8','cp1252']
    for encoding in candidates:
        reader=shapefile.Reader(**{ext:BytesIO(data) for ext,data in raw.items()},encoding=encoding)
        try:
            for record in reader.iterRecords():
                record.as_dict()
        except UnicodeDecodeError:
            continue
        return reader, CRS.from_wkt(z.read(stem + '.prj').decode())
    raise ValueError(f'Codificación no acreditada: {member}')

def audit(z, member):
    reader, crs = read_shp(z, member)
    fields = [f[0] for f in reader.fields[1:]]
    ids, types = [], Counter()
    invalid, empty, coords = [], [], 0
    examples, missing, names = [], Counter(), Counter()
    for i, sr in enumerate(reader.iterShapeRecords()):
        props = sr.record.as_dict()
        geo = shape(sr.shape.__geo_interface__)
        ident = props.get('LINK_', props.get('id', i))
        ids.append(str(ident))
        names[str(props.get('DEPTO', props.get('nam')))] += 1
        types[geo.geom_type] += 1
        coords += len(sr.shape.points)
        if geo.is_empty:
            empty.append({'row': i, 'source_id': ident})
        if not geo.is_valid:
            invalid.append({'row': i, 'source_id': ident, 'name': props.get('DEPTO',props.get('nam')), 'reason': explain_validity(geo)})
        if any(not (math.isfinite(x) and math.isfinite(y) and -180 <= x <= 180 and -90 <= y <= 90) for x,y,*_ in sr.shape.points):
            raise ValueError(f'Coordenadas inválidas: {member} row {i}')
        missing.update(k for k,v in props.items() if v is None or v == '')
        if len(examples) < 3:
            examples.append(props)
    duplicates = {k:v for k,v in Counter(ids).items() if v>1}
    return {'member': member, 'records': len(reader), 'fields': reader.fields[1:],
            'crs': crs.to_string(), 'epsg': crs.to_epsg(), 'bbox': list(reader.bbox),
            'shape_type': reader.shapeTypeName, 'geometry_types': dict(types), 'vertices': coords,
            'invalid': invalid, 'invalid_count': len(invalid), 'empty': empty,
            'duplicate_source_ids': duplicates, 'null_attributes': dict(missing), 'examples': examples,
            'dbf_encoding':reader.encoding,
            'dbf_ldid': z.read(member[:-4]+'.dbf')[29],
            'members_sha256': {ext: hashlib.sha256(z.read(member[:-4]+'.'+ext)).hexdigest() for ext in ['shp','shx','dbf','prj']}}

if __name__ == '__main__':
    archive = ROOT/'originales/Base_deptos_1869-2022.zip'
    with zipfile.ZipFile(archive) as z:
        members = [{'name': i.filename, 'bytes': i.file_size, 'crc32': f'{i.CRC:08x}'} for i in z.infolist()]
        (ROOT/'evidencia/conicet-miembros.json').write_text(json.dumps(members,indent=2,ensure_ascii=False)+'\n')
        rights=[]
        for n in z.namelist():
            if n.endswith('.shp.xml'):
                tree=ET.fromstring(z.read(n)); fields=[]
                for elem in tree.iter():
                    if any(word in elem.tag.lower() for word in ('credit','const','limit','right','license','copyright')):
                        fields.append({'tag':elem.tag,'value':''.join(elem.itertext())})
                rights.append({'member':n,'rights_fields':fields})
        (ROOT/'evidencia/conicet-derechos-por-archivo.json').write_text(json.dumps(rights,indent=2,ensure_ascii=False)+'\n')
        # Extraer texto de notas, conservando también el DOCX original dentro del ZIP.
        for n in z.namelist():
            if n.endswith('.docx'):
                with zipfile.ZipFile(BytesIO(z.read(n))) as doc:
                    tree=ET.fromstring(doc.read('word/document.xml'))
                    ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
                    paragraphs=[''.join(p.itertext()) for p in tree.findall('.//w:p',ns)]
                    (ROOT/'evidencia'/Path(n).with_suffix('.txt').name).write_text('\n'.join(paragraphs)+'\n')
        reports=[]
        for n in z.namelist():
            if n.endswith('.shp'):
                r=audit(z,n); reports.append(r)
                print(Path(n).stem,r['records'],'invalid',r['invalid_count'],'duplicate_ids',r['duplicate_source_ids'],'EPSG',r['epsg'],flush=True)
    (ROOT/'evidencia/validacion-originales.json').write_text(json.dumps(reports,indent=2,ensure_ascii=False)+'\n')
