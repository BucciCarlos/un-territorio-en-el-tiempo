"""Datos curados de 6S. Ejecutar con Python 3; escribe sólo junto a este archivo.

Los CSV son borradores de investigación, no una autorización editorial.
Listas dentro de celdas: separador |. Vacío = desconocido/no establecido.
"""
from pathlib import Path
import csv

ROOT = Path(__file__).resolve().parent


def write(name, rows):
    with (ROOT / name).open('w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)


sources = []


def source(id, title, url, kind, read, locator, rights, local='', note=''):
    sources.append(dict(id=id, titulo=title, url=url, tipo=kind, consulta='2026-10-15',
                        lectura=read, localizador=locator, derechos=rights,
                        evidencia_local=local, observaciones=note))


source('S01', 'AGN: Cartografía histórica argentina', 'https://www.argentina.gob.ar/interior/archivo-general/cartografia-historica', 'institucional', 'pagina_y_catalogo_leidos', 'Hoja 3: Cartografía histórica del recurso incrustado', 'CC BY 4.0 general del sitio; revisar excepciones de terceros', 'evidencias/agn-cartografia.html', 'Catálogo orientador; su columna fecha mezcla fecha representada y de producción.')
source('S02', 'Términos de Argentina.gob.ar', 'https://www.argentina.gob.ar/terminos-y-condiciones', 'derechos', 'texto_leido', 'Propiedad intelectual; contenido de terceros', 'CC BY 4.0 salvo indicación contraria', 'evidencias/argentina-terminos.html', 'No resuelve por sí solo autoría ni permiso de cada lámina.')
source('S03', 'Grondona: Carta de Entre Ríos, 1862', 'https://www.argentina.gob.ar/sites/default/files/8._carta_de_entre_rios.pdf', 'mapa_de_epoca', 'pdf_descargado_mapa_inspeccionado', 'AR-AGN-MAP01-II209; PDF p.2 mapa / p.3 descripción', 'Obra antigua; envoltorio dice uso educativo; alcance de reutilización pendiente', 'evidencias/agn-er1862.pdf', 'Aprobación provincial consta en cartela; no equivale a deslinde legal de cada segmento.')
source('S04', 'Grondona: territorio administrado del Estado de Buenos Aires, 1858', 'https://www.argentina.gob.ar/sites/default/files/23._el_estado_de_buenos_aires.pdf', 'mapa_de_epoca', 'pdf_descargado_mapa_inspeccionado', 'AR-AGN-MAP01-I203; PDF p.2', 'Obra antigua; reproducción AGN por revisar', 'evidencias/agn-ba1858.pdf', 'Distinguir frontera defensiva y tolderías; no cerrar todo el marco como dominio efectivo.')
source('S05', 'Oroño: proyecto de límites provinciales, 1869', 'https://www.argentina.gob.ar/sites/default/files/18._proyecto_de_limites_provinciales_1869.pdf', 'mapa_propuesta', 'pdf_descargado_mapa_inspeccionado', 'PDF p.2; leyenda límites existentes/proyectados', 'Reproducción y edición AGN pendientes', 'evidencias/agn-orono1869.pdf', 'No representa una ley de límites sancionada.')
source('S06', 'Esquema del virreinato después de la separación de Puno, 1796', 'https://www.argentina.gob.ar/sites/default/files/3._el_virreinato_del_rio_de_la_plata.pdf', 'esquema_retrospectivo_fecha_produccion_desconocida', 'pdf_descargado_mapa_inspeccionado', 'AR-AGN-MAP01-I2; PDF p.2', 'Autor y fecha de producción desconocidos; no habilitar derivados', 'evidencias/agn-virreinato1796.pdf', '1796 es fecha representada; no demuestra originalidad de época.')
source('S07', 'Mapa del Chaco: colonia y fuertes proyectados, catálogo 1780', 'https://www.argentina.gob.ar/sites/default/files/34.el_gran_chaco_periodo_colonial.pdf', 'mapa_proyecto_colonial', 'pdf_descargado_mapa_inspeccionado', 'AR-AGN-MAP01-I22; PDF p.2', 'Autoría y reproducción sin cierre', 'evidencias/agn-chaco1780.pdf', 'Proyecto no es ejecución; etiquetas indígenas no son polígonos étnicos.')
source('S08', 'Echenique: Córdoba, 1866', 'https://www.argentina.gob.ar/sites/default/files/10._cordoba_1866_tapa_color_.pdf', 'mapa_catalogado', 'catalogo_leido_descarga_404', 'AR-AGN-MAP01-II186', 'Sin cierre de derechos de reproducción', '', 'No se inspeccionó la lámina completa.')
source('S09', 'Departamento Topográfico: registro rural bonaerense, 1864', 'https://www.argentina.gob.ar/sites/default/files/11._pba_1864.pdf', 'mapa_catastral_catalogado', 'catalogo_leido_descarga_404', 'AR-AGN-MAP01-II124', 'Sin cierre de derechos de reproducción', '', 'Parcelas no son automáticamente jurisdicciones políticas.')
source('S10', 'British Library: lámina en La Confédération Argentine de Du Graty, 1858', 'https://www.flickr.com/photos/britishlibrary/11055370253/', 'mapa_de_epoca_digitalizado', 'ficha_html_leida', 'Digital Store 10481.f.9; imagen de página 379', 'No known copyright restrictions / Flickr Commons; no garantía ni CC0', 'evidencias/bl-dugraty1858.html', 'Georeferencer enlazado devolvió 403; sin raster rectificado adquirido.')
source('S11', 'AGN autoridad: Gobernación del Tucumán', 'https://koha-agn.mininterior.gob.ar/cgi-bin/koha/opac-authoritiesdetail.pl?authid=6532&marc=1', 'autoridad_archivistica', 'extracto_indexado_no_pagina_completa', 'Registro de autoridad 6532', 'Sólo referencia factual; no licencia de mapas', '', '29-08-1563; separación de Chile y dependencia de Charcas; corroborar cédula original.')
source('S12', 'Museo del Norte: fundación de Salta y antiguo Tucumán', 'https://museodelnorte.cultura.gob.ar/noticia/fundacion-de-salta-historia-del-antiguo-tucuman-y-la-conquista-en-el-noroeste-argentino/', 'historia_institucional', 'extracto_indexado', 'Proceso de fundaciones y reorganización de 1563', 'Consulta; no licencia geográfica')
source('S13', 'PARES: capitulación con Simón de Alcazaba', 'https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/244408/imprimir', 'descripcion_documento_primario', 'extracto_indexado', 'Catálogo PARES descripción 244408', 'Consulta documental; reproducción no examinada', '', 'Concesión de 1534 no prueba control del espacio concedido.')
source('S14', 'Capitulación de Pedro de Mendoza, 1534', 'https://es.wikisource.org/wiki/Capitulaci%C3%B3n_de_Pedro_de_Mendoza_%281534%29', 'transcripcion_primaria', 'extracto_indexado', '21 de mayo de 1534', 'Texto antiguo; edición Wikisource CC BY-SA; cotejo pendiente')
source('S15', 'IGN Perú: historia', 'https://app4.ign.gob.pe/capitulos/uno/historia.php', 'historia_institucional', 'extracto_indexado_descarga_fallida_SSL', 'Creación virreinato 20-11-1542; instalación 1544', 'No se reutiliza cartografía', '', 'La adquisición local falló por certificado; no se desactivó su verificación.')
source('S16', 'Memoria Chilena: Pedro de Valdivia', 'https://www.memoriachilena.gob.cl/602/w3-article-767.html', 'biblioteca_nacional_historia', 'extracto_indexado', 'Cronología 1541 / 1548', 'Consulta factual; no permiso geográfico', '', 'Título, instalación y delimitación son hitos distintos.')
source('S17', 'Góngora: estudio del Estado colonial chileno', 'https://www.memoriachilena.gob.cl/archivos2/pdfs/mc0001552.pdf', 'academica', 'extracto_indexado', 'p.66: delimitación de 1548', 'Consulta; no derivados cartográficos')
source('S18', 'Cancillería Paraguay: límites durante la colonia', 'https://www2.mre.gov.py/cndl/index.php/noticias/paraguay-y-sus-limites-durante-la-epoca-de-la-colonia?ccm_order_by=cv.cvDatePublic&ccm_order_by_direction=desc&ccm_paging_p=37', 'historia_institucional', 'extracto_indexado', 'División de 1617', 'Consulta; no licencia geográfica', '', 'Perspectiva institucional; no usar como consenso sobre áreas disputadas.')
source('S19', 'PARES autoridad: Pedro de Ceballos', 'https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/151629', 'autoridad_archivistica', 'pagina_leida', 'Nombramiento virrey 01-08-1776', 'Referencia factual')
source('S20', 'Ordenanza de Intendentes y modificaciones de 1783', 'https://es.wikisource.org/wiki/Ordenanza_de_Intendentes_del_R%C3%ADo_de_la_Plata', 'transcripcion_primaria', 'articulos_seleccionados_leidos', 'Art.I 1782; modificaciones 05-08-1783', 'Texto antiguo; edición CC BY-SA 4.0; cotejar facsímil', 'evidencias/ordenanza-1782.html', 'Plan de 1782 y aplicación modificada de 1783 no deben fusionarse.')
source('S21', 'Real ordenanza, impresión 1783, ejemplar Getty/Internet Archive', 'https://archive.org/metadata/realordenanzapar00rode', 'edicion_antigua_metadatos_y_ocr', 'metadatos_leidos_ocr_adquirido_no_cotejo_integral', 'Edición Madrid 1783; anexo modificaciones', 'Metadata IA sin licenseurl ni rights; obra antigua no implica permiso del envoltorio', 'evidencias/ordenanza-ia-metadata.json', 'OCR de consulta no constituye cotejo paleográfico completo.')
source('S22', 'Decreto de creación de Cuyo, 1813', 'https://es.wikisource.org/wiki/Ley_de_creaci%C3%B3n_de_la_Intendencia_de_Cuyo_%281813%29', 'transcripcion_primaria', 'texto_leido', '29-11-1813; ciudades y jurisdicciones respectivas', 'Texto antiguo; edición CC BY-SA', 'evidencias/decreto-cuyo-1813.html')
source('S23', 'Decreto de Tucumán y Salta, 1814', 'https://es.wikisource.org/wiki/Decreto_de_creaci%C3%B3n_de_la_Provincia_del_Tucum%C3%A1n', 'transcripcion_primaria', 'texto_leido', '08-10-1814; arts.1–2', 'Texto antiguo; edición CC BY-SA', 'evidencias/decreto-tucuman-1814.html')
source('S24', 'Decreto de Entre Ríos y Corrientes, 1814', 'https://es.wikisource.org/wiki/Decreto_de_creaci%C3%B3n_de_las_provincias_de_Corrientes_y_de_Entre_R%C3%ADos', 'transcripcion_primaria', 'texto_leido', '10-09-1814; arts.1–4; oldid 846918', 'Texto antiguo; edición CC BY-SA 4.0', 'evidencias/decreto-er-corrientes-1814.html', 'Descripción fluvial explícita; no es polígono ni certificación de administración de Misiones.')
source('S25', 'AGN: Bicentenario Asamblea XIII e Independencia', 'https://www.argentina.gob.ar/sites/default/files/bicentenario_de_la_asamblea_xiii_e_independencia.pdf', 'catalogo_archivistico', 'extracto_indexado', 'p.124; AGC XIII 10-1742 doc.166; decreto 10-09-1814', 'Sólo referencia; reproducción pendiente')
source('S26', 'Cámara Corrientes: listado de decretos', 'https://www.hcdcorrientes.gov.ar/RECOPILACIONES/Listadodedecretos-confecha-17-06-2014.pdf', 'indice_normativo', 'extracto_indexado', 'Entrada de creación fechada 18-09-1814; RO 1821 p.12', 'Consulta', '', 'Discrepa con fecha 10 en texto S24 y catálogo S25; requiere cotejo.')
source('S27', 'Santa Fe: Ley 14354, conmemoración autonomía', 'https://www.santafe.gob.ar/boletinoficial/ver.php?seccion=2024%2F2024-12-12ley14354-2024.html', 'norma_conmemorativa_actual', 'extracto_indexado', '26-04-1815 como fecha conmemorativa', 'Consulta; no norma original 1815')
source('S28', 'Gobierno Santa Fe: proceso autonómico de 1815', 'https://www.santafe.gov.ar/noticias/noticia/212131/', 'historia_institucional', 'extracto_indexado', 'Marzo–abril 1815', 'Consulta factual', '', 'Varios actos; conmemoración y ruptura no son el mismo acontecimiento.')
source('S29', 'Acta de autonomía de San Luis', 'https://es.wikisource.org/wiki/Acta_de_autonom%C3%ADa_de_San_Luis_%2826_de_febrero_de_1820%29', 'transcripcion_primaria', 'extracto_indexado', '26-02-1820; antecedente 15-02', 'Texto antiguo; edición CC BY-SA')
source('S30', 'UNSL: bicentenario autonomía', 'https://noticias.unsl.edu.ar/11/02/2020/la-unsl-reconoce-el-bicentenario-de-la-autonomia-de-san-luis/', 'universidad_historia', 'extracto_indexado', '26-02-1820; gobernador 23-03', 'Consulta factual')
source('S31', 'San Luis: 205 años autonomía', 'https://agenciasanluis.com/2025/02/25/1031017-se-cumplen-205-anos-de-la-declaracion-de-la-autonomia-provincial/', 'historia_institucional', 'extracto_indexado', '15 y 26-02-1820; gobernador 01-03', 'Consulta factual', '', 'Discrepa con S30 sobre fecha de gobernador; no afecta acta del 26.')
source('S32', 'Cámara San Juan: historia legislativa', 'https://diputadossanjuan.gob.ar/institucional/algo-de-historia/historia-del-poder-legislativo-de-san-juan', 'historia_institucional', 'extracto_indexado', 'Separación 01-03-1820', 'Consulta factual', '', 'Cronología interna contiene 09-01-1821 antes de marzo 1820; no copiar sin cotejar.')
source('S33', 'Gobierno Mendoza: primera sesión legislativa', 'https://www.mendoza.gov.ar/prensa/homenaje-a-ignacio-molina-y-la-primer-sesion-de-la-legislatura-de-mendoza/', 'historia_institucional', 'extracto_indexado', 'Marzo 1820; sesión 12-07', 'Consulta factual')
source('S34', 'La Rioja: autonomía provincial', 'https://capitalhumano.larioja.gob.ar/index.php/calendario/31-autonomia-provincial', 'historia_institucional', 'extracto_indexado', '01-03-1820; conmemoración Ley 10242', 'Consulta factual')
source('S35', 'Cámara Diputados: bicentenario La Rioja', 'https://www.hcdn.gob.ar/comisiones/permanentes/ccultura/proyecto.html?exp=0016-D-2020', 'fundamentos_proyecto_actual', 'extracto_indexado', 'Intentos 1815–1816 / autonomía 1820', 'Consulta; proyecto no es ley histórica')
source('S36', 'Legislatura Córdoba: día de la autonomía', 'https://legislaturacba.gob.ar/dia-de-la-declaracion-de-la-autonomia-de-la-provincia-de-cordoba/', 'historia_institucional', 'extracto_indexado', 'Ley 10689; fecha conmemorativa 18 de marzo', 'Consulta factual', '', '18 de marzo recuerda muerte del gobernador; no fechar con ello la creación en 1820.')
source('S37', 'Gobierno Santiago: aniversario autonomía', 'https://sde.gob.ar/2023/04/27/27-de-abril-santiago-del-estero-celebra-el-203-aniversario-de-su-autonomia-provincial/', 'historia_institucional', 'extracto_indexado', '27-04-1820', 'Consulta factual')
source('S38', 'Gargaro: autonomía de Santiago del Estero', 'https://www.santiagocultura.gob.ar/libros/biblioteca/04.pdf', 'estudio_documental', 'extracto_indexado', 'p.33; acta sin fecha; inferencia del 27-04; Vinará 1821', 'Consulta; derechos de edición no establecidos', '', 'Fecha convencional y fecha inscrita en acta no son equivalentes.')
source('S39', 'Senado Catamarca: sesión 26-08-2021', 'https://sitiosenado.catamarca.gob.ar/media/legislativo/sesion/2021-08-26_ORDINARIA_15.pdf', 'conmemoracion_institucional', 'extracto_indexado', '25-08-1821', 'Consulta; no acta original')
source('S40', 'Legislatura Jujuy: conmemoración autonomía', 'https://sileju.legislaturajujuy.gov.ar/home/ftp/186-DP-22/186-DP-22.pdf', 'conmemoracion_institucional', 'extracto_indexado', '18-11-1834', 'Consulta; no acta original')
source('S41', 'Constitución Estado de Buenos Aires, 1854', 'https://www.hcdiputados-ba.gov.ar/index.php?id=2&page=normativas&section=constitucionProvincial', 'transcripcion_primaria_institucional', 'arts_1_2_leidos', 'Estado Buenos Aires 1854–1873; sección I', 'Norma antigua; edición institucional por revisar', 'evidencias/constitucion-ba-1854.html', 'Descripción territorial declarada no equivale a control efectivo.')
source('S42', 'Ley 201: cese federalización Entre Ríos', 'https://www.argentina.gob.ar/normativa/nacional/ley-201-280873', 'metadatos_norma', 'ficha_leida_no_texto_completo', 'Sanción 29-09-1858; RN tomo IV p.162', 'Metadatos públicos; no geometría', 'evidencias/ley201-1858.html', 'Numeración histórica; cese provincial no resuelve por sí solo distrito Paraná.')
source('S43', 'Ley 28: territorios fuera de límites o posesión provinciales', 'https://es.wikisource.org/wiki/Ley_28_Nacionalizaci%C3%B3n_de_los_territorios_fuera_de_los_l%C3%ADmites_o_posesiones_de_las_provincias', 'transcripcion_primaria', 'texto_leido_copia_local', 'Sanción 13-10-1862; promulgación 17-10; arts.1 y 3', 'Texto antiguo; edición CC BY-SA', 'evidencias/ley28-1862.html')
source('S44', 'Ley 215: ocupación de la tierra, 1867', 'https://es.wikisource.org/wiki/Ley_215_de_ocupaci%C3%B3n_de_la_tierra%2C_1867', 'transcripcion_primaria', 'texto_leido_copia_local', '13-08-1867; arts.1–4 y 9', 'Texto antiguo; edición CC BY-SA', 'evidencias/ley215-1867.html', 'Disposición de avance futuro; art.9 condiciona ejecución; no acredita ejecución en 1867.')
source('S45', 'Ley 215, ficha oficial', 'https://www.argentina.gob.ar/normativa/nacional/ley-215-281173', 'metadatos_norma', 'ficha_leida', 'Sanción 13-08-1867; registro impreso 1869', 'Metadatos públicos', 'evidencias/ley215-metadata.html', 'No confundir año de publicación del Registro con sanción.')
source('S46', 'Allende: polémica de límites de 1869', 'https://repositorio.anh.org.ar/bitstream/anh/496/1/BaANH50650%20Investigaciones%20y%20ensayos%2042%20-%20Academia%20Nacional%20de%20la%20Historia.pdf', 'academica', 'extracto_indexado', 'Artículo de Andrés R. Allende; p.57 y siguientes', 'Consulta; no licencia de derivados', '', 'Debate parlamentario mayo/agosto 1869; proyecto no equivale a sanción.')
source('S47', '5H fuentes editoriales heredadas', '../../contenido-editorial-v2/sources.review.json', 'paquete_local_preexistente', 'registros_seleccionados_leidos', 'Ordenanza / Constitución / San Nicolás / Flores / Ley 28', 'Cada original mantiene sus derechos', '', 'Fuente de ruteo: revisar originales antes de publicación; no aprobación heredada.')
source('S48', '6N auditoría cartográfica', '../6N-auditoria-cartografica/INFORME-6N.md', 'auditoria_local', 'leida', 'ANIDA/OHM y restricciones', 'No transfiere licencias', '', 'ANIDA NC-ND; geometrías accesibles no son autorización de derivados.')
source('S49', '6O alternativas cartográficas', '../6O-fuentes-alternativas/INFORME-6O.md', 'auditoria_local', 'leida', 'Candidatos O01–O19 y reconstrucciones', 'Consultar fichas individuales', '', 'No repetir descartes de mapas mal fechados, OHM ni armonizaciones censales.')
source('S50', '6O: fuentes candidatas y derechos individuales', '../6O-fuentes-alternativas/fuentes-candidatas.csv', 'inventario_local', 'leido', 'O01 Cruz Cano CNIG / O02 BL / O03 Arrowsmith / O04 Colton', 'O01 CC BY 4.0; O02–04 declaraciones individuales de obra antigua; alcance según 6O')
with (ROOT.parent / '6O-fuentes-alternativas/fuentes-candidatas.csv').open(encoding='utf-8', newline='') as f:
    for old in csv.DictReader(f):
        if old['id'] in ('O01','O02','O03','O04'):
            source('S'+str(50+int(old['id'][1:])), old['titulo'], old['url_original'],
                   'mapa_reutilizable_heredado_6O', 'auditoria_6O_leida_no_nueva_adquisicion',
                   old['id']+'; '+old['fecha_documento'], old['licencia_estado'], '',
                   'Derechos: '+old['url_derechos']+'; '+old['limitaciones_y_pendientes'])
source('S55', 'Acuerdo de San Nicolás, copia GCBA', 'https://biblioteca-digital.bue.edu.ar/frontend/politica-actualidad-y-documentos-historicos/7730/5627/download', 'transcripcion_primaria_heredada', 'ficha_5H_leida_no_nuevo_cotejo', '31-05-1852; art.18 y adicional', 'Norma antigua; derechos edición Legón/Medrano 1953 por revisar')
source('S56', 'Constitución de 1853, texto original', 'https://es.wikisource.org/wiki/Constituci%C3%B3n_de_la_Naci%C3%B3n_Argentina_%281853%29', 'transcripcion_primaria_heredada', 'ficha_5H_leida_no_nuevo_cotejo', '01-05-1853; arts.3 y 64 incs.14–15; Ravignani 1937', 'Norma antigua; edición Wikisource CC BY-SA')
source('S57', 'Pactos de Flores, copia GCBA', 'https://biblioteca-digital.bue.edu.ar/frontend/politica-actualidad-y-documentos-historicos/7730/5650/download', 'transcripcion_primaria_heredada', 'ficha_5H_leida_no_nuevo_cotejo', 'Convenio 1859; complementario y ley de 1860', 'Normas antiguas; reproducción editorial por revisar')
source('S58', 'Pacto Federal, transcripción educ.ar', 'https://backend.educ.ar/refactor_resource/get-attachment/22650', 'transcripcion_primaria_heredada', 'registro_6D_leido_no_nuevo_cotejo', '04-01-1831; preámbulo, arts.1–5 y 15–17; Gianello 1978 p.394', 'Derechos de edición no cerrados; consulta factual', '', 'Buenos Aires, Entre Ríos y Santa Fe firman; Corrientes adhiere después. No simultaneidad de todas las provincias.')
source('S59', 'Naveg@mérica 28 (2022): gobernadores entrerrianos', 'https://ri.conicet.gov.ar/bitstream/handle/11336/204757/CONICET_Digital_Nro.d25cb2db-efb5-4b58-ba5e-86fda5256e13_B.pdf?isAllowed=y&sequence=2', 'academica_repositorio', 'extracto_indexado', 'p.5; cuadro 1; período de la República 1820–1821', 'Consulta factual; licencia del artículo no examinada', '', 'Distingue Ramírez hasta julio de 1821 y López Jordán después; su muerte no es fecha única de extinción.')
source('S60', 'Archivo Histórico Tucumán: sanción de la Constitución de la República', 'https://archivohistorico.tucuman.gov.ar/efemerides/ver/129', 'archivo_historia_institucional', 'extracto_indexado', 'Efeméride de septiembre; período septiembre 1820–agosto 1821', 'Consulta factual; no licencia geográfica', '', 'Fuente sobre etapa constitucional; no resuelve todos los actos previos ni el control de Santiago y Catamarca.')
source('S61', 'Archivo Histórico PBA: nacimiento institucional provincial', 'https://archivohistoricopba.gba.gob.ar/articulo-noticia/noticias/el-nacimiento-institucional-de-la-provincia-de-buenos-aires', 'archivo_historia_institucional', 'extracto_indexado', 'Acontecimientos de 1820 desde la mirada de Ricardo Levene', 'Consulta factual; no licencia geográfica', '', 'Proceso institucional; no fija aquí una fecha diaria ni un perímetro.')
source('S62', 'AGN: El 25 de Mayo de 1810', 'https://www.argentina.gob.ar/sites/default/files/el_25_de_mayo_de_1810.pdf', 'documento_archivistico_catalogado', 'extracto_indexado_no_pdf_inspeccionado', 'Documento Buenos Aires 25-05-1810', 'Uso educativo; reproducción por revisar', '', 'Referencia concreta para el cambio de autoridad; cotejo del facsímil pendiente.')
source('S63', 'Tratado del Pilar, copia GCBA heredada de 5H', 'https://biblioteca-digital.bue.edu.ar/descargar/7d33e1-pacto-del-pilar-1820.pdf', 'transcripcion_primaria_heredada', 'registro_5H_leido_no_nuevo_cotejo', '23-02-1820; convención entre gobiernos de Buenos Aires, Santa Fe y Entre Ríos', 'Norma antigua; reproducción editorial por revisar', '', 'Atestigua gobiernos provinciales; no es acta de creación ni deslinde de todas sus jurisdicciones.')

entities = []


def entity(id, name, kind, start, end, authority, seat, sources, limits='', note='', status='respaldada_con_cotejo_pendiente', plane='A', origin='', successor=''):
    entities.append(dict(id=id, nombre_historico=name, tipo=kind, fecha_creacion=start,
                         fecha_transformacion_o_fin=end, autoridad=authority, sede=seat,
                         fuente_ids=sources, fundamento='Ver fuentes y acontecimientos asociados',
                         anterior_ids=origin, sucesora_ids=successor, limites_documentados=limits,
                         plano=plane, geometria_id='', geometria_disponible='false',
                         precision='entidad_sin_poligono', controversias=note, revision=status,
                         derechos='Hechos y síntesis original; reproducciones según fuentes', publicable='false'))


entity('E-NAND', 'Nueva Andalucía: concesión a Mendoza', 'gobernacion_concedida', '1534-05-21', '', 'Carlos I', '', 'S14', 'Leguas y referencias de capitulación: requieren interpretación histórica', 'No identificar con un polígono de la Argentina actual; sustituciones posteriores no cerradas.', plane='C')
entity('E-NLEON', 'Nueva León: concesión a Alcazaba', 'gobernacion_concedida', '1534', '', 'Carlos I', '', 'S13', 'Extensión de la concesión descrita en leguas', 'Intento de implantación no prueba administración de toda la concesión.', plane='C')
entity('E-PERU', 'Virreinato del Perú', 'virreinato', '1542-11-20', '', 'Carlos I', 'Lima', 'S15', note='1776 separa dependencias; no extingue el virreinato. Instalación distinta de creación.')
entity('E-CHILE', 'Gobernación de Chile', 'gobernacion', '1541', '', 'Cabildo / Corona; título confirmado posteriormente', 'Santiago', 'S16|S17', note='Formación por etapas 1541–1548; límites y dependencia no uniformes.', status='condicionada_fecha_y_dependencias')
entity('E-TUC-COL', 'Gobernación del Tucumán, Juríes y Diaguitas', 'gobernacion', '1563-08-29', '1783', 'Felipe II', 'Santiago del Estero; traslado a Salta por precisar', 'S11|S12', 'Jurisdicciones urbanas; sin deslinde continuo verificado', 'Dependencia de Audiencia de Charcas no equivale a ocupación efectiva de todos los valles.', origin='E-CHILE', successor='E-I-CBA|E-I-SALTA')
entity('E-CUYO-COL', 'Cuyo bajo jurisdicción de Chile', 'corregimiento_contextual', '', '1776', 'Autoridad colonial de Chile', 'Mendoza', 'S16|S17|S20', note='No se cerró norma de creación ni fecha de instalación del corregimiento; no usar 1561 como creación automática.', status='condicionada_norma_original', successor='E-VRP')
entity('E-RP-PY', 'Gobernación del Río de la Plata y Paraguay', 'gobernacion_contextual', '', '1617', 'Corona', 'Asunción', 'S14|S18', note='Identidad y cambios de nombre del antecedente de 1617 requieren expediente; no igualar sin más a concesión de 1534.', status='condicionada_serie_legal', successor='E-RP1617|E-PY1617')
entity('E-RP1617', 'Gobernación del Río de la Plata', 'gobernacion', '1617', '1782', 'Felipe III', 'Buenos Aires', 'S18|S20', note='Fecha de instalación distinta del acto de separación; transformación en intendencia no instantánea.', origin='E-RP-PY', successor='E-I-BA')
entity('E-PY1617', 'Gobernación del Paraguay', 'gobernacion', '1617', '1782', 'Felipe III', 'Asunción', 'S18|S20', note='Guayrá y Misiones incluyen disputas y cambios de control no resueltos aquí.', origin='E-RP-PY', successor='E-I-ASU')
entity('E-VRP', 'Virreinato del Río de la Plata', 'virreinato', '1776-08-01', '', 'Carlos III', 'Buenos Aires', 'S19|S20', note='Revolución 1810 no extingue simultáneamente todas las dependencias; perspectiva de autoridades concurrentes.', origin='E-PERU')
for id, name, seat, start, parent in [
    ('E-I-BA','Buenos Aires','Buenos Aires','1782','E-RP1617'),
    ('E-I-ASU','Paraguay','Asunción','1782','E-PY1617'),
    ('E-I-POT','Potosí','Potosí','1782',''),
    ('E-I-PAZ','La Paz','La Paz','1782',''),
    ('E-I-CHA','La Plata / Charcas','La Plata','1782',''),
    ('E-I-CBA','Córdoba del Tucumán','Córdoba','1783-08-05','E-TUC-COL'),
    ('E-I-SALTA','Salta del Tucumán','Salta','1783-08-05','E-TUC-COL'),
    ('E-I-COCHA','Cochabamba','Cochabamba','1783-08-05','')]:
    entity(id, 'Intendencia de '+name, 'intendencia', start, '', 'Carlos III', seat, 'S20|S21', note='Fecha de disposición; instalación y posteriores cambios no cerrados. Sin polígono.', origin=parent)
for id, name in [('E-PLAN-MZA','Mendoza'),('E-PLAN-TUC','San Miguel del Tucumán'),('E-PLAN-SCZ','Santa Cruz de la Sierra')]:
    entity(id, 'Intendencia proyectada de '+name, 'intendencia_plan_1782', '1782', '1783-08-05', 'Carlos III', name, 'S20|S21', note='Plan modificado; no representar como administración plenamente instalada.', status='plan_legal_no_asumir_ejecucion')
for id, name in [('E-G-MON','Montevideo'),('E-G-MIS','Misiones'),('E-G-MOX','Moxos'),('E-G-CHI','Chiquitos')]:
    entity(id, 'Gobierno de '+name, 'gobierno_regimen_especial', '', '', 'Corona', '', 'S20', note='Existencia reconocida en reorganización; no se investigó fecha inicial ni deslinde.', status='atestiguada_1783_no_inicio_conocido')
entity('E-PUNO', 'Intendencia de Puno', 'intendencia_contextual', '', '', 'Corona', 'Puno', 'S06', note='Transferencia representada en 1796; falta norma original para día y alcance.', status='condicionada_documento_original')
entity('E-CUYO1813', 'Gobierno Intendencia de Cuyo', 'intendencia_revolucionaria', '1813-11-29', '1820', 'Segundo Triunvirato', 'Mendoza', 'S22', 'Mendoza, San Juan y San Luis con sus jurisdicciones', 'Capital conocida a escala ciudad; no se suministran coordenadas.', origin='E-I-CBA', successor='E-MZA|E-SJ|E-SL')
entity('E-TUC1814', 'Provincia del Tucumán', 'provincia_intendencia', '1814-10-08', '1821', 'Gervasio A. de Posadas', 'San Miguel de Tucumán', 'S23|S37|S39', 'Tucumán, Santiago y Catamarca con sus jurisdicciones', 'No confundir con Tucumán actual ni omitir secesiones de 1820–1821.', origin='E-I-SALTA', successor='E-TUC|E-SDE|E-CAT')
entity('E-SALTA1814', 'Provincia de Salta', 'provincia_intendencia', '1814-10-08', '', 'Gervasio A. de Posadas', 'Salta', 'S23|S40', 'Salta, Jujuy, Orán, Tarija y Santa María en la disposición', 'Inclusión legal no acredita control; Tarija y Santa María requieren historia jurisdiccional propia.', origin='E-I-SALTA', successor='E-JUJ')
entity('E-ER', 'Provincia de Entre Ríos', 'provincia', '1814-09-10', '', 'Posadas; luego autoridades provinciales', 'Concepción del Uruguay según decreto; cambios posteriores pendientes', 'S24|S25|S26|S03|S42', 'Descripción de ríos y arroyos en art.1 del decreto', 'Fecha 18 en índice S26 frente a 10 en S24/S25; norte no igualar al actual.', origin='E-I-BA')
entity('E-CORR', 'Provincia de Corrientes', 'provincia', '1814-09-10', '', 'Posadas; luego autoridades provinciales', 'Corrientes; residencia en Candelaria en guerra según decreto', 'S24|S25|S26', 'Art.2: ríos y línea portuguesa, incluyendo pueblos de Misiones', 'Ámbito normativo y control artiguista/directorial distintos; no polígono actual.', origin='E-I-BA')
entity('E-SF', 'Provincia de Santa Fe', 'provincia_autonoma', '1815', '', 'Cabildo y autoridades locales', 'Santa Fe', 'S27|S28', note='Proceso marzo–abril; 26 de abril es fecha conmemorativa; control disputado.', origin='E-I-BA')
for id,name,date,seat,src,parent,note in [
 ('E-SL','San Luis','1820-02-26','San Luis','S29|S30|S31','E-CUYO1813','Acta posterior al movimiento del 15; discrepancia sobre elección del gobernador.'),
 ('E-SJ','San Juan','1820-03-01','San Juan','S32','E-CUYO1813','Cotejar acta: la página institucional contiene una inconsistencia en otra fecha.'),
 ('E-MZA','Mendoza','1820-03','Mendoza','S33','E-CUYO1813','Resolución mensual; no adjudicar un mismo día a las tres autonomías.'),
 ('E-LR','La Rioja','1820-03-01','La Rioja','S34|S35','E-I-CBA','Intentos previos 1815–1816 no equivalen a autonomía continuada.'),
 ('E-CBA','Córdoba','1820','Córdoba','S36','E-I-CBA','18 de marzo conmemorativo no es creación comprobada en 1820.'),
 ('E-SDE','Santiago del Estero','1820-04-27','Santiago del Estero','S37|S38','E-TUC1814','Día convencional inferido; acta sin fecha según Gargaro.'),
 ('E-CAT','Catamarca','1821-08-25','Catamarca','S39','E-TUC1814','Norma original y límites pendientes.'),
 ('E-TUC','Tucumán tras las separaciones','1821','San Miguel de Tucumán','S23|S38|S39','E-TUC1814','Entidad residual analítica; 1821 es fase de consolidación, no acta de creación nueva.'),
 ('E-JUJ','Jujuy','1834-11-18','San Salvador de Jujuy','S40','E-SALTA1814','Acta y reconocimiento de Salta no cotejados; litigios no resueltos.')]:
    entity(id, 'Provincia de '+name, 'provincia_autonoma', date, '', 'Autoridades provinciales / cabildo', seat, src, note=note, origin=parent)
entity('E-BA', 'Provincia de Buenos Aires', 'provincia_identidad_continuada', '1820', '', 'Autoridades provinciales', 'Buenos Aires', 'S41|S47', note='Identidad continúa a través del Estado 1852–1860; sólo cambian relaciones institucionales.', origin='E-I-BA')
entity('E-ER-REP', 'República de Entre Ríos', 'union_provincial_contextual', '1820', '1821', 'Francisco Ramírez; sucesión posterior por precisar', '', 'S59', note='Incorporar actas y distritos antes de activar cronología precisa; no fusión de los polígonos actuales. No extinguir automáticamente con muerte de Ramírez.', status='pendiente_fuente_primaria')
entity('E-TUC-REP', 'República del Tucumán', 'organizacion_provincial_contextual', '1820', '1821', 'Bernabé Aráoz', 'San Miguel de Tucumán', 'S60', note='S60 refiere etapa constitucional septiembre1820–agosto1821; actos previos y control territorial pendientes.', status='pendiente_fuente_primaria')
entity('E-CONF', 'Confederación Argentina', 'vinculo_interprovincial', '1831', '', 'Provincias pactantes; autoridades nacionales desde 1853', 'Sede nacional Paraná en fase 1854–1861; no capital única para toda la etapa', 'S47', note='Adhesiones sucesivas al Pacto Federal, luego Constitución: no un polígono fijo desde 1831.', status='condicionada_cotejo_pactos')
entity('E-BA-EST', 'Estado de Buenos Aires', 'estado_separado_fase_de_E_BA', '1852', '1860', 'Autoridades bonaerenses', 'Buenos Aires', 'S41|S04|S47', 'Constitución 1854 art.2: declaración territorial', 'Separación 1852, constitución 1854, pacto 1859 y reforma 1860; implementación conflictiva hasta 1862. Fin aquí es cambio constitucional, no control instantáneo.', origin='E-BA', successor='E-BA')
entity('E-ER-FED', 'Entre Ríos federalizada', 'estado_institucional_federal', '1854-03-24', '1858-09-29', 'Autoridades de la Confederación', 'Paraná', 'S42', note='Fechas según metadatos; provincia no desaparece. Distrito capital posterior requiere expediente.', status='condicionada_texto_norma', origin='E-ER', successor='E-ER')
entity('E-NAC1862', 'Territorios fuera de límites o posesión provinciales', 'categoria_juridica_no_poligono', '1862', '', 'Congreso y Poder Ejecutivo nacional', '', 'S43', note='Ley no proporciona perímetro completo ni prueba ocupación; no crea provincias patagónicas.', plane='C')

# Cierre de etapas conocidas, sin convertir la fecha límite del estudio en extinción.
for row in entities:
    if row['id'] in ('E-I-BA', 'E-I-CBA'):
        row['fecha_transformacion_o_fin'] = '1820'
    if row['id'] == 'E-I-SALTA':
        row['fecha_transformacion_o_fin'] = '1814-10-08'
    if row['id'] == 'E-BA': row['fuente_ids'] = 'S61|S63|S41'
    if row['id'] == 'E-CONF': row['fuente_ids'] = 'S58|S56|S55'

events=[]


def event(id, date, title, ids, src, change, note='', end=''):
    events.append(dict(id=id, fecha_juridica_o_historica=date, fecha_hasta=end,
                       precision_fecha=('dia' if len(date)==10 else 'mes' if len(date)==7 else 'anio'),
                       titulo=title, entidad_ids=ids, fuente_ids=src, tipo_cambio=change,
                       fecha_geometria_desde='', fecha_geometria_hasta='', geometria_id='',
                       observaciones=note, revision='pendiente_revision_humana', publicable='false'))


event('T01','1534-05-21','Concesión a Pedro de Mendoza','E-NAND','S14','concesion','No equivale a territorio ocupado.')
event('T02','1534','Concesión a Simón de Alcazaba','E-NLEON','S13','concesion')
event('T03','1541','Instalación inicial del gobierno de Chile','E-CHILE','S16|S17','formacion','Título y demarcación posteriores; no fecha única.')
event('T04','1542-11-20','Creación del Virreinato del Perú','E-PERU','S15','creacion','Instalación del virrey en 1544.')
event('T05','1548','Confirmación y delimitación del gobierno de Chile','E-CHILE','S16|S17','confirmacion','Límites textuales originales no adquiridos.')
event('T06','1563-08-29','Gobernación del Tucumán separada de Chile','E-TUC-COL|E-CHILE|E-PERU','S11|S12','separacion_dependencia','Dependencia de Charcas; sin polígono.')
event('T07','1617','División de la gobernación rioplatense-paraguaya','E-RP-PY|E-RP1617|E-PY1617','S18','division','Cédula original y aplicación pendientes; no interpolar año con polígonos actuales.')
event('T08','1776-08-01','Creación del Virreinato del Río de la Plata','E-VRP|E-PERU|E-CUYO-COL','S19|S20','transferencia_dependencia','El Perú continúa existiendo; confirmación posterior no se confunde con creación.')
event('T09','1782','Plan de ocho intendencias','E-VRP|E-I-BA|E-I-ASU|E-I-POT|E-I-PAZ|E-I-CHA|E-PLAN-MZA|E-PLAN-TUC|E-PLAN-SCZ','S20|S21','plan_legal','No mostrar plan como ejecución homogénea.')
event('T10','1783-08-05','Revisión del plan de intendencias','E-I-CBA|E-I-SALTA|E-I-COCHA|E-PLAN-MZA|E-PLAN-TUC|E-PLAN-SCZ|E-TUC-COL|E-G-MON|E-G-MIS|E-G-MOX|E-G-CHI','S20|S21','reorganizacion','Distinguir norma de instalación local.')
event('T11','1796','Separación de Puno representada en esquema AGN','E-PUNO|E-VRP|E-PERU','S06','transferencia_por_corroborrar','Fuente esquemática sin fecha de producción; recuperar norma antes de validar.')
event('T12','1810-05-25','Cambio de autoridad en Buenos Aires','E-VRP|E-I-BA','S47','ruptura_autoridad','No extingue ni transfiere automáticamente todo el virreinato; fuente primaria específica pendiente.')
event('T13','1813-11-29','Cuyo separado de Córdoba','E-I-CBA|E-CUYO1813','S22','separacion')
event('T14','1814-09-10','Entre Ríos y Corrientes separadas de Buenos Aires','E-I-BA|E-ER|E-CORR','S24|S25|S26','separacion','Índice correntino fecha 18; texto y catálogo AGN 10. No sustituir el contorno por el actual.')
event('T15','1814-10-08','Salta y Tucumán reorganizadas','E-I-SALTA|E-SALTA1814|E-TUC1814','S23','division','La norma incluye jurisdicciones hoy externas o posteriormente transferidas.')
event('T16','1815','Autonomía de Santa Fe: proceso','E-I-BA|E-SF','S27|S28','autonomia','Marzo–abril; 26 de abril conmemorativo. No escoger un instante único sin actas.')
event('T17','1820','Buenos Aires como provincia autónoma','E-BA|E-I-BA','S47','autonomia','Actos de febrero y fecha de instalación por cotejar.')
event('T18','1820-02-26','Acta de autonomía de San Luis','E-CUYO1813|E-SL','S29|S30|S31','autonomia')
event('T19','1820-03-01','Autonomía de San Juan','E-CUYO1813|E-SJ','S32','autonomia','Necesita cotejo del acta original.')
event('T20','1820-03','Mendoza tras la disolución de Cuyo','E-CUYO1813|E-MZA','S33','autonomia')
event('T21','1820-03-01','Autonomía de La Rioja','E-I-CBA|E-LR','S34|S35','autonomia')
event('T22','1820','Córdoba autónoma','E-I-CBA|E-CBA','S36','autonomia','No usar 18 de marzo como fecha de creación acreditada.')
event('T23','1820-04-27','Autonomía de Santiago del Estero','E-TUC1814|E-SDE','S37|S38','autonomia','Día inferido historiográficamente; el acta no lo inscribe según S38.')
event('T24','1820','Repúblicas de Entre Ríos y Tucumán','E-ER-REP|E-TUC-REP','S59|S60','organizacion_condicionada','Actas, distritos y vigencias precisas pendientes; no animar fusión territorial.')
event('T25','1821-08-25','Autonomía de Catamarca','E-TUC1814|E-CAT|E-TUC','S39','autonomia','Fuente conmemorativa; cotejar original.')
event('T26','1831','Pacto Federal y adhesiones','E-CONF|E-BA|E-ER|E-SF|E-CORR','S47','pacto','No equivale a creación instantánea de polígono nacional.')
event('T27','1834-11-18','Separación de Jujuy de Salta','E-SALTA1814|E-JUJ','S40','autonomia','Reconocimiento y límites pendientes.')
event('T28','1852','Buenos Aires separada de la Confederación','E-BA|E-BA-EST|E-CONF','S41|S47','separacion_institucional','San Nicolás y septiembre no son un solo acto; cotejar serie documental.')
event('T29','1853','Constitución de la Confederación','E-CONF','S47','organizacion_constitucional','Sin Buenos Aires en esta fase; no usar actuales límites nacionales.')
event('T30','1854-03-24','Federalización de Entre Ríos','E-ER|E-ER-FED|E-CONF','S42','federalizacion','Metadatos de norma; ejecución por cotejar.')
event('T31','1854','Constitución del Estado de Buenos Aires','E-BA-EST','S41','declaracion_constitucional','Ámbito reclamado del art.2 no es territorio administrado.')
event('T32','1858-09-29','Cese de federalización provincial de Entre Ríos','E-ER|E-ER-FED','S42','desfederalizacion','Distrito de Paraná requiere tratamiento propio.')
event('T33','1859-11','Pacto de San José de Flores','E-BA-EST|E-BA|E-CONF','S47','reincorporacion_pactada','Precisar firma/ratificación y discrepancia 10/11 de noviembre en revisión heredada.')
event('T34','1860','Reforma constitucional y reincorporación pactada','E-BA|E-BA-EST|E-CONF','S47','reforma','No resolver conflictos 1861 ni organización ejecutiva 1862 con un cambio cromático instantáneo.')
event('T35','1862-10-13','Ley 28: categoría de territorios nacionales','E-NAC1862','S43','declaracion_juridica','Promulgación 17-10; solicita información para fijar límites, no los da por comprobados.')
event('T36','1867-08-13','Ley 215: avance de frontera dispuesto','E-NAC1862','S44|S45','plan_ocupacion','Publicación registral 1869 no fecha de ejecución; no sombrear Patagonia como ocupada.')
event('T37','1869','Proyecto de límites de Oroño','E-CONF|E-BA|E-ER|E-CBA','S05|S46','propuesta_no_vigente','No activar como división provincial existente en el primer censo.')
for row in events:
    if row['id'] == 'T12': row['fuente_ids'] = 'S62'
    if row['id'] == 'T17': row['fuente_ids'] = 'S61|S63'
    if row['id'] == 'T26':
        row['fuente_ids'] = 'S58'
        row['observaciones'] = 'Firman Buenos Aires, Entre Ríos y Santa Fe; Corrientes adhiere después. No polígono nacional instantáneo.'
    if row['id'] == 'T28': row['fuente_ids'] = 'S55|S41'
    if row['id'] == 'T29': row['fuente_ids'] = 'S56'
    if row['id'] in ('T33','T34'): row['fuente_ids'] = 'S57'

# No fechas diarias ficticias para ordenar datos que sólo se conocen por año/mes.
events.sort(key=lambda r: (r['fecha_juridica_o_historica'].ljust(10, '-'), r['id']))

transforms=[]


def transform(id, event_id, origin, dest, relation, continues, src, note=''):
    transforms.append(dict(id=id, acontecimiento_id=event_id, origen_ids=origin,
                           destino_ids=dest, tipo_relacion=relation, origen_continua=continues,
                           fuente_ids=src, operacion_geometrica='ninguna',
                           observaciones=note, publicable='false'))


transform('R01','T06','E-CHILE','E-TUC-COL','separacion_dependencia','true','S11|S12')
transform('R02','T07','E-RP-PY','E-RP1617|E-PY1617','division','false','S18')
transform('R03','T08','E-PERU','E-VRP','transferencia_parcial_dependencias','true','S19|S20')
transform('R04','T08','E-CUYO-COL','E-VRP','transferencia_dependencia','false','S20','Cesa aquí la etapa bajo Chile, no la región ni una entidad física.')
transform('R05','T09','E-RP1617','E-I-BA','reorganizacion_plan','false','S20')
transform('R06','T09','E-PY1617','E-I-ASU','reorganizacion_plan','false','S20')
transform('R07','T10','E-TUC-COL','E-I-CBA|E-I-SALTA','division_jurisdiccional','false','S20')
transform('R08','T10','E-PLAN-MZA|E-PLAN-TUC','E-I-CBA|E-I-SALTA','sustitucion_plan','false','S20')
transform('R09','T10','E-PLAN-SCZ','E-I-COCHA','sustitucion_plan','false','S20')
transform('R10','T11','E-VRP','E-PERU|E-PUNO','transferencia_contextual','true','S06','Relación exacta pendiente de norma original.')
transform('R11','T13','E-I-CBA','E-CUYO1813','separacion','true','S22')
transform('R12','T14','E-I-BA','E-ER|E-CORR','separacion','true','S24')
transform('R13','T15','E-I-SALTA','E-TUC1814|E-SALTA1814','division','false','S23')
transform('R14','T16','E-I-BA','E-SF','autonomia_proceso','true','S27|S28')
transform('R15','T17','E-I-BA','E-BA','autonomia_residual','false','S61|S63')
transform('R16','T18','E-CUYO1813','E-SL','autonomia','true','S29')
transform('R17','T19','E-CUYO1813','E-SJ','autonomia','true','S32')
transform('R18','T20','E-CUYO1813','E-MZA','disolucion_residual','false','S33')
transform('R19','T21','E-I-CBA','E-LR','autonomia','true','S34|S35')
transform('R20','T22','E-I-CBA','E-CBA','autonomia_residual','false','S36')
transform('R21','T23','E-TUC1814','E-SDE','autonomia','true','S37|S38')
transform('R22','T24','E-ER|E-CORR','E-ER-REP','union_institucional_por_corroborar','true','S59','No reconstruir por unión de provincias actuales; Misiones pendiente.')
transform('R23','T24','E-TUC1814','E-TUC-REP','organizacion_institucional_por_corroborar','true','S60')
transform('R24','T25','E-TUC1814','E-CAT|E-TUC','separacion_y_residuo','false','S39')
transform('R25','T26','E-BA|E-ER|E-SF|E-CORR','E-CONF','pacto_adhesiones','true','S58','Corrientes adhiere después; pertenencia no es fusión territorial.')
transform('R26','T27','E-SALTA1814','E-JUJ','separacion','true','S40')
transform('R27','T28','E-BA','E-BA-EST','cambio_estado_institucional','true','S41|S47')
transform('R28','T30','E-ER','E-ER-FED','federalizacion_sin_extincion','true','S42')
transform('R29','T32','E-ER-FED','E-ER','cese_estado_federal','false','S42')
transform('R30','T33','E-BA-EST','E-CONF','reincorporacion_pactada','true','S47')
transform('R31','T34','E-BA-EST','E-BA','cambio_constitucional','false','S47','Continuidad de identidad provincial; no desplazamiento demostrado de límite.')

candidates=[]


def candidate(id, title, classification, form, src, date, use, block, plane, file='', production=''):
    candidates.append(dict(id=id, nombre=title, clase=classification, formato_disponible=form,
                           fuente_ids=src, fecha_produccion=production, periodo_representado=date,
                           geometria_desde='', geometria_hasta='', geometria_verificada='false',
                           archivo_geometria='', archivo_documental=file, plano=plane, uso_posible=use,
                           bloqueo=block, precision='sin_georreferenciacion_validada',
                           derechos_estado=('reutilizacion_documental_identificada_no_poligono' if classification=='B' else 'no_habilitado'),
                           atribucion='Ver fuentes y derechos-y-licencias.md', revision='pendiente', publicable='false'))


candidate('G01','Entre Ríos de Grondona','C','PDF raster','S03','1862','Piloto de líneas departamentales de la lámina; algunos segmentos fluviales','Cerrar derechos de reproducción; cotejar leyes, meridiano, topología y fecha de relevamiento','A|B','evidencias/agn-er1862.pdf','1862')
candidate('G02','Buenos Aires administrada de Grondona','C','PDF raster','S04','1858','Reconstrucción de líneas de frontera representadas; no cierre provincial automático','Derechos, distinción frontera militar/administración, incertidumbre y territorio indígena','B|C|D','evidencias/agn-ba1858.pdf','1858')
candidate('G03','Oroño: propuesta provincial','C','PDF raster','S05|S46','1869','Eventual capa documental de proyecto con leyenda independiente','Derechos y transcripción de leyenda; nunca capa vigente','C','evidencias/agn-orono1869.pdf','1869')
candidate('G04','Esquema virreinal pos-Puno','C','PDF esquema','S06','1796','Referencia de relaciones administrativas','Fecha de producción y autor no identificados; no georreferenciar como mapa de época','A','evidencias/agn-virreinato1796.pdf','')
candidate('G05','Chaco: colonia y fuertes proyectados','C','PDF raster','S07','1780 según catálogo','Documento de planes y presencia señalada, no control colonial','Autoría, permiso, diferenciar construido/proyectado; sin polígonos indígenas','C|D','evidencias/agn-chaco1780.pdf','')
candidate('G06','Córdoba de Echenique','C','registro_catalogo','S08','1866','Candidato a inspección futura de divisiones provinciales','Enlace 404; no lámina completa ni licencia cerrada','A',production='1866')
candidate('G07','Registro rural bonaerense','C','registro_catalogo','S09','1864','Catastro histórico; posibles referencias complementarias','Enlace 404; parcelas distintas de jurisdicciones; sin permiso cerrado','B',production='1864')
candidate('G08','Lámina Du Graty / British Library','B','imagen_en_ficha','S10','1858','Facsímil documental; estudiar qué límites dibuja antes de vectorizar','No known restrictions no garantía; no raster georreferenciado adquirido; corroboración histórica','A|C',production='1858')
candidate('G09','Cruz Cano 1775 CNIG heredado O01','B','raster_catalogado_6O','S50','1775','Marco colonial de época; no convertir toda mancha en dominio efectivo','Adquirir original y controles; revisar granularidad; CC BY 4.0 producto según 6O','A|C',production='1775')
candidate('G10','Cruz Cano BL heredado O02','B','raster_6O','S50','1775','Copia alternativa de la misma obra G09; no evidencia independiente','Aplicar atribución y declaración individual documentada en 6O; validar cartografía','A|C',production='1775')
candidate('G11','Arrowsmith 1806 heredado O03','B','raster_6O','S50','1806','Facsímil parcial virreinal','Cobertura parcial; no límites completos; edición de fuente no fecha de cada dato','A|C',production='1806')
candidate('G12','Colton 1855 heredado O04','B','raster_adquirido_en_6O','S50','1855','Facsímil comparativo sobre representación exterior','6O A sólo para facsímil; NO polígono argentino ni provincia moderna','A|C',production='1855')
candidate('G13','Decreto ER/Corrientes: trazado normativo de 1814','B','texto_no_vector','S24|S25|S26','1814-09-10','Reconstrucción original segmentada del norte de Entre Ríos y referencias fluviales','Resolver topónimos históricos y fecha 10/18; hidrografía de época; no cerrar sectores dudosos','A',production='1814')
candidate('G14','ANIDA mapas históricos modernos','D','servicio_vector_restringido','S48','1782–1852 multitemporal','Ningún derivado publicable','NC-ND; periodizaciones amplias; exclusión heredada sin repetir descarga','A')
candidate('G15','OHM / armonizaciones censales / mapas mal fechados','D','alternativas_descartadas','S48|S49','No corresponde a instantáneas políticas requeridas','Ninguna capa política pre1869','Falta procedencia o confusión fecha/objeto; no repetir búsquedas descartadas','E')
for row in candidates:
    if row['id'] in ('G09','G10','G11','G12'):
        row['fuente_ids'] += '|S'+str(51+int(row['id'][1:])-9)

layers=[]


def layer(id, start, end, title, ids, events, candidates, mode, what, missing, plane='A'):
    layers.append(dict(id=id, escena_6Q_propuesta=title, ventana_desde=start, ventana_hasta=end,
                       entidad_ids=ids, acontecimiento_ids=events, candidato_ids=candidates,
                       plano=plane, modo_actual=mode, representacion_admisible_tras_revision=what,
                       falta_para_poligonos=missing, geometria_desde='', geometria_hasta='',
                       geometria_id='', camara='Sin coordenadas nuevas; encuadre documental o regional tras validación',
                       revision='pendiente_humana', publicable='false'))


layer('M01','1500','1533','Antes de las concesiones coloniales','','','','narracion_sin_poligono','Presencias indígenas documentadas mediante fuentes específicas; no máscara de país','Faltan fuentes locales y espacialización; no equiparar vacío con ausencia','D')
layer('M02','1534','1562','Concesiones, Chile y fundaciones','E-NAND|E-NLEON|E-CHILE|E-PERU','T01|T02|T03|T04|T05','','grafo_y_documentos','Lugares de fundaciones sólo con evidencia propia; mostrar concesión como texto','Capitulaciones y jurisdicciones urbanas sin deslinde continuo','A|C|D')
layer('M03','1563','1616','Tucumán y Charcas','E-TUC-COL|E-CHILE|E-PERU','T06','','grafo_y_documentos','Separación administrativa y sedes; puntos a validar, sin polígono','Cédula original, alcance de jurisdicciones urbanas, límites disputados','A|B|D')
layer('M04','1617','1775','Dos gobernaciones y una trama urbana','E-RP1617|E-PY1617|E-TUC-COL|E-CUYO-COL','T07','G09|G10','documentos_condicionados','Facsímil de 1775 al final de la ventana; no persistir hacia 1617','Cédula e implementación; no polígonos por continuidad visual','A|C|D')
layer('M05','1776','1781','Del Perú al Río de la Plata','E-PERU|E-VRP|E-CUYO-COL','T08','G09|G10','grafo_dependencias','Cambio de dependencia; mapa 1775 sólo comparación anterior','Ningún contorno completo validado; no interpolación automática','A|B|C|D')
layer('M06','1782','1782','El plan de ocho intendencias','E-PLAN-MZA|E-PLAN-TUC|E-PLAN-SCZ|E-I-BA|E-I-ASU','T09','','grafo_plan','Tarjetas de disposición jurídica; provincias actuales sólo referencia E','No copiar configuración de 1783 como vigente todo 1782')
layer('M07','1783','1809','La reorganización y sus ajustes','E-I-CBA|E-I-SALTA|E-I-COCHA|E-G-MIS|E-G-MON|E-PUNO','T10|T11','G04|G05|G11','documentos_condicionados','Esquema 1796 etiquetado retrospectivo y mapa 1806 con fecha propia','G04 no es geometría; hitos de instalación y Puno requieren cotejo','A|C|D')
layer('M08','1810','1814','Cambiar autoridades y separar jurisdicciones','E-CUYO1813|E-TUC1814|E-SALTA1814|E-ER|E-CORR','T12|T13|T14|T15','G13','grafo_y_texto_normativo','Descripción de límite fluvial de 1814; posibles segmentos tras reconstrucción','Resolver arroyos y continuidad; no puntos exactos de sedes sin fuente','A|B|C')
layer('M09','1815','1819','Santa Fe: autonomía en disputa','E-SF|E-BA','T16','','grafo_proceso','Distinguir declaración, autoridades y reconocimiento','Falta deslinde histórico y actas; no heredar actual límite SF','A|B')
layer('M10','1820','1821','Las autonomías cambian el tablero','E-MZA|E-SJ|E-SL|E-CBA|E-LR|E-SDE|E-CAT|E-TUC|E-ER-REP|E-TUC-REP','T17|T18|T19|T20|T21|T22|T23|T24|T25','','grafo_temporal','Separaciones con fechas de precisión variable y repúblicas condicionadas','Actas, Vinará y distritos de repúblicas pendientes; sin polígonos','A|B|C')
layer('M11','1822','1835','Pactos, Confederación y Jujuy','E-CONF|E-JUJ|E-SALTA1814','T26|T27','','grafo_adhesiones','Pertenencia institucional y separación Jujuy; no mapa nacional uniforme','Tarija, reconocimientos y límites originales pendientes','A|B|C')
layer('M12','1836','1851','Provincias vinculadas y fronteras móviles','E-CONF|E-BA|E-ER|E-CBA','T26','','narracion_sin_poligono','Explicar continuidad y vacíos; no detener ficticiamente las fronteras','Sin secuencia verificable para control efectivo y fronteras indígenas','A|B|C|D')
layer('M13','1852','1859','Confederación y Estado de Buenos Aires','E-CONF|E-BA-EST|E-ER-FED','T28|T29|T30|T31|T32|T33','G02|G08|G12','facsimiles_condicionados','BA1858 y representaciones1855/58 comparadas con reclamo1854','Derechos AGN; Paraná; no convertir reclamo constitucional en ocupación','A|B|C|D')
layer('M14','1860','1866','Reincorporación y una cartografía provincial','E-BA|E-ER|E-CBA|E-NAC1862','T34|T35','G01|G06|G07','documentos_y_piloto_pendiente','ER1862 candidato a futura reconstrucción; Córdoba1866 pendiente de acceso','No mosaico de mapas con fechas diversas como año único','A|B|C')
layer('M15','1867','1869','Antes del censo: leyes, planes y límites sin resolver','E-BA|E-ER|E-CBA|E-NAC1862','T36|T37','G03','documento_propuesta','Oroño sólo como proyecto; Ley215 como mandato futuro','No hay malla política nacional1869; geometrías censales no la sustituyen','A|B|C|D')

if __name__ == '__main__':
    for name, rows in [
        ('fuentes-y-documentos.csv',sources), ('entidades-historicas.csv',entities),
        ('cronologia-jurisdicciones.csv',events), ('transformaciones-territoriales.csv',transforms),
        ('candidatos-geometria.csv',candidates), ('matriz-temporal-capas.csv',layers)]:
        write(name,rows)
        print(name, len(rows))
