#!/usr/bin/env python3
"""Construye el paquete editorial 4C.1 (research/contenido-editorial-v2) a partir de:
  · research/contenido-editorial/{events,periods,sources}.review.json y pendientes-historiograficos.md (Fase 4C, solo lectura)
  · research/revision-editorial/ejemplos/*.json y fuentes-complementarias.json (Fase 5C, solo lectura)
  · scripts/v2_content.py (redacción propia de 5H, con fuente)
Determinista: no usa fecha ni azar. Registra la huella SHA-256 de cada entrada en trazabilidad/inputs.sha256.json.
Uso (desde la raíz del proyecto): python3 research/contenido-editorial-v2/scripts/build_v2.py"""
import copy
import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import v2_content as C  # noqa: E402

ROOT = HERE.parents[2]
OUT = HERE.parent
R4 = ROOT / 'research/contenido-editorial'
R5 = ROOT / 'research/revision-editorial'
INPUTS = {
    '4C/events.review.json': R4 / 'events.review.json', '4C/periods.review.json': R4 / 'periods.review.json', '4C/sources.review.json': R4 / 'sources.review.json',
    '4C/pendientes-historiograficos.md': R4 / 'pendientes-historiograficos.md',
    '5C/ejemplos/events.example.json': R5 / 'ejemplos/events.example.json', '5C/ejemplos/periods.example.json': R5 / 'ejemplos/periods.example.json',
    '5C/fuentes-complementarias.json': R5 / 'fuentes-complementarias.json', '5C/verificacion-hechos.md': R5 / 'verificacion-hechos.md',
}
jl = lambda p: json.loads(p.read_text(encoding='utf-8'))  # noqa: E731
E4, P4, S4 = jl(INPUTS['4C/events.review.json']), jl(INPUTS['4C/periods.review.json']), jl(INPUTS['4C/sources.review.json'])
E5 = {e['id']: e for e in jl(INPUTS['5C/ejemplos/events.example.json'])}
P5 = {p['id']: p for p in jl(INPUTS['5C/ejemplos/periods.example.json'])}
S5 = {s['id']: s for s in jl(INPUTS['5C/fuentes-complementarias.json'])}
E4by = {e['id']: e for e in E4}
P4by = {p['id']: p for p in P4}
S4by = {s['id']: s for s in S4}
dc = copy.deepcopy

RETAINED = ['salinas-grandes-1841']
LECT_RANK = {'solo_cita': 0, 'resumen_herramienta': 1, 'resumen': 2, 'parcial': 3, 'texto_completo': 4}
ND = re.compile(r'\bnd\b|nc-nd', re.I)

# ═════════════════════════ FUENTES ═════════════════════════
GRUPO_4C = {'ruffini-2012': 'ruffini-unq', 'navarro-floria-2002': 'navarro-floria', 'navarro-floria-1999': 'navarro-floria', 'chiaramonte-1997': 'chiaramonte',
            'iglesias-moralejo-americania': 'iglesias-moralejo', 'ceriani-lavazza-2013': 'ceriani-lavazza', 'piantoni-pierucci-2021': 'piantoni-pierucci',
            'williams-castellanos-2020': 'williams-castellanos', 'dejong-ratto-2008': 'ratto-dejong-agn-sala-x', 'dejong-2022': 'ratto-dejong-agn-sala-x'}
LOCAL_4C = {'pacto-pilar-1820': 'texto_local', 'acuerdo-san-nicolas-1852': 'texto_local', 'pacto-flores-1859': 'texto_local', 'ordenanza-intendentes-1782': 'texto_local',
            'ley-14037-1951': 'texto_local', 'ley-23775-1990': 'html_local', 'ceriani-lavazza-2013': 'texto_local'}


