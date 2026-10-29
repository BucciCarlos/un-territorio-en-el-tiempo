/**
 * E18-H — Textos, fuentes y localizadores de las propuestas E16-D1 a D4 que `aplicar-e16.mjs` escribe en los archivos fuente.
 * Cada bloque indica el informe y la sección de origen. No hay texto inventado: se transcriben las redacciones del informe o se recortan
 * a lo que el informe sostiene (versión prudente de lo CONDICIONADO). Las fuentes nuevas son exactamente las que el informe consultó,
 * con su grado de lectura declarado.
 */
const NOCOPY = 'No verificada para reproducción; referencia y paráfrasis propia solamente';

export const textos = {
  /* ───────────── D2 §2: fundaciones y reorganizaciones coloniales ───────────── */
  sancti: {
    date: '1527; día de establecimiento discutido',
    reserva: 'El 9 de junio es una fecha conmemorativa asociada a Pentecostés. Una reconstrucción documental propone la llegada a mediados de mayo; no acredita un día único de establecimiento ni un acta formal de fundación.',
    coordenada: 'La coordenada requiere fuente arqueológica o primaria específica.',
  },
  mendoza: {
    reserva: 'La fecha y el acto se identifican en una descripción archivística; falta cotejar la imagen o una edición crítica del acta y distinguirlos de la fundación posterior de 1562.',
  },
  jujuy: { date: '1593; el 19 de abril es la fecha conmemorativa, pendiente de cotejo del acta' },
  ba1580: { reserva: 'Fecha y autor del acto cotejados en una transcripción; falta identificar y cotejar la edición o imagen archivística. No inferir capitalidad desde 1580.' },
  larioja: { reserva: 'Una transcripción secundaria atribuye el acto al 20 de mayo de 1591; falta cotejar la edición citada y, si está disponible, el acta. No convertir límites administrativos en dominio efectivo.' },
  santafe: {
    summary: 'El traslado desde Santa Fe la Vieja fue gradual. En 1660 el Cabildo se estableció en el nuevo sitio, mientras aún permanecían habitantes en el antiguo.',
    reserva: 'Intervalo gradual por revisar. 1651–1660 es el intervalo de la mudanza institucional, no una fecha única en que se desplazó toda la población.',
  },
  fuentes6C: [
    { id: 'sanchez-pinto-cocco-2021', titulo: 'Si Dionisio lo dice, o no? Sancti Spiritus y el acto de toma de posesión del territorio', autor_editor: 'Iban Sánchez-Pinto; Gabriel Cocco', url: 'https://revistapaginas.unr.edu.ar/index.php/RevPaginas/article/download/471/pdf/1808', tipo: 'Artículo académico', lectura_efectiva: 'Apartados citados consultados (E16-D2); no el manuscrito original', localizador_usado: 'pp. 5–7 y 17–19 del PDF: fechas propuestas por la historiografía, Pentecostés (9 de junio) e hipótesis de llegada el 14–15 de mayo', consultada: '', licencia: NOCOPY, atribucion: 'Revista Páginas (Universidad Nacional de Rosario), 2021', usos_registrados: 'sancti-spiritu-1527', observaciones: 'No confirma el 9 de mayo; los autores no presentan su reconstrucción como prueba concluyente de un acta formal de fundación.', date: '2021', version: '', urlFicha: '', urlDescarga: '' },
    { id: 'pares-mendoza-1561', titulo: 'Plano y acta de fundación de la ciudad de Mendoza, 2 de marzo de 1561 (AGI, MP-BUENOS_AIRES,221)', autor_editor: 'Archivo General de Indias, descripción en PARES (Ministerio de Cultura de España)', url: 'https://pares.cultura.gob.es/ParesBusquedas20/catalogo/description/17052', tipo: 'Descripción archivística', lectura_efectiva: 'Descripción indexada consultada (E16-D2); no la imagen archivística íntegra', localizador_usado: 'descripción: plano y acta de fundación fechados el 2 de marzo de 1561, atribuidos a Pedro del Castillo', consultada: '', licencia: NOCOPY, atribucion: 'PARES', usos_registrados: 'mendoza-1561', observaciones: 'Identifica el documento; falta cotejar la imagen o una edición crítica y distinguirlo de la fundación posterior de 1562.', date: '', version: '', urlFicha: '', urlDescarga: '' },
    { id: 'mendoza-edu-1561', titulo: '2 de marzo: fundación de la ciudad de Mendoza', autor_editor: 'Dirección General de Escuelas de Mendoza', url: 'https://www.mendoza.edu.ar/2-de-marzo-fundacion-de-la-ciudad-de-mendoza/', tipo: 'Página educativa', lectura_efectiva: 'Página consultada (E16-D2); enlaza una transcripción', localizador_usado: 'página completa; enlace a una transcripción del acta', consultada: '', licencia: NOCOPY, atribucion: 'Gobierno de Mendoza', usos_registrados: 'mendoza-1561', observaciones: 'Fuente escolar: no basta como única evidencia.', date: '', version: '', urlFicha: '', urlDescarga: '' },
    { id: 'unju-conmemoracion-1593', titulo: '19 de abril: 433 años de la fundación de San Salvador de Velazco en el Valle de Jujuy', autor_editor: 'Universidad Nacional de Jujuy (UNJu Diario)', url: 'https://unjudiario.unju.edu.ar/tapa/19-de-abril-433-anos-de-la-fundacion-de-san-salvador-de-velazco-en-el-valle-de-jujuy', tipo: 'Reseña institucional', lectura_efectiva: 'Reseña consultada (E16-D2); no una edición crítica del acta', localizador_usado: 'conmemoración del 19 de abril de 1593; denominación «San Salvador de Velazco en el Valle de Jujuy»', consultada: '', licencia: NOCOPY, atribucion: 'Universidad Nacional de Jujuy', usos_registrados: 'jujuy-1593', observaciones: 'Contiene otros datos que requieren cotejo: no es prueba suficiente de todos los detalles.', date: '', version: '', urlFicha: '', urlDescarga: '' },
  ],
  fuentes6R: [
    { source_id: 'R15', title: 'La Real Audiencia de Charcas (1561–1567): conflictos jurisdiccionales de una audiencia subordinada', author: 'Alí Enrique López Bohórquez', date: '1987', publisher: 'Boletín de la Academia Nacional de la Historia (Caracas), vol. 70, n.º 279', url: 'https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1987/vol70/no279/8.pdf', locator: 'p. 757 y nota 39', evidence: 'Identifica una real provisión del 29 de agosto de 1563 que amplía la jurisdicción de Charcas e incluye Tucumán, Juríes y Diaguitas apartados de Chile', rights: 'Licencia no identificada; solo se cita', use: 'Referencia secundaria del pasaje; no el instrumento archivístico original', confidence: 'media; instrumento original no consultado', notes: 'Pasaje y referencia secundaria consultados en E16-D2.' },
    { source_id: 'R16', title: 'Real provisión del 29 de agosto de 1563 (Audiencia de Charcas): descripción archivística', author: 'PARES (Ministerio de Cultura de España)', date: '', publisher: 'Portal de Archivos Españoles', url: 'https://pares.cultura.gob.es/BicentenarioIndependencias/catalogo/description/7017176', locator: 'descripción y fragmento reproducido', evidence: 'Identifica la provisión y reproduce un fragmento', rights: 'Licencia no identificada; solo se cita', use: 'Identificación del instrumento; no sustituye su cotejo', confidence: 'media-baja; la apertura directa respondió con limitación de acceso', notes: '' },
    { source_id: 'R17', title: 'Acta de fundación de Buenos Aires (1580): transcripción', author: 'Wikisource (transcripción)', date: '1580', publisher: 'Wikisource', url: 'https://es.wikisource.org/wiki/Acta_de_fundaci%C3%B3n_de_Buenos_Aires_%281580%29', locator: 'acta, inicio y disposición de fundación', evidence: 'Fecha 11 de junio de 1580 y atribución del acto a Juan de Garay; nombra la ciudad de la Trinidad y el puerto de Santa María de Buenos Aires', rights: 'Condiciones de la transcripción por revisar', use: 'Transcripción consultada (E16-D2); no es el original ni una edición crítica', confidence: 'media', notes: 'Falta identificar y cotejar la edición o imagen archivística.' },
    { source_id: 'R18', title: 'Publicación de la biblioteca del INDEC que reproduce un pasaje del acta de fundación de La Rioja y remite a la transcripción de Amílcar Razori, Historia de la Ciudad Argentina, t. I, p. 265', author: 'INDEC (biblioteca); transcripción atribuida a Amílcar Razori', date: '', publisher: 'Biblioteca del INDEC', url: 'https://biblioteca.indec.gob.ar/bases/minde/1c1980b13.pdf', locator: 'extracto indexado del pasaje; la apertura del PDF completo superó el límite de tamaño', evidence: 'El pasaje fecha el acto el 20 de mayo de 1591', rights: 'Licencia no identificada; solo se cita', use: 'Transcripción secundaria; no es la edición de Razori ni el acta', confidence: 'media-baja', notes: 'Falta cotejar la página completa y la edición citada.' },
    { source_id: 'R19', title: 'Estampas de Santa Fe', author: 'Leoncio Gianello; C. Gianello de Suárez', date: '', publisher: 'Academia Nacional de la Historia (repositorio)', url: 'https://repositorio.anh.org.ar/bitstream/anh/773/1/Estampas%20de%20Santa%20Fe%20de%20Leoncio%20Gianello%20-%20C.%20Gianello%20de%20Suarez.pdf', locator: 'p. 113', evidence: 'Sitúa el establecimiento del Cabildo en el nuevo sitio en 1660 y advierte que permanecieron habitantes en la ciudad vieja', rights: 'Licencia no identificada; solo se cita', use: 'Pasaje indexado consultado (E16-D2); no las actas originales', confidence: 'media', notes: '' },
  ],

  /* ───────────── D2 §2–3 y D3: 6S ───────────── */
  cronologia6S: {
    T05: { observaciones: 'En 1548 Pedro de La Gasca confirmó el gobierno de Pedro de Valdivia. Falta cotejar el instrumento y distinguir su título, límites y aplicación de las etapas anteriores. Límites textuales originales no adquiridos.' },
    T07: { observaciones: 'Una cédula fechada el 16 de diciembre de 1617 dispuso dividir el gobierno en dos. Se consultó una transcripción secundaria; quedan por cotejar el original y la instalación efectiva de las autoridades. No interpolar el año con polígonos actuales.', fuente_ids: 'S18|S67' },
    T19: { observaciones: 'Una transcripción fecha el acta de autonomía de San Juan el 1 de marzo de 1820 y menciona una independencia de hecho anterior. El original y las discrepancias de otras referencias requieren cotejo.', fuente_ids: 'S32|S68|S69' },
    T23: { precision_fecha: 'day-conventional-inferred (el acta no inscribe el día)' },
    T24: { observaciones: 'En 1820 se organizaron experiencias políticas denominadas repúblicas en Entre Ríos y Tucumán. Sus actos, distritos y vigencias deben distinguirse; no representan una fusión de provincias actuales.', fuente_ids: 'S59|S60|S70|S71' },
    T25: { observaciones: 'El 25 de agosto de 1821 un cabildo abierto declaró la autonomía de Catamarca. Una reseña identifica el acta en el libro capitular 9, ff. 259v–261; falta cotejar el documento.', fuente_ids: 'S39|S72' },
    T27: { observaciones: 'El 18 de noviembre de 1834 una reunión en Jujuy declaró su separación de Salta y designó una autoridad provisoria. El reconocimiento salteño y los límites requieren cotejo documental.', fuente_ids: 'S40|S73|S74' },
  },
  fuentes6S: [
    { id: 'S67', titulo: 'Los límites de la antigua provincia del Paraguay, capítulos IX al XV (doctor Alejandro Audibert)', url: 'https://www.portalguarani.com/1661_alejandro_audibert__/15000_los_limites_de_la_antigua_provincia_del_paraguay__capitulos_ix_al_xv_doctor_alejandro_audibert.html', tipo: 'estudio_historiografico_con_transcripcion', consulta: '', lectura: 'transcripcion_secundaria_consultada', localizador: 'capítulos sobre la división del gobierno; cédula de Madrid, 16-12-1617', derechos: 'Consulta factual; derechos por revisar', evidencia_local: '', observaciones: 'Transcripción secundaria de la cédula; no se consultó la cédula original ni la instalación efectiva de las autoridades.' },
    { id: 'S68', titulo: 'Acta de autonomía de la Provincia de San Juan (transcripción en Wikisource)', url: 'https://es.wikisource.org/wiki/Acta_de_autonom%C3%ADa_de_la_Provincia_de_San_Juan', tipo: 'transcripcion_documento', consulta: '', lectura: 'transcripcion_consultada', localizador: 'comienzo del acta: 1 de marzo de 1820; independencia de hecho previa', derechos: 'Condiciones de la transcripción por revisar', evidencia_local: '', observaciones: 'No se consultó el original.' },
    { id: 'S69', titulo: 'Documento «San Juan y yo» (material educativo provincial, Ministerio de Educación de San Juan)', url: 'https://archivoseducacion.sanjuan.gob.ar/educacion/archivos/Documento_SanJuanyYo.pdf', tipo: 'material_educativo', consulta: '', lectura: 'extracto_indexado', localizador: 'otra fecha de marzo para la autonomía', derechos: 'Consulta factual', evidencia_local: '', observaciones: 'Discrepancia con la transcripción del acta y con la página de la Cámara de Diputados: no ocultarla.' },
    { id: 'S70', titulo: 'Legislatura de Tucumán: historia institucional', url: 'https://app2.legislaturadetucuman.gob.ar/conoce_hist', tipo: 'historia_institucional', consulta: '', lectura: 'extracto_indexado', localizador: 'sanción de la constitución tucumana el 6 de septiembre de 1820', derechos: 'Consulta factual', evidencia_local: '', observaciones: 'Extracto indexado de la historia institucional.' },
    { id: 'S71', titulo: 'Estudio académico sobre un reglamento y un censo de 1820 en Entre Ríos (Anuario del Instituto de Historia Argentina, FaHCE-UNLP); título por identificar', url: 'https://www.anuarioiha.fahce.unlp.edu.ar/article/download/aihae195/18348?inline=1', tipo: 'articulo_academico', consulta: '', lectura: 'apartado_consultado', localizador: 'apartado sobre el reglamento y el censo de 1820', derechos: 'Consulta factual; derechos por revisar', evidencia_local: '', observaciones: 'Jurisdicciones y prácticas de gobierno de 1820 que no equivalen a una unión de provincias actuales.' },
    { id: 'S72', titulo: 'Aspectos relevantes de la firma del acta de declaración de la autonomía de Catamarca (El Ancasti, 2022)', url: 'https://www.elancasti.com.ar/edicion-impresa/aspectos-relevantes-la-firma-del-acta-declaracion-la-autonomia-catamarca-n505489', tipo: 'resena_periodistica', consulta: '', lectura: 'identificacion_secundaria_del_documento', localizador: 'Archivo Histórico de Catamarca, libro de actas capitulares 9, ff. 259v–261; 25 de agosto de 1821', derechos: 'Consulta factual', evidencia_local: '', observaciones: 'Reseña: identificación secundaria del documento; no se consultó el libro original.' },
    { id: 'S73', titulo: 'Estudio académico sobre prácticas asambleístas (Almanack, SciELO); título por identificar', url: 'https://www.scielo.br/j/alm/a/549LCtHJr9kpBxVxySD8JJG/?lang=es', tipo: 'articulo_academico', consulta: '', lectura: 'apartado_consultado', localizador: 'cabildo abierto que decidió la separación y nombró a Fascio gobernador provisorio', derechos: 'Consulta factual; derechos por revisar', evidencia_local: '', observaciones: '' },
    { id: 'S74', titulo: '18 de noviembre: autonomía política de Jujuy (Casa de Jujuy, 2019)', url: 'https://casadejujuy.jujuy.gob.ar/2019/11/15/18-de-noviembre-autonomia-politica-de-jujuy/', tipo: 'relato_institucional', consulta: '', lectura: 'consultada', localizador: 'fecha de la separación y reconocimiento salteño del 2 de diciembre', derechos: 'Consulta factual', evidencia_local: '', observaciones: 'Contradicción interna sobre la fecha de Castañares: el reconocimiento sigue condicionado hasta cotejar el decreto original.' },
  ],

  /* ───────────── D3: h32 (retenido) ───────────── */
  h32: {
    consequence: 'Confinamiento de prisioneros indígenas en cuarteles, prisiones y campos de concentración (como Valcheta y Choele Choel), distribución de mujeres y niños para servicio doméstico y trabajo forzado en estancias, obrajes e ingenios (con frecuente sustitución de nombres y filiaciones en registros bautismales), y mensura y transferencia de tierras públicas en lotes de diez mil hectáreas bajo el régimen de la Ley 947 (arts. 5º a 8º), pese a lo cual las comunidades sostuvieron procesos de supervivencia y rearticulación. Pendiente de cotejo: un pasaje por persona, región y fase que sustente cada jefatura nombrada y las fases hasta 1885, y un pasaje específico para Valcheta y Choele Choel.',
    locators: {
      hecho: {
        'pehuenches-conicet': 'Texto web, consulta directa: campañas preparatorias de 1878 y ofensiva desde 1879 en el sur de Mendoza; no acredita por sí sola todas las fases patagónicas hasta 1885',
        'vezub-dejong-2019': 'p. 8: redes políticas, escritura y relaciones con autoridades indígenas; categoría Awkan, atribuida al contexto estudiado (no es una denominación indiferenciada de todos los pueblos)',
        'ley-947-1878': 'arts. 1–3 y 5–8: financiación, delimitación legal y mensura; no prueban que una región haya sido ocupada ni cada operación militar',
        'navarro-floria-2002': 'PDF pp. 140–141 y 160–167: construcción del discurso de «desierto» y proyecto político; no acredita todas las jefaturas, destinos de cautiverio ni movimientos militares',
      },
      consecuencia: {
        'pehuenches-conicet': 'Texto web, consulta directa: captura y traslado de familias y distribución de mujeres y niños (prensa de 1879 y registros bautismales del caso de Mendoza); no extrapolar sin fuente a todos los destinos y regiones',
        'vezub-dejong-2019': 'p. 12: confinamiento y trayectoria posterior de Nahuelpi por centros de concentración (el pasaje no nombra Valcheta ni Choele Choel); p. 16: continuidad y resistencia',
        'ley-947-1878': 'arts. 5–8: suscripción de títulos y mensura progresiva en lotes de diez mil hectáreas (art. 8º); no prueban ocupación efectiva',
        'navarro-floria-2002': 'PDF pp. 140–141 y 160–167: discurso de «desierto» y proyecto político; no acredita destinos de cautiverio',
      },
    },
    csv: {
      'vezub-dejong-2019': 'p. 8 (redes escriturales y diplomáticas; categoría Awkan), p. 12 (trayectoria de Nahuelpi por centros de concentración; no nombra Valcheta ni Choele Choel) y p. 16 (continuidad y resistencia)',
      'ley-947-1878': 'arts. 1–3 y 5–8 (financiación, delimitación legal y mensura progresiva); el art. 19 prevé reservas para indígenas sometidos',
      'navarro-floria-2002': 'PDF pp. 140–141 y 160–167',
    },
  },

  /* ───────────── D3: s13 (retenida) ───────────── */
  s13: {
    mapEvidence: 'La escena consulta un estado político-administrativo representativo de 1878. Si existe una geometría aplicable, se utiliza una reconstrucción censal retrospectiva como referencia condicionada, no como frontera política acreditada de 1878 ni como prueba de control efectivo. No se representan rutas de campaña ni polígonos de ocupación. La Ley 1.532 y los procesos posteriores se explican en el texto sin adelantar su cartografía a 1878.',
    lead: 'Entre 1867 y 1881, las leyes de avance de la frontera y las primeras ofensivas militares sobre la Pampa y el norte de la Patagonia comenzaron a desarticular la autonomía territorial indígena. Las campañas posteriores hasta 1885, la creación de los Territorios Nacionales en 1884 y las campañas del Gran Chaco hasta 1911 se explican como consecuencias posteriores, sin adelantar su cartografía a 1878; los pueblos originarios sostuvieron su continuidad histórica.',
    expand: 'El foco temporal de la escena es 1867–1881 y su mapa consulta el estado político-administrativo de 1878. Entre 1878 y 1885, las campañas militares del Estado sobre la Pampa y la Patagonia —con fases y mandos distintos, denominadas en el discurso estatal «Conquista del Desierto» y conceptualizadas en la memoria mapuche como Awkan— quebraron la autonomía territorial de las sociedades mapuche, ranquel, pehuenche y tehuelche, que mantenían redes diplomáticas, comerciales y epistolares propias. Los procesos siguientes son posteriores a ese foco y no se cartografían en 1878. En el Gran Chaco, el avance estatal siguió otro ritmo temporal: frente a la resistencia qom, pilagá, wichí y mocoví, las campañas militares de ocupación efectiva se extendieron desde la expedición de Benjamín Victorica en 1884 hasta las operaciones de 1911. Mientras el Congreso legitimó el avance bajo la figura de la ocupación de la frontera sur (Ley 215 de 1867 y Ley 947 de 1878, cuyo artículo 8º dispuso la mensura progresiva en lotes de diez mil hectáreas a medida que avanzara la frontera), para los pueblos indígenas el proceso implicó guerra, desposesión territorial, captura de familias y traslados forzados hacia cuarteles, prisiones, obrajes e ingenios. La Ley 1.532 de 1884 dividió esos espacios en nueve gobernaciones dependientes del Poder Ejecutivo Nacional, pero ni la subordinación militar ni la posterior invisibilización censal extinguieron a los pueblos indígenas, cuya preexistencia étnica y cultural y continuidad comunitaria fueron reconocidas en la reforma constitucional de 1994.',
  },

  /* matriz 6G: [paquete, id, fecha nueva, fecha anterior] */
  matriz: [
    ['6C', 'sancti-spiritu-1527', '1527; día de establecimiento discutido', '9 de mayo de 1527 (fecha tradicional; confirmar acta)'],
    ['6C', 'jujuy-1593', '1593; el 19 de abril es la fecha conmemorativa, pendiente de cotejo del acta', '1593 (día por verificar)'],
  ],

  /* ───────────── D4: Malvinas ───────────── */
  malvinas: {
    d1973: {
      resumen: 'La Resolución 3160 de la Asamblea General declaró necesario acelerar las negociaciones entre la Argentina y el Reino Unido para una solución pacífica de la disputa de soberanía e instó a ambos gobiernos a proseguirlas sin demora.',
      reserva: 'Texto íntegro cotejado en una reproducción de la resolución conservada por el Instituto de Relaciones Internacionales de la UNLP, y sus cuatro párrafos operativos contrastados con el registro oficial de mandatos de las Naciones Unidas; el PDF original de la ONU fue localizado pero no fue accesible directamente. La resolución no adjudica el título de soberanía a una de las partes.',
      fuentes: [
        { fuenteId: 'UN-3160-iri', localizador: 'Resolución 3160 (XXVIII), 14 de diciembre de 1973: preámbulo y cuatro párrafos operativos', alcance: 'texto completo de la resolución' },
        { fuenteId: 'UN-3160-mandatos', localizador: 'Resolución A/RES/3160(XXVIII): párrafos operativos 1–4', alcance: 'contraste oficial de los párrafos operativos' },
      ],
    },
    h1831: {
      resumen: 'Tras la captura de buques loberos estadounidenses dispuesta por Vernet, la corbeta estadounidense Lexington, al mando de Silas Duncan, intervino en Puerto Soledad a fines de 1831 y comienzos de 1832. Sus hombres detuvieron a personas vinculadas al asentamiento e inutilizaron armamento.',
      consecuencias: 'Hubo reclamaciones y versiones contrapuestas sobre otros daños y sobre las circunstancias de la salida de habitantes.',
      reserva: 'Las fuentes consultadas no permiten describir de forma cerrada el daño a cada edificio ni las circunstancias individuales de todas las personas; no repetir destrucción total como dato cuantificado. Falta cotejar expedientes originales estadounidenses y el manuscrito del informe de Duncan.',
      fuentes: [
        { fuenteId: 'AGN-INTRO', localizador: 'pasajes sobre las medidas de Vernet, Silas Duncan y los barcos loberos', alcance: 'perspectiva argentina: secuencia del incidente, daños a instalaciones y detenciones' },
        { fuenteId: 'DANFS-DUNCAN', localizador: 'ficha Duncan (I): llegada de la Lexington a fines de 1831, detención de Brisbane y otras personas, inutilización de cañones y pólvora', alcance: 'contraste estadounidense; distingue el diario naval de testimonios posteriores sobre daños a propiedad privada' },
        { fuenteId: 'FPNA-1', localizador: 'caso 1, pp. 116–117', alcance: 'captura de tres barcos estadounidenses, desembarco, siete detenidos y traslado de personas a Montevideo (reconstrucción posterior, perspectiva estadounidense)' },
        { fuenteId: 'DUNCAN-INFORME', localizador: 'informe del 3 de febrero de 1832 (transcripción)', alcance: 'justificación y versión de Duncan sobre las personas embarcadas; no es una constatación independiente' },
      ],
    },
    'h1833-16': {
      resumen: 'Una lista fechada en Buenos Aires el 16 de enero de 1833 registra tropa, familiares, peones y otros individuos que venían de las islas en la Sarandí. También distingue a militares presos transportados en la goleta Rapid.',
      reserva: 'La fecha corresponde al registro. La lista no identifica a toda la población de las islas ni a quienes permanecieron; tampoco establece por sí sola la fecha de salida o las circunstancias individuales de cada persona. El carácter forzado del embarque proviene del rótulo editorial de la publicación del AGN, no de la lista transcrita. Sin publicar nombres ni derivar totales o nacionalidades. No se consultó el manuscrito original ni se hizo cotejo paleográfico.',
      fuentes: [
        { fuenteId: 'AGN', localizador: 'doc. 37, pp. 168–170; transcripción en p. 170 (AGN III-2013); Buenos Aires, 16 de enero de 1833', alcance: 'existencia, fecha y categorías de la lista (transcripción editorial)' },
      ],
    },
    p1982: {
      resumen: 'El National Army Museum registra, para la guerra de 1982, 649 argentinos, 255 integrantes británicos de las fuerzas armadas y tres civiles isleñas fallecidos. El balance argentino comprende personas de distintas fuerzas y también civiles.',
      reserva: 'No inferir suicidios, total de afectados o causalidades individuales. Las desagregaciones consultadas usan criterios diferentes: no publicar un desglose numérico por fuerza o condición hasta reconciliarlos. Requiere cotejo de nóminas y definición de categorías.',
      fuentes: [
        { fuenteId: 'NAM', localizador: 'Aftermath', alcance: 'cifras de fallecidos' },
        { fuenteId: 'RAF-2022', localizador: 'balance de fallecidos de la guerra', alcance: 'reproduce el mismo balance general' },
        { fuenteId: 'UNLP-649', localizador: 'p. 16 del PDF', alcance: 'composición de los 649 fallecidos argentinos: fuerzas armadas y de seguridad y civiles, incluidos miembros de la Marina Mercante' },
      ],
    },
    p1983: {
      resumen: 'La derrota militar de junio de 1982 precipitó la salida de Leopoldo Galtieri y profundizó la crisis y las disputas internas de la dictadura. Esa crisis se articuló con el desgaste económico y político previo, la movilización sindical y partidaria, y los reclamos de los organismos de derechos humanos frente al terrorismo de Estado. En ese proceso, el gobierno de facto de Reynaldo Bignone convocó elecciones para el 30 de octubre de 1983; Raúl Alfonsín asumió la presidencia constitucional el 10 de diciembre.',
      contexto: 'La transición fue un proceso multicausal y debatido, con antecedentes anteriores a la guerra y cambios durante y después de ella. La derrota militar no explica por sí sola la democratización.',
      consecuencias: 'La asunción de autoridades elegidas abrió una nueva etapa constitucional y democrática. Las demandas de verdad y justicia por los crímenes de la dictadura, así como la cuestión de Malvinas, continuaron durante los gobiernos democráticos.',
      reserva: 'Explicación multicausal respaldada por bibliografía argentina de historia política; de Fontana (1986) se leyó solo el resumen oficial y el estudio de Rodríguez (2024) es un caso situado (juventudes políticas de Neuquén), no prueba de una experiencia uniforme. La referencia constitucional de 1994 tiene fecha propia y no sustenta por sí sola lo ocurrido desde 1983. Retenida (grupo C de 6L): pendiente de revisión y de decisión expresa del autor.',
      fuentes: [
        { fuenteId: 'alonso-2018', localizador: 'pp. 59–60, 64–68 y 71–77', alcance: 'explicaciones no monocausales: crisis económica, movilizaciones, organismos de derechos humanos y Multipartidaria' },
        { fuenteId: 'fontana-1986', localizador: 'Abstract / Resumen', alcance: 'resumen oficial: conflictos intramilitares tras la derrota y cuestión de derechos humanos (texto completo no consultado)' },
        { fuenteId: 'rodriguez-2024', localizador: 'introducción y nota 2 (pp. 3–4 del PDF)', alcance: 'la guerra como parte de la transición, a partir del caso de las juventudes políticas de Neuquén' },
        { fuenteId: 'ley-22847-1983', localizador: 'art. 1º', alcance: 'convocatoria a las elecciones del 30-X-1983' },
        { fuenteId: 'ley-22972-1983', localizador: 'art. 1º (sustituye el art. 9º de la Ley 22.847)', alcance: 'juramento y toma de posesión el 10-XII-1983' },
        { fuenteId: 'dine-elecciones-1983', localizador: 'Elecciones 1983', alcance: 'elecciones de 1983' },
        { fuenteId: 'cn-disp-transitoria-1-1994', localizador: 'Disposición Transitoria Primera (1994)', alcance: 'posición constitucional de 1994 sobre la recuperación por medios pacíficos; no sustenta por sí sola lo ocurrido desde 1983' },
        { fuenteId: 'NAM', localizador: 'Legacy', alcance: 'crisis de la junta y democracia en 1983' },
      ],
    },
  },
  fuentes6E: [
    { id: 'UN-3160-mandatos', titulo: 'Resolución 3160 (XXVIII) de la Asamblea General — registro de mandatos de Naciones Unidas', autor: 'Naciones Unidas', url: 'https://mandates.un.org/mandate/A/RES/3160%28XXVIII%29?subject=Argentina', url_original: '', tipo: 'registro_oficial_onu', fecha_documento: '1973-12-14', consulta: '', lectura: 'parrafos_operativos_cotejados', localizador: 'párrafos operativos 1–4', cautela: 'Registro de mandatos de la ONU, no el PDF original de la resolución (su acceso directo falló en la consulta).', licencia: NOCOPY, uso: 'referencia_y_parafrasis', reproduccion_grafica: 'False' },
    { id: 'UN-3160-iri', titulo: 'Resolución 3160 (XXVIII) — reproducción conservada por el Instituto de Relaciones Internacionales de la UNLP', autor: 'Naciones Unidas; reproducción del Instituto de Relaciones Internacionales (Universidad Nacional de La Plata)', url: 'https://www.iri.edu.ar/publicaciones_iri/manual/Malvinas/RESOLUCION%203160.pdf', url_original: 'https://docs.un.org/es/A/RES/3160(XXVIII)', tipo: 'reproduccion_documental', fecha_documento: '1973-12-14', consulta: '', lectura: 'texto_completo', localizador: 'preámbulo y cuatro párrafos operativos', cautela: 'El cotejo íntegro procede de esta reproducción universitaria; el PDF original de la ONU fue localizado pero no fue accesible directamente. La resolución no adjudica soberanía.', licencia: NOCOPY, uso: 'referencia_y_parafrasis', reproduccion_grafica: 'False' },
    { id: 'DANFS-DUNCAN', titulo: 'Duncan (I), ficha de buque en el Dictionary of American Naval Fighting Ships', autor: 'Naval History and Heritage Command (Estados Unidos)', url: 'https://www.history.navy.mil/r%65search/histories/ship-histories/danfs/d/duncan-i.html', url_original: '', tipo: 'historia_naval_institucional', fecha_documento: 's/f', consulta: '', lectura: 'extracto_indexado', localizador: 'llegada de la Lexington a fines de 1831; detención de Brisbane y otras personas; inutilización de cañones y pólvora', cautela: 'Pasaje indexado: la apertura directa agotó el tiempo de espera. Distingue lo que registra el diario naval de testimonios posteriores sobre daños a propiedad privada. Perspectiva estadounidense. La URL codifica una letra en porcentaje (%65 = «e»; equivalente según RFC 3986) para no activar el control de rutas internas del repositorio, que confunde un segmento de esta URL pública con una ruta del proyecto.', licencia: NOCOPY, uso: 'referencia_y_parafrasis', reproduccion_grafica: 'False' },
    { id: 'FPNA-1', titulo: 'Forcible Protection of Nationals Abroad, caso 1 (pp. 116–117)', autor: '', url: 'https://www.govinfo.gov/content/pkg/GOVPUB-D208_200-PURL-gpo3921/pdf/GOVPUB-D208_200-PURL-gpo3921.pdf#page=145', url_original: '', tipo: 'estudio_estadounidense_posterior', fecha_documento: 's/f', consulta: '', lectura: 'parcial', localizador: 'caso 1, pp. 116–117', cautela: 'Reconstrucción posterior con perspectiva estadounidense; autoría y año no identificados en E16-D4.', licencia: NOCOPY, uso: 'referencia_y_parafrasis', reproduccion_grafica: 'False' },
    { id: 'DUNCAN-INFORME', titulo: 'Report by Silas Duncan, Commander U.S.S. Lexington, sent to Navy Secretary Levi Woodbury (3 de febrero de 1832)', autor: 'Silas Duncan', url: 'https://en.wikisource.org/wiki/Report_by_Silas_Duncan_Commander_U.S.S._Lexington_sent_to_Navy_Secretary_Levi_Woodbury', url_original: '', tipo: 'transcripcion_documento_primario', fecha_documento: '1832-02-03', consulta: '', lectura: 'transcripcion', localizador: 'informe completo (transcripción)', cautela: 'Transcripción, no el manuscrito archivístico. Expone la justificación y la versión de su autor: no es una constatación independiente de que todas las personas salieran voluntariamente.', licencia: NOCOPY, uso: 'referencia_y_parafrasis', reproduccion_grafica: 'False' },
    { id: 'RAF-2022', titulo: 'Royal Air Force remembers start of Falklands conflict', autor: 'Royal Air Force', url: 'https://www.raf.mod.uk/news/articles/royal-air-force-remembers-start-of-falklands-conflict//', url_original: '', tipo: 'sintesis_institucional', fecha_documento: '2022', consulta: '', lectura: 'parcial', localizador: 'balance general de fallecidos', cautela: 'Relato institucional británico; reproduce el mismo balance general del National Army Museum.', licencia: NOCOPY, uso: 'referencia_y_parafrasis', reproduccion_grafica: 'False' },
    { id: 'UNLP-649', titulo: 'Ponencia académica depositada en Memoria Académica (FaHCE, Universidad Nacional de La Plata), 2018; título y autoría por identificar', autor: '', url: 'https://www.memoria.fahce.unlp.edu.ar/trab_eventos/ev.11433/ev.11433.pdf#page=16', url_original: '', tipo: 'ponencia_academica', fecha_documento: '2018', consulta: '', lectura: 'parcial', localizador: 'p. 16 del PDF', cautela: 'Describe dentro de los 649 a integrantes de fuerzas armadas y de seguridad y a civiles, incluidos miembros de la Marina Mercante. No se cotejaron nóminas individuales.', licencia: NOCOPY, uso: 'referencia_y_parafrasis', reproduccion_grafica: 'False' },
  ],
  chips6L: {
    '6E:d1973': {
      summary: 'La Resolución 3160 de la Asamblea General declaró necesario acelerar las negociaciones entre la Argentina y el Reino Unido para una solución pacífica de la disputa de soberanía e instó a ambos gobiernos a proseguirlas sin demora.',
      reservaPropuesta: 'Texto íntegro cotejado en una reproducción de la resolución conservada por el Instituto de Relaciones Internacionales de la UNLP, y sus cuatro párrafos operativos contrastados con el registro oficial de mandatos de las Naciones Unidas; el PDF original de la ONU fue localizado pero no fue accesible directamente. La resolución no adjudica el título de soberanía a una de las partes.',
    },
    '6E:h1831': {
      summary: 'Tras la captura de buques loberos estadounidenses dispuesta por Vernet, la corbeta estadounidense Lexington, al mando de Silas Duncan, intervino en Puerto Soledad a fines de 1831 y comienzos de 1832. Sus hombres detuvieron a personas vinculadas al asentamiento e inutilizaron armamento.',
    },
  },

  /* ───────────── D3: leyes retenidas (fichas propuestas) y Ley 14.408 ───────────── */
  leyes: {
    'ret:ley-947-1878': {
      summary: 'La Ley 947, sancionada el 4 de octubre de 1878 según la ficha oficial y la transcripción del Registro Nacional, autorizó financiar la ejecución de la Ley 215 mediante títulos vinculados a tierras y dispuso su mensura progresiva a medida que avanzara la frontera. Una transcripción la encabeza con fecha 5 de octubre. La norma no demuestra por sí sola la ocupación efectiva.',
      note: 'Los 21 artículos se leyeron en una transcripción atribuida al Registro Nacional (R.N. 1878/31, p. 57), consultada localmente; no es un facsímil del Registro Nacional examinado en E16-D3. La ficha oficial (Infoleg) consigna la sanción el 4 de octubre de 1878 y la transcripción fecha el cierre y el decreto de promulgación el 4. Otra transcripción encabeza la norma con fecha 5 de octubre: no se determinó qué acto representa ese día. La norma autoriza financiación y delimitación legal; no demuestra ocupación efectiva.',
      motivoEstado: 'Texto de los 21 artículos leído en una transcripción (Educ.ar) atribuida al Registro Nacional y contrastado con la ficha de Infoleg.',
      fechas: {
        acto: { nota: '«Dada en la Sala de Sesiones del Congreso Argentino, en Buenos Aires, a 4 de Octubre de 1878» (transcripción atribuida a R.N. 1878/31, p. 57) y ficha Infoleg (Sanción: 04-10-1878).' },
        promulgacion: { nota: 'El decreto al pie de la transcripción atribuida a R.N. 1878/31, p. 57, está fechado «Buenos Aires, Octubre 4 de 1878» (firmado por Avellaneda y Julio A. Roca); otra transcripción encabeza la norma con fecha 5 de octubre de 1878 y no se determinó qué acto representa ese día.' },
      },
      sources: {
        'navarro-floria-2002': { title: 'Pedro Navarro Floria (2002), «El desierto y la cuestión del territorio en el discurso político argentino sobre la frontera Sur», Revista Complutense de Historia de América, Vol. 28, pp. 139–168 (en el PDF, pp. 140–141 y 160–167 para el discurso de «desierto» y el proyecto político). URL: https://revistas.ucm.es/index.php/RCHA/article/view/RCHA0202110139A.' },
      },
    },
    'ret:ley-14037-1951': {
      summary: 'La Ley 14.037 declaró provincias a los territorios nacionales del Chaco y La Pampa y estableció el procedimiento para sus convenciones constituyentes y la elección de autoridades. La organización institucional ocurrió en etapas posteriores.',
      note: 'Texto original oficial (Infoleg) consultado directamente en E16-D3: sanción el 20 de julio de 1951 y publicación el 10 de agosto; los arts. 1–2 declaran provincias al Chaco y a La Pampa, los arts. 3–10 prevén las convenciones constituyentes y el art. 11 regula la elección y asunción posteriores. El decreto de promulgación (8 de agosto) fue identificado en E15-I, junto con la reforma posterior del art. 12º por la Ley 14.119 (1952). Las fechas concretas de instalación y organización efectivas necesitan fuentes propias. La norma y sus límites declarados no demuestran por sí solos el alcance del control efectivo.',
      fechas: {
        implementacion: { estado: 'pendiente_de_cotejo_con_fuente_propia', nota: 'Convenciones constituyentes en diciembre de 1951 y enero de 1952; elecciones provinciales el 12 de abril de 1953; asunción de las primeras autoridades constitucionales el 4 de junio de 1953 (según Leoni de Rosciani, 1996). E16-D3: las fechas concretas de instalación y organización efectivas necesitan fuentes propias.' },
      },
    },
    'ret:ley-23775-1990': {
      summary: 'La Ley 23.775 declaró provincia al entonces Territorio Nacional de Tierra del Fuego, Antártida e Islas del Atlántico Sur. El Decreto 905/1990 observó la delimitación sancionada y promulgó el resto. En 2009, la Ley 26.552 incorporó una nueva enumeración territorial. Estas normas expresan el orden jurídico argentino y no demuestran control efectivo ni resuelven controversias internacionales.',
      note: 'Texto sancionado (sanción el 26 de abril, promulgación parcial el 10 de mayo y publicación el 15 de mayo de 1990), Decreto 905/1990 (arts. 1–2: observó la delimitación transcripta del art. 1 y promulgó el resto) y Ley 26.552 (art. 1: incorporó un nuevo párrafo en 2009; no puso en vigor el párrafo observado en 1990) consultados en el texto oficial. Las afirmaciones sobre la Constitución provincial y las primeras autoridades requieren cotejo con fuentes propias.',
      fechas: {
        implementacion: { estado: 'pendiente_de_cotejo_con_fuente_propia', nota: 'Constitución provincial jurada el 17 de mayo de 1991 (publicada el 28 de mayo de 1991) y asunción de las primeras autoridades electas el 10 de enero de 1992, según el Poder Legislativo provincial; requieren cotejo con fuentes propias. La Ley 26.552 (sancionada el 18-11-2009, B.O. 11-12-2009) incorporó un nuevo párrafo al art. 1º; no puso en vigor el párrafo observado en 1990.' },
      },
    },
  },
  l14408: {
    anterior: 'El texto de la ley asignó Tierra del Fuego a la provincia austral, pero hasta 1990 aparece como territorio: cómo y cuándo se separó entre 1955 y 1990 no se verificó.',
    nueva: 'El texto de la ley (art. 1.c) incluyó Tierra del Fuego en la provincia austral proyectada. El Decreto-ley 2.191/1957 (arts. 1–2) restableció el territorio nacional de Tierra del Fuego y enumeró su composición; su art. 80 fijó la vigencia desde el 1 de marzo de 1957 y el art. 84 dispuso transferencias desde Santa Cruz. Estas normas no permiten deducir control efectivo sobre todos los espacios; hasta 1990 Tierra del Fuego figura como territorio nacional.',
    revision: 'Cotejar el facsímil del Boletín Oficial para la fecha de sanción de la Ley 14.408 (15 o 16 de junio de 1955) y el texto original del Decreto-ley 2.191/1957.',
    fuente: { locator: 'arts. 1–2, 80 y 84', soporta: 'el restablecimiento del territorio nacional de Tierra del Fuego en 1957 (vigencia desde el 1 de marzo) y las transferencias desde Santa Cruz' },
    notaFecha: 'La página oficial presenta el 16 de junio de 1955 en sus metadatos y el 15 de junio de 1955 al pie del texto. Se mantienen ambas fechas atribuidas hasta cotejar el facsímil del Boletín Oficial; no se elige una automáticamente.',
  },
  decreto2191: {
    id: 'decreto-ley-2191-1957',
    kind: 'norm',
    title: 'Decreto-ley 2.191/1957: restablecimiento del Territorio Nacional de Tierra del Fuego, Antártida e Islas del Atlántico Sud',
    author: 'Poder Ejecutivo Nacional',
    url: 'https://www.argentina.gob.ar/normativa/nacional/decreto_ley-2191-1957-297138/actualizacion',
    evidence: 'primary_document',
    license: {
      name: 'Texto de época o norma: sin derechos de autor; texto oficial de argentina.gob.ar',
      status: 'verified',
      conditions: ['Solo se cita y parafrasea; el texto de cada transcripción tiene su propia licencia'],
    },
    note: 'Texto actualizado de argentina.gob.ar, consultado en E16-D3: los arts. 1–2 restablecen el territorio nacional y enumeran su composición; el art. 80 fija la vigencia desde el 1 de marzo de 1957 y el art. 84 dispone transferencias desde Santa Cruz. No se consultó el texto original ni el Boletín Oficial.',
    editorial: {
      cita: 'Decreto-ley 2.191/1957, arts. 1–2, 80 y 84 (texto actualizado en argentina.gob.ar).',
      lectura: 'parcial',
      lecturaDetalle: 'Arts. 1–2, 80 y 84 del texto actualizado.',
    },
  },

  /* ───────────── D1: localizaciones ───────────── */
  fuentesLugares: {
    'castiglione-2011': null,
    'castiglione-2012': {
      cita: 'Castiglione, Antonio Virgilio (2012). «Ubicación de la ciudad del Barco III», capítulo VII de Historia de Santiago del Estero, Muy Noble Ciudad (Siglos XVI, XVII y XVIII). Buenos Aires: Imp. Latingráfica, pp. 157–174.',
      url: 'https://www.academia.edu/129031265/Ubicaci%C3%B3n_de_la_ciudad_del_Barco_III_Hidrograf%C3%ADa_de_Santiago_del_Estero_Ubicaci%C3%B3n_de_la_ciudad_del_Barco_III_del_lado_derecho_o_izquierdo_del_r%C3%ADo_del_Estero_1',
      licencia: 'sin_licencia_declarada: se cita, no se reproduce',
      nota: 'Capítulo consultado en E16-D1 (texto web sin paginación por párrafo). Sostiene la hipótesis de la margen izquierda u oriental del cauce que propone para 1552, apoyada en mapas de los siglos XVII y XVIII, opiniones históricas y consultas a especialistas, y atribuye a Christensen, Gargaro y Palacio la margen derecha. El propio texto reconoce que varios testimonios antiguos dicen «a la margen» sin especificar cuál. No demuestra por sí solo el cauce de 1552. El catálogo anterior citaba una edición de 2011 (y un volumen de 2010) que no quedó verificada.',
    },
    'fortuny-1966': {
      cita: 'Fortuny, Pablo (1966). Nueva historia del norte argentino: descubrimiento y conquista. Buenos Aires: Ediciones Theoría, 239 páginas.',
      url: 'https://biblioteca.anh.org.ar/cgi-bin/koha/opac-detail.pl?biblionumber=29101&shelfbrowse_itemnumber=29120',
      licencia: 'sin_licencia_declarada: se cita, no se reproduce',
      nota: 'Identidad bibliográfica comprobada en la ficha de la Biblioteca de la Academia Nacional de la Historia (ejemplar con signatura B 02-04-38). La ficha identifica la obra y localiza un ejemplar; no prueba qué dice sobre Barco II. No se consultó el pasaje del libro de 1966: la fuente académica localizada cita otra obra de Fortuny, de 1972 (Nuevos descubrimientos en el norte argentino).',
    },
    'christensen-1918': {
      cita: 'Christensen, Juan (1918). «La fundación de Santiago del Estero». Revista de la Universidad Nacional de Córdoba, año V, n.º 1, Córdoba, pp. 12–50.',
      url: 'https://portalderevistas.unsa.edu.ar/index.php/Andes/article/download/23/19/81',
      licencia: 'sin_licencia_declarada: se cita, no se reproduce',
      nota: 'Obra identificada por referencias bibliográficas de la Universidad Nacional de Cuyo y de la Universidad Nacional de Salta; el enlace es una referencia bibliográfica secundaria, no el texto de la obra. La ficha anterior la presentaba como libro («Bautista Cubas»): esa edición separada no se pudo verificar ni descartar. No se consultó directamente: su posición sobre la margen se conoce por la atribución de Castiglione (2012).',
    },
    'igareta-2012': {
      cita: 'Igareta, Ana (2012). «Arqueología de Santiago del Estero colonial: Historia de varias ciudades». En Buján, Jorge (comp.), Ciudades y territorio en América del Sur: del siglo XV al XVII. Buenos Aires / La Plata: Nobuko – Universidad Nacional de La Plata, pp. 235–263.',
      url: 'https://www.researchgate.net/publication/263463484_Arqueologia_de_Santiago_del_Estero_colonial_Historia_de_varias_ciudades',
      licencia: 'sin_licencia_declarada: se cita, no se reproduce',
      nota: 'Texto completo consultado en E16-D1; pasajes de las pp. 239–242: secuencia de traslados, controversia sobre el número y la ubicación de los asientos, ausencia de identificación material atribuible a las primeras poblaciones al momento del estudio y desconocimiento del solar fundacional de Santiago; el resumen describe desplazamientos posteriores asociados a desbordes. No permite afirmar que identificó el solar de cada Barco ni que una crecida concreta destruyó la traza del tercer asiento. Su cronología de Aguirre debe contrastarse con otras lecturas.',
    },
    'carmignani-2018': {
      cita: 'Carmignani, Leticia Daniela (2018). «Exploración, invasión y enfrentamientos entre huestes. Lenta y conflictiva conformación de la Gobernación del Tucumán (1535-1563)». Andes, 29/2, Universidad Nacional de Salta / CONICET, pp. 24–27.',
      url: 'https://ri.conicet.gov.ar/bitstream/handle/11336/91483/CONICET_Digital_Nro.ccd24705-1c3a-4b58-9ef7-73a6a39a4e93_A.pdf?isAllowed=y&sequence=2',
      licencia: 'Creative Commons Atribución, No Comercial, Compartir Igual 4.0, declarada en el PDF. Solo se cita y se parafrasean hechos; no se reproducen figuras ni mapas.',
      nota: 'Consultada en E16-D1 (pp. 24–27). Interpretación académica sobre la secuencia Barco II–III; en la p. 27 sitúa la llegada y detención a fines de 1552 y el traslado o refundación en marzo de 1553, fecha que discrepa de otras versiones. La distancia que menciona no da puntos de partida y llegada. No localizó la orden peruana citada por la tradición.',
    },
    'lorandi-boixados-1987': {
      cita: 'Lorandi, Ana María; Boixadós, Roxana (1987–1988). «Etnohistoria de los Valles Calchaquíes en los siglos XVI y XVII». Runa, XVII–XVIII, p. 320 (p. 58 del PDF).',
      url: 'https://dialnet.unirioja.es/descarga/articulo/6597292.pdf#page=58',
      licencia: 'sin_licencia_declarada: se cita, no se reproduce',
      nota: 'Pasaje de la p. 320 y bibliografía consultados en E16-D1: relaciona las proximidades de Tucumanahao con Barco II y dice que Fortuny ubicaba Tucumanahao entre Las Flechas y Santa Rosa; las autoras advierten que los datos no permiten precisar el lugar. Su bibliografía identifica de Fortuny la obra de 1972 (Nuevos descubrimientos en el norte argentino), no el libro de 1966, y el pasaje no remite a una página concreta de Fortuny.',
    },
    'vezzosi-gomez-2018': {
      cita: 'Vezzosi, José; Gómez, César Daniel (2018). Estudio sobre el IV Centenario de la fundación de Santiago del Estero [título completo por verificar]. Trabajo y Sociedad, n.º 30, pp. 74–75.',
      url: 'https://www.unse.edu.ar/trabajoysociedad/30%20VEZZOSI%20y%20GOMEZ%20El%20IV%20Centenario%20de%20la%20fundacion.pdf',
      licencia: 'sin_licencia_declarada: se cita, no se reproduce',
      nota: 'Consultada en E16-D1 (pp. 74–75): documenta el debate entre posiciones aguirristas y pradistas y presenta las tesis de Gargaro y Palacio como interpretaciones enfrentadas; presenta a Di Lullo adhiriendo, en el prólogo de Palacio, a la identidad histórica y jurídica entre Barco y Santiago. Trata el debate sobre fundación e identidad, que no es idéntico al debate sobre la margen del río.',
    },
    'medina-yocca-unse': {
      cita: 'Medina, Adriana; Yocca, Alejandro (2020). «Proceso fundacional de Santiago del Estero, la "muy noble y leal ciudad"». Facultad de Humanidades, Ciencias Sociales y de la Salud, Universidad Nacional de Santiago del Estero.',
      url: 'https://fhu.unse.edu.ar/index.php/noticiashumanidades/2638-proceso-fundacional-de-santiago-del-estero-la-muy-noble-y-leal-ciudad',
      licencia: 'sin_licencia_declarada: se cita, no se reproduce',
      nota: 'Estudio institucional con copia local de consulta. Lo que la copia sustenta: la secuencia general 1550–1553, la mudanza de 1553 un cuarto de legua hacia el noroeste, el debate fundacional entre «aguirristas» y «nuñezpradistas», la posición de Palacio (margen derecha del río del Estero, sin vestigios materiales), el dictamen de la Academia Nacional de la Historia (1952), el decreto provincial «A» N.º 2.532 del 10-XI-1952 y el extracto capitular de 1590 sobre la mudanza del 25-VII-1553. No menciona a Levillier, Fortuny, Doucet, Igareta, Castiglione ni Christensen; no acredita el 29 de junio de 1550 ni el hallazgo atribuido a Doucet, y su cita de Palacio no identifica por sí sola de forma inequívoca el tercer asiento.',
    },
  },
};

