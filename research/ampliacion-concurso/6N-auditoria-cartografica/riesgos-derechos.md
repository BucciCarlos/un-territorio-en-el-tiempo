# Derechos y bloqueos cartográficos

**No es certificación jurídica.** Se conserva `publicable=false` en todo el paquete. No se han solicitado permisos, enviado contactos o autorizado publicaciones.

## 1. Resultado por fuente

| Fuente/componente | Permiso documentado | Bloqueo/condición |
|---|---|---|
| ANIDA, obra editorial | CC BY-NC-ND 4.0 en pie y fascículo | No habilita compartir adaptaciones como si fueran abiertas. Evaluar uso concreto; no dar por autorizados vectores del servicio |
| ANIDA, servicio vectorial | Crédito IGN; permiso propio no hallado | Acceso público/GeoJSON no equivale a licencia; falta cadena con fuentes editoriales y metodología |
| HGIS: provincias, jurisdicciones, tratados | `termsOfUse` de los tres datasets capturados: CC BY-NC-SA 4.0 | No cumple una selección de datos libre de NC sin permiso adicional. La discrepancia BY-SA del archivo interno de tratados sigue pendiente |
| Enciclopedia HGIS | BY-SA declarada para el wiki según Yale | No trasladar a datos vectoriales con otro aviso |
| OHM | CC0 por defecto, excepciones por elemento | Revisar `license`, fuente, vías y versión; no sana copias no autorizadas ni defectos históricos |
| Cliopatria | CC BY 4.0 de la versión fijada | Atribuir versión/cambios; defecto de períodos y contornos argentinos pendiente. No mezclar versión GitHub con Zenodo |
| Natural Earth físico | Dominio público declarado | Usar tierra/costa como contexto, no fronteras culturales o políticas. Verificar binario/versiones y escala. No certifica paleogeografía |
| CNIG/IGN España 1867 | CC BY 4.0 documentada por producto en auditoría previa | Ficha revisada de nuevo; no nuevo binario/georreferenciación. Conserva autoría histórica y cambios; no licencia ANIDA argentino |
| LoC/Parish y Page | Declaraciones institucionales por ficha según 2C | Nuevos accesos 403; evidencia anterior preservada. No universalizar a cualquier escaneo ni afirmar una nueva validación integral |
| Rodríguez/CONICET, diez cortes | CC BY 2.5 AR según ficha y paquete ya auditados | Reconstrucción censal, no mapa político histórico; procedencia completa de insumos pendiente. Excepciones de otros materiales del paquete no se transfieren |
| Puntos 6I | CC BY 4.0 y dos derivados OSM ODbL 1.0 | Atribución por componente, no licencia uniforme. Sitio identificado no es coordenada de firma/batalla |
| Fuentes indígenas académicas/UNESCO | Consulta y referencia; mapas con permisos no cerrados aquí | No reutilizar figuras ni perímetros de protección como áreas étnicas; revisar voces, categorías y uso espacial |

Fuentes y alcance de lectura: `fuentes.csv`; capturas técnicas nuevas: `recursos/manifest.json`. Un SHA-256 acredita identidad de bytes y no prueba licencia, autoría, fuente histórica o permiso de un tercero.

## 2. Bloqueos que impiden publicar geometrías

1. **ANIDA:** permiso específico del servicio y derechos de las fuentes no acreditados para el uso propuesto. No calcar, simplificar o obtener por intermediario un dibujo restringido para presentarlo como independiente.
2. **OHM anterior a 1884:** defectos históricos comprobados por 5G, incluida mezcla de reclamos/jurisdicción y límites actuales. No repetir adquisición masiva para suponer que desaparecieron.
3. **1884:** seis de nueve gobernaciones; tramos actuales y procedencia incompleta, discrepancia Chubut y extremos no resueltos. Las revisiones 6B/6K/6L mantienen fuera esta capa.
4. **HGIS:** NC-SA de los archivos específicos, discrepancia interna y adecuación temporal por resolver. No interpolar un contorno 1782 desde dos cortes distintos.
5. **Áreas indígenas:** sin registros espaciales/temporales validados que permitan justificar núcleo, extensión y gradiente. No consulta indígena realizada; no borrar ese pendiente con suavizado gráfico.
6. **Rásteres históricos abiertos:** sin georreferenciación y error revisados, no hay geometría histórica lista. Su origen de época no garantiza neutralidad sobre dominio o presencia indígena.
7. **Malvinas/islas/Antártida:** diferenciar geometría física, administración, reclamo y jurisdicción interna. No inferir soberanía desde color, provincia nominal o códigos del proveedor.
8. **Referencia censal/actual:** licencia reutilizable no autoriza atribuir a sus contornos una fecha o significado político que la fuente no sostiene.

## 3. Correcciones de lectura respecto de antecedentes

- «1884 listo» en 5E fue restringido después: 5G dejó seis candidatas y 6B descartó activación pública inmediata. No tomar la primera conclusión como autorización vigente.
- El supuesto error legal Chubut de 5E fue corregido a **discrepancia entre transcripciones**; no se digitaliza un paralelo elegido por intuición.
- Las dudas iniciales sobre la licencia del dataset censal CONICET fueron atendidas en fases posteriores. No mantenerlo como inaccesible solo porque falló una consulta antigua; preservar la reserva sobre insumos y significado.
- **No toda conversión de formato es necesariamente adaptación** bajo CC 4.0. La excepción técnica no concede derechos de reconstrucción/redistribución que falten para una obra cartográfica.
- **Gratuidad no demuestra NC** para todo contexto. Tampoco el acceso libre al servicio demuestra licencia abierta.
- El aviso BY-SA del wiki HGIS no elimina el NC-SA que declaran los tres datasets consultados.
- Atribuir no sustituye permiso cuando el uso requiere derechos no concedidos. Un dato sin `source` en OHM no queda históricamente validado por la dedicación CC0.

## 4. Cesión del concurso

La copia local `research/muestras/bases/bases2026.txt`, §§12–13, exige declaraciones de autoría/derechos y facultades de reproducción, distribución, transformación y comunicación. Deben verificarse por componente seleccionado. Un participante no adquiere propiedad de obras ajenas por citar una licencia abierta, y no puede eliminar las condiciones que rijan a sus destinatarios.

Una licencia BY permite ciertos derivados con condiciones; SA, NC, ND, ODbL y OFL tienen alcances distintos. No afirmar incompatibilidad automática de todas las obras abiertas ni emitir una conformidad general de cesión. El autor debe revisar con asesoramiento pertinente la selección exacta, sus créditos, licencias, usos y soportes de difusión. Esta tarea no firma la declaración ni verifica la versión final de 6M.

## 5. Antes del cierre y después

**Antes:** aplicar mejoras de jerarquía visual, referencias actuales opcionales, selección editorial por versión y documentos/lugares respaldados; conservar atribución, precisión y pendientes. **Después:** investigación GIS, georreferenciación de archivos, revisión especializada/indígena y eventuales permisos mediante una tarea expresamente autorizada. No se harán contactos por esta entrega.