def usos_y_revision(s):
    ed = s['editorial']
    lic = ed['licenciaObra']['name']
    read = ed['lectura'] in ('texto_completo', 'parcial')
    usos = {'referenciaBibliografica': 'si', 'informacionFactual': 'si', 'citaTextualBreve': 'si' if read else 'no',
            'reproduccionTextoProtegido': 'no', 'transformacionRedistribucionCartografia': 'no_aplica'}
    motivo = None
    if ND.search(lic):
        motivo = ('Licencia NC-ND de la publicación original: no impide citarla como referencia bibliográfica ni usar información factual (usos A y B); sí impide reproducirla '
                  'o transformarla (D y E), que no se hacen (prioridad alta: confirmar con criterio jurídico, D-05).')
    elif re.search(r'NC-SA', lic):
        motivo = ('CC BY-NC-SA: se cita y se parafrasea sin reproducir; si se reprodujera texto habría que revisar la compatibilidad con el uso no comercial, con compartir igual '
                  'y con la cesión del punto 13 de las bases (prioridad media, D-05).')
    elif re.search(r'BY-SA', lic):
        motivo = 'CC BY-SA de la transcripción colaborativa: solo se cita y se parafrasea; reproducirla impondría compartir igual (prioridad baja).'
    elif 'educ.ar' in lic:
        motivo = 'El archivo de educ.ar declara licencias propias para cada transcripción y no se revisaron (prioridad baja: texto de una norma, solo se parafrasea).'
    elif ed['licenciaObra']['status'] != 'verified' and usos['citaTextualBreve'] == 'si':
        motivo = 'Sin licencia verificada: se cita con comillas y atribución y no se reproduce texto; la cita breve debería confirmarse (prioridad media).'
    elif 'Derechos reservados' in lic or 'derechos reservados' in lic:
        motivo = 'Obra con derechos reservados: solo referencia bibliográfica y datos factuales (prioridad baja).'
    ed['usos'] = usos
    ed['revisionJuridica'] = {'necesaria': motivo is not None, 'motivo': motivo}


def src_from_5c(s):
    s = dc(s)
    ed = s['editorial']
    ed.pop('usoEnAtlas', None)
    ed.pop('usadaEnEjemplos', None)
    if s['id'] == 'iglesias-moralejo-2022':
        # La licencia NC-ND es de la OBRA (editorial.licenciaObra). La licencia de USO del atlas no la hereda: referencia bibliográfica sin reproducción.
        s['license'] = {'name': 'Referencia bibliográfica y uso de información factual, sin reproducción ni transformación (la licencia de la obra figura en editorial.licenciaObra)',
                        'status': 'pending', 'conditions': ['Solo se cita; no se reproduce ni se transforma el texto']}
        ed['licenciaObra'] = {'name': 'CC BY-NC-ND 4.0', 'status': 'restricted', 'url': 'https://creativecommons.org/licenses/by-nc-nd/4.0/'}
        s['note'] = ('Referencia bibliográfica (contexto): no respalda ningún hecho del paquete; solo se leyó el resumen. La licencia NC-ND de la publicación no impide citarla ni usar '
                     'información factual, pero impide reproducirla o transformarla.')
        ed['trazabilidad'] = {'origen': '5C', 'idEn4C': None, 'sustituyeA': 'iglesias-moralejo-americania'}
    elif s['id'] in S4by:
        ed['trazabilidad'] = {'origen': '4C', 'idEn4C': s['id']}
    else:
        ed['trazabilidad'] = {'origen': '5C', 'idEn4C': None, 'nota': 'Consultada en 5C.'}
    return s


def src_from_4c(s):
    s = dc(s)
    e4 = s['editorial']
    lect = e4['lectura']
    canal = LOCAL_4C.get(s['id'])
    if canal is None:
        canal = {'resumen': 'resumen_herramienta', 'solo_cita': 'solo_registro'}.get(lect, 'no_registrado')
    s['editorial'] = {
        'cita': e4['cita'], 'lectura': lect, 'lecturaDetalle': e4['lecturaDetalle'],
        'autoria': {'norm': 'estado', 'academic': 'academica', 'institutional': 'institucional'}[s['kind']],
        'grupoIndependencia': 'estado-normas' if s['kind'] == 'norm' else GRUPO_4C.get(s['id'], s['id']),
        'licenciaObra': dc(s['license']), 'canalDeAcceso': canal,
        'trazabilidad': {'origen': '4C', 'idEn4C': s['id']},
    }
    if s['id'] == 'iglesias-moralejo-americania':
        s['editorial']['trazabilidad'] = {'origen': '4C', 'idEn4C': s['id'], 'sustituidaPor': ['iglesias-moralejo-2022'],
                                          'nota': 'E-05: mismo trabajo con el año y la licencia verificados en 5C (Americanía 15, 2022; CC BY-NC-ND 4.0).'}
        s['license'] = {'name': 'Referencia bibliográfica (ver iglesias-moralejo-2022)', 'status': 'pending'}
        s['editorial']['licenciaObra'] = {'name': 'CC BY-NC-ND 4.0 (verificada en 5C)', 'status': 'restricted'}
    if s['id'] == 'ley-23775-1990':
        s['editorial']['trazabilidad'] = {'origen': '4C', 'idEn4C': s['id'], 'sustituidaPor': ['ley-23775-1990-actualizada', 'decreto-905-1990'],
                                          'nota': 'E-01/E-02: la copia de biblioteca reproduce el artículo 1 tal como lo sancionó el Congreso, sin la marca de observación del decreto 905/90.'}
    return s