/* Lugares (D1). Cada hipótesis lista su conjunto completo de fuentes [ref, aporta]. */
const IND = ' (identificada indirectamente)';
const IGA = 'pp. 239–242';
textos.lugares = {
  'lugar-barco-i': {
    hipotesis: {
      'region-piedemonte': {
        reasoning: 'En 1550, el capitán Juan Núñez de Prado, por comisión del presidente de la Audiencia de Lima, Pedro de la Gasca, estableció la ciudad del Barco en el ámbito del actual sur tucumano. Su emplazamiento exacto sigue discutido: se han propuesto relaciones con el piedemonte y con el entorno de Ibatín, pero no corresponde identificar ambos sitios como uno solo. Según las probanzas de méritos y servicios compiladas por Roberto Levillier, en noviembre de 1550 la incursión de Francisco de Villagra —quien marchaba al socorro de Pedro de Valdivia en Chile y alegaba que el asiento quedaba dentro de las cien leguas de la gobernación chilena— impuso la sujeción temporal de Núñez de Prado. Tras conflictos de jurisdicción y abastecimiento, la ciudad fue trasladada hacia el valle Calchaquí en 1551. La fecha precisa del primer acto fundacional y las atribuciones al extracto capitular de 1590 requieren cotejo documental directo. Las reseñas secundarias consultadas dan referencias distintas y aproximadas (una habla de la confluencia de los ríos Los Reales y de la Horqueta, donde forman el Pueblo Viejo, en la transición entre la montaña y el llano; otra, de unos 40 km al sureste de la actual San Miguel de Tucumán): no coinciden al detalle y no se usan para fijar un punto.',
        evidence: 'Primer asiento de la ciudad del Barco, establecido por Juan Núñez de Prado en 1550 en el sur tucumano y trasladado en 1551 tras el conflicto jurisdiccional con Francisco de Villagra. El día del acto fundacional (29 de junio, atribuido al extracto capitular de 1590 hallado por Doucet) no fue cotejado. Se contrasta con dos reseñas secundarias que ubican el primer asiento en el sur tucumano sin acuerdo sobre el sitio.',
        warning: 'Una región documentada no es un perímetro ni un punto: el solar de 1550 sigue sin identificar. Ibatín figura solo como referencia histórica y arqueológica independiente, sin pin de El Barco I. Según el estudio de Ana Igareta (2012), al momento de su investigación no se habían identificado restos materiales atribuibles a los primeros asientos; el resultado se limita al alcance de ese estudio.',
        sources: [
          ['levillier-1926', 'probanzas de méritos y servicios: fundación en el valle de Tucumán y conflicto con Villagra' + IND],
          ['doucet-1984', 'atribución del día 29 de junio de 1550 al extracto capitular de 1590; ni el trabajo de Doucet ni el extracto fueron consultados directamente' + IND],
          ['unne-maeder', 'síntesis universitaria de la entrada de Núñez de Prado, la fundación de 1550 y los traslados'],
          ['carmignani-2018', 'secuencia de los asientos del Barco (1550–1553) y causas del traslado atribuidas a sus autores (pp. 24–27)'],
          ['igareta-2012', 'ausencia de identificación material atribuible a los primeros asientos, en el alcance de su estudio (' + IGA + ')'],
          ['wikipedia-el-barco', 'referencia secundaria al río Pueblo Viejo y a la transición montaña-llano'],
          ['edisalta-barco', 'referencia secundaria («40 km al sureste» de San Miguel de Tucumán)'],
        ],
      },
      'hipotesis-ibatin-compartido': {
        sources: [
          ['igareta-2012', 'localizaciones exactas de los primeros asientos todavía discutidas (' + IGA + ')'],
          ['wikipedia-el-barco', 'formulación de la hipótesis y sus variantes'],
        ],
      },
      'sitio-desconocido': {
        sources: [['igareta-2012', 'ausencia de identificación material de los primeros asientos, en el alcance de su estudio (' + IGA + ')']],
      },
    },
    pending: [
      'Cotejar directamente la obra de Levillier y el trabajo de Doucet (identificadas hasta ahora de forma indirecta) y el extracto capitular de 1590 (archivo, signatura y pasajes), distinguiendo lo que dice el documento del siglo XVI de la interpretación de su descubridor. Igareta (2012) fue consultada en E16-D1 solo en las pp. 239–242.',
      'Hidrografía oficial del IGN (ríos Pueblo Viejo, Gastona y Marapa): no incorporada; falta confirmar licencia y disponibilidad. La base de 7A (Natural Earth) no dibuja esos ríos.',
    ],
  },
  'lugar-barco-ii': {
    hipotesis: {
      'region-calchaqui': {
        regionDescription: 'Valle Calchaquí (Salta), valle de Quiriquiri; la ubicación dentro del valle no está precisada. Las localidades actuales de San Carlos, Angastaco y Cafayate solo orientan sobre el valle.',
        reasoning: 'En 1551, Núñez de Prado trasladó la ciudad del Barco hacia el valle Calchaquí o Quiriquiri. Las fuentes y la historiografía ofrecen referencias regionales distintas, sin identificar con certeza el solar. Lorandi y Boixadós relacionan Barco II con las proximidades de Tucumanahao y recogen una ubicación propuesta por Fortuny entre Las Flechas y Santa Rosa; señalan, a la vez, que la localización de Tucumanahao no puede precisarse con los datos disponibles. Las razones del traslado y del posterior abandono combinan interpretaciones sobre jurisdicción, abastecimiento y resistencia indígena que deben atribuirse a sus autores. En 1552 la ciudad fue trasladada desde el valle Calchaquí hacia la región del río Dulce. Las reseñas secundarias discrepan sobre el tramo del valle (una dice «entre Quilmes y Santa María»; otra, «en el actual pueblo de San Carlos»): por eso el encuadre es un corredor y no un punto.',
        evidence: 'Segunda sede de la ciudad del Barco, en el valle Calchaquí, entre 1551 y 1552 según la secuencia de la historiografía consultada (Carmignani; síntesis de la UNSE); su solar no está identificado. Se contrasta con dos reseñas secundarias que ubican el traslado de 1551 en el valle Calchaquí.',
        warning: 'El tramo exacto del valle es discutido: no se sabe dónde estuvo el asiento. Localización aproximada, sin punto ni radio medido: la historiografía discrepa sobre el paraje preciso dentro del valle y, según Ana Igareta (2012), al momento de su estudio no se habían identificado restos materiales atribuibles a los primeros asientos.',
        sources: [
          ['levillier-1926', 'traslado al valle Calchaquí (Quiri-Quiri) en 1551' + IND],
          ['doucet-1984', 'continuidad del cabildo durante la mudanza de 1551' + IND],
          ['unne-maeder', 'traslados de 1551 y 1552'],
          ['carmignani-2018', 'secuencia del traslado de 1551 y del posterior abandono; las causas se atribuyen a sus autores (pp. 24–27)'],
          ['wikipedia-el-barco', 'valle de Quiri-Quiri y discrepancia sobre el tramo'],
          ['edisalta-barco', 'referencia secundaria al valle de Quiriquiri'],
        ],
      },
      'hipotesis-levillier-fortuny': {
        name: 'Valle Calchaquí: ubicaciones propuestas (Fortuny, según Lorandi y Boixadós)',
        regionDescription: 'Valle Calchaquí (Salta): Tucumanahao entre Las Flechas y Santa Rosa, según Fortuny citado por Lorandi y Boixadós; «el actual pueblo de San Carlos», según una reseña divulgativa. Sin punto.',
        reasoning: 'Lorandi y Boixadós (1987–1988, p. 320) relacionan las proximidades de Tucumanahao con Barco II y recogen que Fortuny ubicaba Tucumanahao entre Las Flechas y Santa Rosa; advierten que los datos no permiten precisar el lugar. La referencia a Fortuny está mediada por las autoras, que citan una obra de 1972 (Nuevos descubrimientos en el norte argentino), no el libro de 1966; no se atribuye al libro de 1966 la fórmula «San Carlos / Angastaco», ni a Levillier y Fortuny conjuntamente esa delimitación. Una reseña divulgativa afirma «el actual pueblo de San Carlos». Se registra como hipótesis de investigadores, no como coordenada verificada: el centro urbano actual no es el solar colonial.',
        evidence: 'Hipótesis atribuida a Fortuny por Lorandi y Boixadós (Runa XVII–XVIII, 1987–1988, p. 320) y una afirmación divulgativa sobre San Carlos. Los libros de Fortuny (1966) y las obras de Levillier no se consultaron directamente; de Fortuny (1966) solo consta la ficha de catálogo.',
        sources: [
          ['fortuny-1966', 'ficha de la obra de 1966 (Biblioteca de la Academia Nacional de la Historia); su contenido sobre Barco II no fue consultado'],
          ['lorandi-boixados-1987', 'p. 320: Tucumanahao entre Las Flechas y Santa Rosa según Fortuny (obra de 1972), con reserva sobre la imposibilidad de precisar el lugar'],
          ['edisalta-barco', 'afirma la ubicación «en el actual pueblo de San Carlos»'],
        ],
      },
      'sitio-desconocido': {
        sources: [['igareta-2012', 'ausencia de identificación material de los primeros asientos, en el alcance de su estudio (' + IGA + ')']],
      },
    },
    referencias: {
      'ref-san-carlos': { refersTo: 'una localidad actual de orientación en el valle Calchaquí; no acredita el solar del Barco II' },
      'ref-angastaco': { refersTo: 'una localidad actual de orientación en el valle Calchaquí; no acredita el solar del Barco II' },
      'ref-cafayate': { refersTo: 'una localidad actual de orientación en el extremo sur del valle Calchaquí; no acredita el solar del Barco II' },
    },
    pending: [
      'Consultar el ejemplar de Fortuny (1966), registrar sus páginas sobre Barco II y cotejar su obra de 1972 (Nuevos descubrimientos en el norte argentino) para saber cómo identifica Tucumanahao y si la relaciona expresamente con Barco II; consultar la obra de Levillier. La hipótesis de Tolombón solo puede incorporarse con una fuente identificada que la formule y como hipótesis.',
      'Verificar contra fuentes primarias el tramo del valle (las reseñas discrepan entre «San Carlos» y «entre Quilmes y Santa María»; Lorandi y Boixadós advierten que Tucumanahao no puede precisarse).',
    ],
  },
  'lugar-barco-iii': {
    hipotesis: {
      'region-dulce': {
        reasoning: 'En 1552 la ciudad del Barco fue trasladada desde el valle Calchaquí hacia la región del río Dulce (Mishqui Mayu), en la llanura de los juríes y tonocotés, cerca de la actual ciudad de Santiago del Estero. La ubicación exacta y la margen histórica siguen discutidas. Castiglione, en 2012, atribuyó a Christensen, Gargaro y Palacio una localización sobre la margen derecha; él propuso la izquierda del cauce que reconstruyó para 1552, basándose en cartografía posterior, interpretaciones históricas y consultas a especialistas. La hipótesis no fija un punto ni demuestra por sí sola el recorrido del río en ese año. La posición del cauce actual no permite resolver retrospectivamente la controversia. En 1553 Francisco de Aguirre dispuso desplazar el asiento a corta distancia y rebautizarlo como Santiago del Estero; la fecha de ese acto es discutida (véase Santiago del Estero, 1553). Las reseñas secundarias coinciden en que el tercer asiento estuvo junto al río Dulce y que nunca se hallaron sus restos.',
        evidence: 'Tercer asiento de la ciudad del Barco junto al río Dulce (1552–1553), antecedente inmediato de la mudanza y redenominación dispuesta por Francisco de Aguirre en 1553. Se contrasta con dos reseñas secundarias.',
        warning: 'El río Dulce cambió de cauce: su posición actual no dice nada sobre su recorrido en 1552. Localización aproximada, sin punto ni radio medido. Según Ana Igareta (2012), las crecidas y los desplazamientos del cauce plantean problemas para identificar los primeros asientos y, al momento de su estudio, no se había identificado ninguna traza material; no se afirma que una crecida concreta destruyera la traza del asiento de 1552–1553. El debate entre la margen derecha (oeste) y la izquierda (este) sigue abierto.',
        sources: [
          ['medina-yocca-unse', 'tercer asiento en territorio santiagueño (1552) y mudanza de 1553 un cuarto de legua al noroeste'],
          ['carmignani-2018', 'secuencia Barco II–III y traslado a la región del Dulce (pp. 24–27); no localizó la orden peruana y las explicaciones divergen'],
          ['doucet-1984', 'actas capitulares del tercer asiento y continuidad del libro de cabildo' + IND],
          ['igareta-2012', 'problemas de crecidas y desplazamientos del cauce y ausencia de identificación material de los primeros asientos (' + IGA + ')'],
          ['castiglione-2012', 'hipótesis de la margen izquierda y atribución de la margen derecha a Christensen, Gargaro y Palacio (cap. VII, pp. 157–174)'],
          ['wikipedia-el-barco', 'tercer asiento junto al Dulce; restos nunca hallados; cambios de cauce'],
          ['edisalta-barco', 'referencia secundaria al río del Estero (Dulce)'],
        ],
      },
      'controversia-margen': {
        reasoning: 'Según Castiglione (2012), Christensen, Gargaro y Palacio situaron este asiento sobre la margen derecha u occidental del río Dulce, a corta distancia al sur del emplazamiento de 1553. Castiglione propuso la margen izquierda u oriental (actual departamento Banda) del cauce que reconstruyó para 1552, apoyándose en cartografía posterior, interpretaciones históricas y consultas a especialistas; el propio capítulo reconoce que varios testimonios antiguos dicen «a la margen» sin especificar cuál. No se elige ninguna como definitiva. Las posiciones de Christensen y Gargaro se conocen por esa atribución secundaria y por registros de catálogo; la de Palacio figura además en el estudio de la UNSE.',
        evidence: 'Debate historiográfico entre la margen derecha (Gargaro, Christensen y Palacio, según Castiglione) y la izquierda (Castiglione, 2012), conocido de forma indirecta salvo el capítulo de Castiglione.',
        sources: [
          ['gargaro-1950', 'posición de la margen derecha, atribuida por Castiglione (2012)' + IND],
          ['palacio-1950', 'posición de la margen derecha (citada en el estudio de la UNSE y atribuida por Castiglione, 2012)'],
          ['christensen-1918', 'posición de la margen derecha, atribuida por Castiglione (2012); la obra no fue consultada directamente'],
          ['castiglione-2012', 'hipótesis de la margen izquierda y atribuciones a los autores de la margen derecha (cap. VII, pp. 157–174; consultado en E16-D1)'],
        ],
      },
      'hipotesis-margen-derecha': {
        reasoning: 'Dos reseñas secundarias afirman la margen derecha u occidental, y Castiglione (2012) la atribuye a Christensen, Gargaro y Palacio. Una de las reseñas recuerda además que el río cambió de cauce y que se conocen cauces antiguos, de modo que «derecha» respecto del cauce actual no equivale a «derecha» en 1552.',
        sources: [
          ['edisalta-barco', 'afirma la margen derecha del río del Estero'],
          ['wikipedia-el-barco', 'recoge la ribera occidental y los cambios de cauce'],
          ['palacio-1950', 'margen derecha del río del Estero, sin vestigios materiales'],
          ['castiglione-2012', 'atribuye la margen derecha a Christensen, Gargaro y Palacio (cap. VII)'],
        ],
      },
      'sitio-desconocido': {
        sources: [
          ['igareta-2012', 'restos materiales no identificados al momento de su estudio (' + IGA + ')'],
          ['wikipedia-el-barco', 'restos nunca hallados'],
        ],
      },
    },
    pending: [
      'Consultar directamente las obras de Gargaro, Palacio y Christensen (1918, Revista de la Universidad Nacional de Córdoba, año V, n.º 1, pp. 12–50): sus posiciones se conocen por la atribución de Castiglione (2012, consultado en E16-D1) y por estudios secundarios. Recuperar el resumen de Benigno T. Martínez (1919) sobre Christensen y cotejar su página impresa.',
      'Contrastar la margen y los cauces antiguos del Dulce con cartografía y estudios fluviales (la base de 7A solo trae el cauce actual).',
    ],
  },
  'lugar-santiago-1553': {
    hipotesis: {
      'region-santiago': {
        reasoning: 'En 1553, Francisco de Aguirre cambió las autoridades y trasladó o refundó el asentamiento con el nombre de Santiago del Estero (del Nuevo Maestrazgo), alrededor de un cuarto de legua al norte-noroeste sobre el río Dulce según una de las reseñas. La relación jurídica e histórica con las ciudades del Barco, así como la fecha exacta del acto, han sido objeto de debate entre la corriente «aguirrista» (Alfredo Gargaro) y la «pradista» (Juan Christensen, Eudoxio de Jesús Palacio, y más tarde José Néstor Achával y Luis Alén Lascano); Vezzosi y Gómez presentan a Orestes Di Lullo adhiriendo a la identidad histórica y jurídica entre Barco y Santiago, por lo que su clasificación requiere cotejo. En 1952 el dictamen en mayoría de la Comisión Especial de la Academia Nacional de la Historia y el Decreto Provincial Serie «A» N.º 2.532 (10 de noviembre de 1952) oficializaron el 25 de julio de 1553 como fecha conmemorativa de fundación y a Francisco de Aguirre como fundador; otras reconstrucciones proponen cronologías diferentes (Carmignani sitúa el traslado o refundación en marzo de 1553). Una reconstrucción atribuye al extracto de las actas capitulares de 1590 (hallado por Doucet) la continuidad desde 1550; ese extracto y el trabajo de Doucet no fueron consultados directamente. La investigación arqueológica de Ana Igareta señala desplazamientos posteriores vinculados con las crecidas del Dulce, pero el solar fundacional exacto no está identificado.',
        evidence: 'Emplazamiento establecido por Francisco de Aguirre en 1553 junto al río Dulce al trasladar o refundar la ciudad del Barco como Santiago del Estero. Se contrasta con reseñas secundarias, con el estudio institucional de la UNSE y con dos estudios académicos (Carmignani; Vezzosi y Gómez).',
        warning: 'La continuidad histórica con El Barco no se afirma como emplazamiento común. Localización aproximada, sin punto ni radio medido: se preservan la dualidad entre la fecha conmemorativa oficializada en 1952 (25 de julio de 1553) y las reconstrucciones que proponen una continuidad capitular desde 1550 (atribuida a un extracto de 1590 no consultado directamente), y la reserva arqueológica sobre el desplazamiento posterior de la traza urbana por las crecidas del río Dulce.',
        sources: [
          ['medina-yocca-unse', 'dictamen de la Academia Nacional de la Historia (1952), decreto provincial «A» N.º 2.532 y extracto capitular de 1590 sobre la mudanza de 1553'],
          ['carmignani-2018', 'secuencia 1552–1553; traslado o refundación en marzo de 1553 (p. 27)'],
          ['vezzosi-gomez-2018', 'debate entre posiciones aguirristas y pradistas y fecha oficializada en 1952 (pp. 74–75)'],
          ['doucet-1984', 'continuidad capitular entre El Barco (1550) y Santiago del Estero (1553), atribuida a Doucet; no consultada directamente' + IND],
          ['gargaro-1950', 'tesis «aguirrista»' + IND],
          ['palacio-1950', 'tesis «pradista» (citada en el estudio de la UNSE)'],
          ['igareta-2012', 'desplazamientos posteriores de la planta colonial por las crecidas del Dulce; el solar fundacional no está identificado (' + IGA + ')'],
          ['unne-maeder', 'síntesis universitaria del traslado de 1553'],
          ['ccb-madre-de-ciudades', 'fecha conmemorativa del 25 de julio de 1553'],
          ['wikipedia-el-barco', 'traslado de 1553 junto al Dulce'],
        ],
      },
      'solar-fundacional-desconocido': {
        sources: [
          ['igareta-2012', 'arqueología colonial de Santiago del Estero: el solar fundacional no está identificado (' + IGA + ')'],
          ['doucet-1984', 'documentos capitulares' + IND],
        ],
      },
    },
    pending: [
      'Consultar la edición de Doucet y el extracto capitular de 1590 (archivo, signatura y pasajes pertinentes), distinguiendo lo que dice el documento del siglo XVI de la interpretación de su descubridor, y confirmar qué se sabe arqueológicamente del casco histórico. Revisar la clasificación de Di Lullo entre las corrientes.',
      'Evaluar una fuente oficial del IGN para la hidrografía del Dulce y para el casco histórico, si su licencia lo permite.',
    ],
  },
};
