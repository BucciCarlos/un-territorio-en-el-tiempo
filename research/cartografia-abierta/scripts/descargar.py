#!/usr/bin/env python3
"""Descargas públicas sin autenticación; no utiliza archivos ANIDA.

Ejecutar desde cualquier directorio: python scripts/descargar.py
Cada respuesta se conserva con URL, cabeceras, fecha UTC y SHA-256.
Los archivos existentes nunca se sobrescriben con una versión diferente.
"""
from pathlib import Path
from datetime import datetime, timezone
import concurrent.futures
import hashlib
import json
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    'evidencia/anida-licencia-footer.html': 'https://anida.ign.gob.ar/components/footer.html',
    'evidencia/parish-ia-metadatos.json': 'https://archive.org/metadata/buenosayresprovi00pari',
    'evidencia/parish-scandata.xml': 'https://archive.org/download/buenosayresprovi00pari/buenosayresprovi00pari_scandata.xml',
    'evidencia/parish-jp2-listado.html': 'https://archive.org/download/buenosayresprovi00pari/buenosayresprovi00pari_jp2.zip/',
    'originales/parish-1839-lamina-0073.jp2': 'https://archive.org/download/buenosayresprovi00pari/buenosayresprovi00pari_jp2.zip/buenosayresprovi00pari_jp2%2Fbuenosayresprovi00pari_0073.jp2',
    'originales/parish-1839-lamina-0073.jpg': 'https://archive.org/download/buenosayresprovi00pari/buenosayresprovi00pari_jp2.zip/buenosayresprovi00pari_jp2%2Fbuenosayresprovi00pari_0073.jp2&ext=jpg',
    'originales/ign-provincia-2026-10-14.geojson': 'https://wms.ign.gob.ar/geoserver/ign/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=ign%3Aprovincia&outputFormat=application%2Fjson&srsName=EPSG%3A4326',
    'evidencia/indec-departamentos.html': 'https://geonode.indec.gob.ar/layers/geonode_data:geonode:departamentos',
    'evidencia/ipums-gis.html': 'https://international.ipums.org/international/gis.shtml',
    'evidencia/ipums-terms.html': 'https://international.ipums.org/international/terms.shtml',
    'evidencia/universidad-gadm.html': 'https://geodata.lib.utexas.edu/catalog/stanford-gh281fn5783',
    'evidencia/cliopatria-README.md': 'https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/5f433377139a6eeaeacbdc894b70f8805b72c8b5/README.md',
    'evidencia/cliopatria-LICENSE.md': 'https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/5f433377139a6eeaeacbdc894b70f8805b72c8b5/LICENSE.md',
    'originales/cliopatria-v0.0.1.zip': 'https://zenodo.org/api/records/13363121/files/Seshat-Global-History-Databank/cliopatria-v0.0.1.zip/content',
    'evidencia/loc-parish-1839.json': 'https://www.loc.gov/item/62057360/?fo=json',
    'evidencia/bne-reproducciones.html': 'https://www.bne.es/es/servicios/reproduccion-documentos/uso-reproducciones',
    'evidencia/cliopatria-articulo.html': 'https://www.nature.com/articles/s41597-025-04516-9',
    'evidencia/agn-cartografia-historica.html': 'https://www.argentina.gob.ar/interior/archivo-general/cartografia-historica',
    'evidencia/ign-atlas-historico.html': 'https://www.ign.gob.ar/cartografia-historica/',
    'originales/Base_deptos_1869-2022.zip': 'https://datosdeinvestigacion.conicet.gov.ar/bitstream/handle/11336/149867/Base_deptos_1869-2022.zip?sequence=2&isAllowed=y',
    'evidencia/conicet-ficha-full.html': 'https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full',
    'evidencia/conicet-reutilizacion.html': 'https://datosdeinvestigacion.conicet.gov.ar/ayuda/como-reutilizar-y-citar-los-datos-de-investigacion/',
    'evidencia/cc-by-2.5-ar.html': 'https://creativecommons.org/licenses/by/2.5/ar/legalcode',
    'evidencia/ign-tyc1.html': 'https://www.ign.gob.ar/descargas/tyc1.html',
    'evidencia/ign-capas-sig.html': 'https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG',
    'evidencia/natural-earth-terminos.html': 'https://www.naturalearthdata.com/about/terms-of-use/',
    'originales/ne_50m_admin_0_countries.zip': 'https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_countries.zip',
    'evidencia/cliopatria-zenodo.json': 'https://zenodo.org/api/records/13363121',
    'evidencia/georef-catalogo.html': 'https://www.datos.gob.ar/dataset/jgm-servicio-normalizacion-datos-geograficos',
}

def fetch(item):
    relative, url = item
    path = ROOT / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    started = datetime.now(timezone.utc).isoformat()
    partial = path.with_suffix(path.suffix + '.partial')
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'contarcondatos2-research/1.0'})
        with urllib.request.urlopen(request, timeout=90) as response, partial.open('wb') as target:
            headers = dict(response.headers)
            final = response.url
            status = response.status
            while chunk := response.read(1024 * 1024):
                target.write(chunk)
        sha = hashlib.sha256(partial.read_bytes()).hexdigest()
        if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() != sha:
            # Las fichas HTML cambian; se conserva también la respuesta nueva.
            if relative.startswith('originales/'):
                raise RuntimeError('El original cambió: revisar y versionar explícitamente')
            path = path.with_name(path.stem + '-reconsulta' + path.suffix)
        partial.replace(path)
        result = {'file': str(path.relative_to(ROOT)), 'url': url, 'final_url': final,
                  'status': status, 'retrieved_at': started, 'bytes': path.stat().st_size,
                  'sha256': sha, 'headers': headers}
        print(relative, status, result['bytes'], sha, flush=True)
        return result
    except Exception as exc:
        partial.unlink(missing_ok=True)
        print(relative, 'ERROR', str(exc), flush=True)
        return {'file': relative, 'url': url, 'retrieved_at': started, 'error': str(exc)}

if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        results = list(executor.map(fetch, SOURCES.items()))
    (ROOT / 'evidencia/descargas.json').write_text(json.dumps(results, indent=2, ensure_ascii=False) + '\n')