def build_sources():
    out = {}
    for s in S4:
        out[s['id']] = src_from_4c(s)
    for sid, s in S5.items():
        out[sid] = src_from_5c(s)
    for s in out.values():
        usos_y_revision(s)
    order = [s['id'] for s in S4] + [i for i in S5 if i not in S4by]
    return [out[i] for i in order]


# ═════════════════════════ ACONTECIMIENTOS ═════════════════════════
def rol_de(src):
    if ND.search(src['editorial']['licenciaObra']['name']):
        return 'contexto'
    return 'texto_primario' if src['kind'] == 'norm' else 'apoyo_academico'


def estado_fecha_4c(estado, src_url):
    primaria = any(h in (src_url or '') for h in ('argentina.gob.ar', 'hcdn.gob.ar'))
    return {'verificada': 'verificada_primaria' if primaria else 'verificada_transcripcion', 'verificada_en_transcripcion': 'verificada_transcripcion',
            'verificada_en_expediente': 'verificada_institucional', 'verificada_en_titulo': 'verificada_academica', 'verificada_en_resumen_y_texto': 'verificada_academica',
            'verificada_en_ruffini': 'verificada_academica', 'fuente_secundaria': 'solo_secundaria', 'no_verificada': 'no_encontrada', 'no_aplica': 'no_aplica'}[estado]


def fechas_from_4c(e4, SRC):
    ed = e4['editorial']
    main = ed['fuentePrincipal']['sourceId']
    out = {}
    for key, f in ed['fechas'].items():
        fecha = f.get('fecha')
        est = f['estado']
        nf = {'fecha': fecha, 'tipo': f.get('tipo') or key}
        fuente = f.get('fuente') or (main if fecha else None)
        if est == 'verificada_con_diferencia_de_un_dia':
            nf.update({'estado': 'discrepancia_entre_fuentes', 'alternativas': [
                {'fecha': fecha, 'fuente': fuente, 'base': 'El texto de la ley dice «a 15 de junio de 1955».'},
                {'fecha': '1955-06-16', 'fuente': fuente, 'base': 'Los metadatos de la página oficial anotan 16/06/1955.'}]})
        elif est == 'parcial':
            nf['estado'] = 'verificada_academica'
        else:
            nf['estado'] = estado_fecha_4c(est, SRC.get(fuente, {}).get('url') if fuente else None)
        if fuente and nf['estado'] not in ('no_encontrada', 'no_aplica', 'solo_secundaria'):
            nf['fuente'] = fuente
        elif nf['estado'] == 'solo_secundaria' and f.get('fuente'):
            nf['fuente'] = f['fuente']
        if f.get('nota'):
            nf['nota'] = f['nota']
        if nf['estado'] == 'solo_secundaria' and not nf.get('nota'):
            nf['nota'] = 'Respaldo secundario no registrado (prensa o divulgación); no se leyó el decreto o la norma.'
        out[key] = nf
    return out


def ubicacion_from_4c(e4):
    u = e4['editorial']['ubicacion']
    funcion = 'sesion' if e4['id'] == 'constitucion-1853' else 'firma'
    res = {'estado': u['estado'], 'coordenadas': None}
    for k in ('lugarDocumentado', 'requisitoParaUbicar'):
        if u.get(k):
            res[k] = u[k]
    if u.get('lugarDocumentado'):
        res['estado'] = 'lugar_nombrado_sin_coordenadas'
        res['lugares'] = [{'nombre': u['lugarDocumentado'], 'funcion': funcion, 'coordenadasPendientes': True,
                           'requisitoParaUbicar': u.get('requisitoParaUbicar') or 'Una fuente de coordenadas con licencia verificada y una precisión declarada.'}]
    return res


INDIGENA = re.compile(r'ind[ií]gena|indios|pueblos originarios', re.I)


def v2_from_4c(e4, SRC):
    ed = e4['editorial']
    e = {k: dc(v) for k, v in e4.items() if k != 'editorial'}
    fuentes = [{'sourceId': f['sourceId'], 'locator': f['locator'], 'soporta': f['soporta'], 'lectura': SRC[f['sourceId']]['editorial']['lectura'], 'rol': rol_de(SRC[f['sourceId']])} for f in ed['fuentes']]
    reservas = [f'Pendiente de verificación (4C): {r}' for r in ed['revisionHumana']]
    ind = bool(INDIGENA.search(ed['explicacionAmpliada'] + ' ' + ed['queNoPermiteConcluir'] + ' ' + ' '.join(ed['categoriaHecho'])))
    inc = []
    if ind:
        inc.append({'id': f"{e4['id'].split('-')[0]}-voz", 'tipo': 'falta_de_fuente', 'estado': 'abierta',
                    'resumen': ('Ninguna de las fuentes consultadas fue producida por una comunidad u organización indígena: es un texto estatal que trata de pueblos indígenas '
                                'sin que ellos participaran; ver research/revision-editorial/revision-indigena.md.'),
                    'fuentes': [], 'bloqueaCorroboracion': False, 'decision': 'D-07'})
    inc += dc(C.INCIDENCIAS_ORIGINALES.get(e4['id'], []))
    editorial = {
        'estado': 'solida', 'motivoEstado': ed['motivoEstado'], 'categoriaHecho': ed['categoriaHecho'], 'explicacionAmpliada': ed['explicacionAmpliada'], 'actores': ed['actores'],
        'fechas': fechas_from_4c(e4, SRC), 'fuentePrincipal': ed['fuentePrincipal'], 'fuentes': fuentes, 'tipoEvidencia': ed['tipoEvidencia'],
        'ubicacion': ubicacion_from_4c(e4), 'asociacionConCapas': ed['asociacionConCapas'], 'queNoPermiteConcluir': ed['queNoPermiteConcluir'], 'revisionHumana': ed['revisionHumana'],
        'corroboracion': {'grado': 'corroborado', 'base': ed['motivoEstado'], 'reservas': reservas},
        'incidencias': inc,
        'sensibilidad': {'contenidoIndigena': ind, 'consulta': {'estado': 'no_iniciada'},
                         'notasTerminologia': (['Términos como «indios» o «tribus» son de época del texto estatal: solo se citan entre comillas.'] if ind else [])},
        'detalleIncertidumbre': [],
    }
    if ed.get('fuentesComplementarias'):
        editorial['fuentesComplementarias'] = ed['fuentesComplementarias']
    e['editorial'] = editorial
    return e


def finalize(e, e4, SRC, retirados=None):
    """Campos comunes de 5H: enlaces de 4C conservados, consecuencias, estado editorial, trazabilidad, campos de 5D."""
    ed = e['editorial']
    have = {(f['sourceId'], f['locator']) for f in ed['fuentes']}
    conservadas, retiradas = [], []
    for f in e4['editorial']['fuentes']:
        key = (f['sourceId'], f['locator'])
        ret = (retirados or {}).get(f['sourceId'])
        if ret:
            retiradas.append({'sourceId': f['sourceId'], 'locator': f['locator'], 'motivo': ret})
            continue
        conservadas.append({'sourceId': f['sourceId'], 'locator': f['locator']})
        if key not in have:
            ed['fuentes'].append({'sourceId': f['sourceId'], 'locator': f['locator'], 'soporta': f['soporta'], 'lectura': SRC[f['sourceId']]['editorial']['lectura'], 'rol': rol_de(SRC[f['sourceId']])})
    ids = list(dict.fromkeys(list(e['sourceIds']) + [f['sourceId'] for f in ed['fuentes']]))
    e['sourceIds'] = ids
    # los enlaces no pueden declarar más lectura que su fuente
    for f in ed['fuentes']:
        lim = SRC[f['sourceId']]['editorial']['lectura']
        if LECT_RANK[f['lectura']] > LECT_RANK[lim]:
            f['lectura'] = lim
    if any(f['lectura'] != 'texto_completo' for f in ed['fuentes']) and not any(d['tipo'] == 'lectura_limitada' for d in ed['detalleIncertidumbre']):
        parcial = sorted({f"{f['sourceId']} ({f['lectura']})" for f in ed['fuentes'] if f['lectura'] != 'texto_completo'})
        ed['detalleIncertidumbre'].append({'tipo': 'lectura_limitada', 'nota': 'Fuentes leídas en parte, en resumen o por cita: ' + ', '.join(parcial) + '.'})
    if e['id'] in C.CONSECUENCIAS:
        ed['consecuencias'] = dc(C.CONSECUENCIAS[e['id']])
        for c in ed['consecuencias']:
            for l in c['fuentes']:
                if l['sourceId'] not in e['sourceIds']:
                    e['sourceIds'].append(l['sourceId'])
                if not any(f['sourceId'] == l['sourceId'] for f in ed['fuentes']):
                    ed['fuentes'].append(dc(l))
    promovido = e4['editorial']['estado'] == 'condicionada' and ed['estado'] == 'solida'
    ed['candidatoProvisional'] = promovido
    ed['estadoEditorial'] = {'corroboracionDocumental': 'corroborada' if ed['estado'] == 'solida' else 'condicionada', 'revisionEditorialHumana': 'pendiente',
                             'revisionHistoricaEspecializada': 'pendiente', 'autorizacionCartografica': 'sin_cartografia', 'autorizacionDerechos': 'pendiente', 'publicacion': 'no_publicado'}
    ed['trazabilidad'] = {'origen': '4C', 'idEn4C': e['id'], 'estadoEn4C': e4['editorial']['estado'], 'erratasAplicadas': C.ERRATAS.get(e['id'], []),
                          'fuentes4CConservadas': conservadas, 'fuentes4CRetiradas': retiradas}
    e['grandPeriodId'] = C.GRAND[e['id']]
    e['provisional'] = True
    e['reviewStatus'] = 'en_revision'
    e['cartographicRelation'] = {'status': 'none', 'reason': ed['asociacionConCapas']}
    e['validation'] = {'status': 'pending'}
    return e


def build_events(SRC):
    out = {}
    for eid in C.ORDER + RETAINED:
        e4 = E4by[eid]
        if eid in E5:                      # los cuatro de 5C + Ordenanza + Flores + Salinas: parten de los ejemplos de 5C
            e = dc(E5[eid])
            retirados = {}
            if eid == 'alzamiento-diaguita-1630':
                retirados = {'iglesias-moralejo-americania': 'Mismo trabajo (E-05): la fuente cambió de id (iglesias-moralejo-2022) y de rol; ahora es solo contexto bibliográfico y no respalda el hecho.'}
                e['editorial']['fuentes'].append({'sourceId': 'iglesias-moralejo-2022', 'locator': 'resumen y metadatos del registro del repositorio', 'lectura': 'resumen', 'rol': 'contexto',
                                                  'soporta': 'existe un estudio arqueológico de los caminos de la Sierra de Zapata en el contexto del alzamiento; es referencia bibliográfica y no respalda hechos de este registro'})
                e['sourceIds'].append('iglesias-moralejo-2022')
            if eid == 'ley-23775-1990':
                retirados = {'ley-23775-1990': 'E-01/E-02: la copia de biblioteca reproduce el artículo 1 sin la marca de observación; sustituida por el texto actualizado y el decreto 905/90.'}
            if eid == 'pacto-flores-1859':
                ed = e['editorial']
                e['title'], e['actDate'], e['summary'], e['uncertainty'] = C.FLORES['title'], C.FLORES['actDate'], C.FLORES['summary'], C.FLORES['uncertainty']
                f = ed['fechas']
                f['acto'] = C.FLORES['fecha_acto']
                f.pop('vigencia', None)           # 5C trataba el 11 como «ratificación»: no hay documento que lo confirme
                ed['hitos'] = [h for h in ed.get('hitos', []) if h.get('faceta') != 'vigencia']
                ed['explicacionAmpliada'] = '\n\n'.join(C.FLORES['details'])
                ed['incidencias'] = dc(C.FLORES['incidencias'])
                ed['detalleIncertidumbre'] = dc(C.FLORES['detalleIncertidumbre'])
                ed['motivoEstado'] = ('El texto del pacto está leído en dos transcripciones de distinta procedencia que coinciden en el colofón del 10 de noviembre de 1859 y en los firmantes; '
                                      'los textos de 1860, leídos en la Fase 4C, lo citan como «el Convenio del 11 de Noviembre». La discrepancia se conserva, no se resuelve.')
                ed['corroboracion']['base'] = ed['motivoEstado']
                ed['corroboracion']['reservas'] = [r for r in ed['corroboracion']['reservas'] if 'explicación de las dos fechas' not in r] + [
                    'La discrepancia entre el 10 y el 11 de noviembre no está resuelta; la hipótesis de firma y ratificación proviene de un material de cátedra sin documento.']
            e = finalize(e, e4, SRC, retirados)
        else:
            e = finalize(v2_from_4c(e4, SRC), e4, SRC)
        out[eid] = e
    return out


# ═════════════════════════ PERÍODOS ═════════════════════════
def mk_links(sids, SRC, lector=None):
    res = []
    for sid in sids:
        if sid == 'conicet-deptos-censales':
            continue
        s = SRC.get(sid)
        res.append({'sourceId': sid, 'locator': C.GENERIC_LOC, 'soporta': C.GENERIC_SUP, 'lectura': s['editorial']['lectura'], 'rol': rol_de(s)})
    return res


def fix_abbr(t):
    return re.sub(r'\barts\.\s', 'artículos ', re.sub(r'\bart\.\s', 'artículo ', t))


def sec(par, links, estado='drafted', retenidos=None):
    d = {'parrafos': par, 'fuentes': links, 'estado': estado}
    if retenidos:
        d['retenidos'] = retenidos
    return d


def build_periods(SRC, events):
    out = []
    ev_by_period = {}
    for e in events:
        for pid in e['periodIds']:
            ev_by_period.setdefault(pid, []).append(e['id'])
    for p4 in P4:
        pid = p4['id']
        p = {k: dc(v) for k, v in p4.items() if k not in ('narrative', 'eventIds')}
        n4 = p4['narrative']
        cut = pid.startswith('corte-')
        map_links = [dc(C.CONICET_LINK)] if cut else []
        map_text, lim_text, ctx = n4['queMuestraLaFuente'], n4['queNoPermiteConcluir'], n4['contexto']
        contexto, lim_links, retenidos = None, [], None
        ids_extra = []
        if pid in P5 and pid != 'corte-1895' or pid == 'corte-1895':
            if pid in P5:
                n5 = P5[pid]['narrativa']
                contexto = dc(n5['contexto'])
                map_text = '\n\n'.join(n5['queMuestraLaFuente']['parrafos'])
                map_links = dc(n5['queMuestraLaFuente']['fuentes'])
                lim_text = '\n\n'.join(n5['queNoPermiteConcluir']['parrafos'])
                lim_links = dc(n5['queNoPermiteConcluir']['fuentes'])
                p['summary'], p['summaryStatus'] = P5[pid]['summary'], 'drafted'
        elif pid in ('independencia', 'corte-1947', 'corte-1960'):
            spec = {'independencia': C.INDEPENDENCIA, 'corte-1947': C.CORTE_1947, 'corte-1960': C.CORTE_1960}[pid]
            links = mk_links(spec['sources'], SRC) + dc(spec.get('extra_links', []))
            contexto = sec(spec['contexto'], links)
            p['summary'], p['summaryStatus'] = spec['summary'], 'drafted'
            if pid == 'independencia':
                lim_text, lim_links = spec['limits'], dc(spec['limits_links'])
                r = dc(spec['retenido'])
                contexto['retenidos'] = [r]
                retenidos = [r['eventoId']]
        if contexto is None and ctx:
            contexto = sec([fix_abbr(ctx)], mk_links([s for s in p4['sourceIds']], SRC))
        # períodos con contexto de 5C: se quitan abreviaturas que cortarían oraciones
        if contexto:
            contexto['parrafos'] = [fix_abbr(t) for t in contexto['parrafos']]
        narrativa = {'contexto': contexto, 'queMuestraLaFuente': sec([fix_abbr(map_text)], map_links), 'queNoPermiteConcluir': sec([fix_abbr(lim_text)], lim_links)}
        if contexto is None:
            narrativa['contexto'] = None
        p['narrative'] = {'contexto': '\n\n'.join(contexto['parrafos']) if contexto else None, 'queMuestraLaFuente': '\n\n'.join(narrativa['queMuestraLaFuente']['parrafos']),
                          'queNoPermiteConcluir': '\n\n'.join(narrativa['queNoPermiteConcluir']['parrafos'])}
        p['narrativa'] = narrativa
        ids = []
        for s in (narrativa['contexto'], narrativa['queMuestraLaFuente'], narrativa['queNoPermiteConcluir']):
            if s:   # las fuentes de los párrafos retenidos NO figuran en sourceIds (no se muestran)
                for l in s['fuentes']:
                    if l['sourceId'] not in ids:
                        ids.append(l['sourceId'])
        p['sourceIds'] = ids
        p['eventIds'] = ev_by_period.get(pid, [])
        p['eventosRetenidos'] = retenidos or []
        p['estadoEditorial'] = {'revisionEditorialHumana': 'pendiente', 'revisionHistoricaEspecializada': 'pendiente', 'autorizacionDerechos': 'pendiente',
                                'publicacion': 'no_publicado', 'textoPendiente': contexto is None}
        out.append(p)
    return out


# ═════════════════════════ EXCLUIDOS ═════════════════════════
def parse_excluded_4c():
    txt = INPUTS['4C/pendientes-historiograficos.md'].read_text(encoding='utf-8')
    sec3 = txt.split('## 3.')[1].split('\n## ')[0]
    rows = [r for r in sec3.splitlines() if r.startswith('|') and not r.startswith('|---') and 'Candidato' not in r]
    res = []
    for r in rows:
        cells = [c.strip() for c in r.strip('|').split('|')]
        res.append({'title': cells[0], 'motivo4C': cells[1]})
    return res


def build_excluded(events_all, SRC):
    salinas = events_all['salinas-grandes-1841']
    cond = [{
        'id': 'salinas-grandes-1841', 'title': salinas['title'], 'date': 'junio de 1841',
        'motivo': ('La fecha y la cifra provienen de un único grupo de investigación y de un legajo de archivo (AGN, Sala X, 26.1.2) que no se consultó; '
                   'falta una segunda línea de investigación independiente y consultar a organizaciones indígenas (5C).'),
        'motivo4C': E4by['salinas-grandes-1841']['editorial']['motivoEstado'],
        'faltante': ['Cotejar con el legajo AGN, Sala X, 26.1.2 o con otra línea de investigación', 'Leer la correspondencia de Calfucurá (Lobos, 2015)', 'Consulta a organizaciones mapuche, ranquel y tehuelche'],
        'registro': salinas,
    }]
    cands = []
    for c in parse_excluded_4c():
        up = C.EXCLUDED_UPDATES.get(c['title'], '')
        cands.append({'title': c['title'], 'motivo': (c['motivo4C'].rstrip('.') + '.' + up) if up else c['motivo4C'], 'motivo4C': c['motivo4C']})
    cands += [dict(c, motivo4C=None) for c in C.NEW_CANDIDATES]
    return {
        'note': ('No se muestran como hechos. Condicionado (retenido): Salinas Grandes, con su registro completo para no perder el trabajo. Excluidos: candidatos no incluidos como acontecimiento. '
                 'Los cuatro hechos que 4C tenía como condicionados y que 5C corroboró (Gran Alzamiento Diaguita, Ley 947, Ley 14.037, Ley 23.775) figuran en events.review.json como '
                 'candidatos provisionales: corroborados documentalmente, NO aprobados editorialmente ni validados por especialistas.'),
        'conditioned': cond, 'excludedCandidates': cands, 'afirmacionesDescartadas': C.DISCARDED,
    }


def main():
    SRCL = build_sources()
    SRC = {s['id']: s for s in SRCL}
    evs = build_events(SRC)
    main_events = [evs[i] for i in C.ORDER]
    periods = build_periods(SRC, main_events)
    excluded = build_excluded(evs, SRC)
    dump = lambda name, obj: (OUT / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')  # noqa: E731
    dump('events.review.json', main_events)
    dump('periods.review.json', periods)
    dump('sources.review.json', SRCL)
    dump('excluded.review.json', excluded)
    (OUT / 'trazabilidad').mkdir(exist_ok=True)
    dump('trazabilidad/inputs.sha256.json', {k: hashlib.sha256(v.read_bytes()).hexdigest() for k, v in INPUTS.items()})
    dump('trazabilidad/mapa-ids-4c.json', {
        'eventos': {e['id']: ('events.review.json' if e['id'] in C.ORDER else 'excluded.review.json › conditioned') for e in E4},
        'periodos': {p['id']: 'periods.review.json' for p in P4}, 'fuentes': {s['id']: 'sources.review.json' for s in S4}})
    print(f'{len(main_events)} acontecimientos (+{len(RETAINED)} retenido), {len(periods)} períodos, {len(SRCL)} fuentes, {len(excluded["excludedCandidates"])} candidatos excluidos')


if __name__ == '__main__':
    main()
