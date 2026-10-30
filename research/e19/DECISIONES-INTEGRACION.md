# E19 · Tanda 2 · Decisiones de integración de las propuestas H1–H6

Fecha: 2026-10-30. Integrador técnico. Las seis propuestas (`research/e19/propuestas/*.json|md`) **no se editaron**. Todo lo adoptado se copió con dos scripts reproducibles que dejan la cita a la propuesta y el generador la vuelve a comprobar:

- `research/e19/evidencia/integrar-aplicabilidad.mjs` → `frontend/content/jurisdicciones.base.json › aplicabilidadEspacial.declaradas / reutilizaciones` (con `--check`).
- `research/e19/evidencia/integrar-territorios.mjs` → `frontend/content/territorios-historicos.base.json › e19` (con `--check`).

Criterio general: se adopta lo que tiene fuente citada y no inventa fechas, puntos, rutas, límites ni áreas. Un centroide Georef se adopta **siempre** como `referencia_contemporanea` (nunca solar). Un dato «candidato» o de fuente secundaria se adopta como **posible** (aro punteado), nunca como documentado. Lo «propuesto_no_integrado» se resuelve caso por caso abajo. Ninguna geometría nueva.

## 1. Catálogo administrativo (`estados.base.json`)

| # | Decisión | Sí/No | Fundamento |
|---|---|---|---|
| 1.1 | Ley 576: fecha `1872-10-11…1872-10-18` (antes `…1873-12-31`) | **Sí** | H5: aprobación del Departamento del Interior «octubre 18 de 1872» (Wikisource, lectura parcial). E-chaco-2 cierto desde 1872-10-18. Cotejo con el Registro Nacional queda pendiente (nota en el cambio). |
| 1.2 | Ley 1532: `legal.promulgacion 1884-10-16`; CF-LEY-1532 **resuelto** | **Sí** | Transcripción del Registro Nacional 1882/84, p. 857 (educ.ar): «Sanción: 1 de octubre / Promulgación: 16 de octubre de 1884» (H5 hallazgo 1, D3). El intervalo 1–16-X se conserva como transición. Localizador sin rutas internas. |
| 1.3 | Gran Chaco por decreto del 31-I-1872 y conflicto con E-formosa-1 | No | H5: candidato no leído («propuesta_nueva_a_verificar»). |
| 1.4 | Ley 1149 como fijación de límites de Corrientes | No (como cambio) | Se refleja solo en la certeza baja de la forma 1869 de Corrientes (tramo declarado por H5). |
| 1.5 | Zona Militar en tres tramos (H6 #3) | No | Exige reestructurar estados; el estado vigente ya deja la zona posible tras 1947-05-12 y CF-ZONA-FIN abierto. |
| 1.6 | Estado E-antartida-islas-4 (2009) y ampliación posterior a 1994 | No | Fuera del alcance del catálogo; H6 lo pide como ampliación futura. 1995–2026 = `fuera_del_alcance_del_catalogo`. |

## 2. Ciudades, ubicaciones y continuidad (`territorios-historicos.base.json › e19`)

### 2.1 Ciudades y puntos

| Registro | Sí/No | Detalle |
|---|---|---|
| 11 ciudades de H1 (Santiago…Jujuy) | **Sí**, continuidad documentada | H1 `finEstado: continuidad_documentada`; constatación = consulta Georef 2026-10-29. Ya no son «sin clasificar»; no acredita sitio ni continuidad material. |
| La Rioja (Georef 46014010) | **Sí** | Referencia contemporánea; habilita el vínculo de red Santiago–La Rioja (nodo vigente desde 1591). |
| San Luis 1594 (Georef 74056150) | **Sí**, certeza baja | «Año probable»: queda en año, sin día. |
| Catamarca 1683 (Georef 10049030) | **Sí** | H2 «propuesto_no_integrado» con fuente 6C y Georef; año 1683, el 5-VII queda como refinamiento. |
| Esteco 1567–1692-09-13 | **Sí, sin punto** | Solo se nombra (leyenda) en su vigencia; 1566 alternativo no resuelto. |
| Orán 1794 (Georef 66126070) | **Sí**, certeza baja | Día 31-VIII sin cotejo: queda en año. Fin «desconocido» como lo declara H3. |
| La Plata 1882-11-19, Resistencia 1878-02-02, Formosa 1879-04-08, Santa Rosa 1892-04-22 | **Sí** | H5 (Georef; fuentes secundarias, certeza baja/media). |
| Colonia galesa del Chubut 1865 | **Sí**, como región | Punto de rótulo del grupo 1869-chubut; región sin núcleo urbano ni jurisdicción. |
| Buenos Aires 1536 | **Sí**: fin «c. 1541» | Sin punto; se nombra 1536–1541 y no después. Sin continuidad con 1580. |
| Barco I–III → Santiago | **Sí**: identidad compartida | `identidad: santiago-del-estero`, `continuidadIdentidad: debatida` (no se afirma emplazamiento común). |
| Salta «posible desde 1580» (`inicioAlternativo`) | No | La base solo admite un inicio por ubicación; queda pendiente (H1 #27 se verifica sin esa parte). |
| Sancti Spíritu: punto arqueológico R4 | No | Pendiente de revisión humana y `publicable=false`. |
| Montevideo (Wikidata), Lima, Santiago de Chile, Asunción, Potosí… | No | Fuera del país actual, baja resolución; el encuadre del atlas no los necesita. Las sedes coloniales externas siguen «sin ubicar». |
| Paraná, Concepción del Uruguay, Posadas, Viedma, General Acha, Neuquén, Rawson, Río Gallegos, Comodoro Rivadavia | **Sí, solo como puntos de sede** | Sin fecha de inicio verificada: no se dibujan como ciudades (no se inventa su fundación). |
| Fuerte del Carmen 1779 | No | Sin punto en la propuesta; fuentes secundarias. |
| Reducción de Quilmes 1666 | No | Ficha sin punto (indígena: solo referencias prudentes). |

### 2.2 Organizaciones y sedes por fases

| Entidad | Decisión |
|---|---|
| Virreinato | Documentado desde **1776-08-01**, fin **desconocido** (H3/H4 #1). Sede Buenos Aires documentada 1776-08-01…1810-05-25; después sede desconocida (no se extiende). La confirmación de 1777 no es fin. |
| Gobernación del Tucumán | Documentada 1563-08-29…1783-08-05. Sede **posible** en Santiago (1563–c. 1700) y **posible** en Salta (c. 1700–1775); **sin sede** 1776–1783 (H3: desconocida; no se dibuja). «c. 1700» es un extremo aproximado declarado, no una fecha. |
| Río de la Plata 1617 | 1617-12-16…1782-01-28 (H2/H3). La escisión de 1617 no extingue ciudades (H2 R02: decisión = fin de la unidad conjunta con continuidad de tenencias). |
| Planes 1782 / intendencias 1783 | Fechas de norma (1782-01-28, 1783-08-05). Planes como sedes **proyectadas**. Intendencia de Salta → Provincia de Salta como **transformación** con la misma sede (H4 decisión #3: `origen_continua=false` de 6S se lee como cambio de categoría, no extinción). |
| San Luis, La Rioja, Catamarca | Provincias con sede Georef desde 1820-02-26, 1820-03-01, 1821-08-25. |
| Entre Ríos | Concepción del Uruguay **posible** 1814-09-10…1854-03-24 y 1860…1883; Paraná **posible** desde 1883 (candidatas). Entre Ríos federalizada 1854-03-24…1858-09-29 con sede Paraná documentada. |
| Confederación | 1831-01-04, fin desconocido (H4 #4: una entidad con fases). Sin capital 1831–1853; sede Paraná 1854-03-24…1861 (fin incierto en año). |
| Provincia de Buenos Aires | Sede Buenos Aires hasta la Ley 1029 (1880-09-20, cota 1895-05-10); La Plata **posible** desde 1882-11-19 (traslado de poderes sin verificar). |
| Territorios 1878–1955 | Sedes **posibles** (candidatas H5): Patagonia–Viedma 1878-10-11…1884-10-16; Chaco–Formosa 1879-04-08…1884-10-16 y Resistencia desde 1884-11-25; Formosa, Posadas, General Acha (1884–1900), Santa Rosa (desde 1900). |
| Provincias de 1955 | Formosa, Neuquén, Viedma, Rawson, Río Gallegos **documentadas** desde 1955-06-30 (Ley 14.408 art. 2, H6). |
| Zona Militar | Comodoro Rivadavia **posible** 1944-06-05…1947-05-12 (sede inferida del nombre). |
| Los Andes | **Sin sede** (fuentes contradictorias 1900/1902). |
| Audiencia de Buenos Aires 1661–1672, Liga de los Pueblos Libres, Junta/PU | No | «propuesto_no_integrado» sin sede/punto; quedan como fichas. |
| Organizaciones E18 sin fases | Su sede usa ahora la **fecha registrada** (6S) con su precisión (día/mes/año), no solo el año. |

### 2.3 Acontecimientos y esquemas

- **BT por dato**: 20 acontecimientos de H4 con `ancla.idCamara` (batalla → BT, institucional/simbólico → IN, retirada/campaña → AC; `esCampoDeBatalla: false`, advertencia de campo) + Goose Green (fila E19-VR). Se retiró la tabla de código de la tanda 1. `6E:malvinas-1829-1833` no es una clave de acontecimiento: no se adopta.
- **FC por dato**: 5 esquemas de H1 (`esquemaDireccion`): Solís, Magallanes, Caboto–García, Almagro, Rojas. César, Núñez del Prado y Aguirre: sin esquema (H1).
- Separación de Puno 1796: no (contextual, sin norma ni geometría).

## 3. Aplicabilidad espacial por grupo (`jurisdicciones.base.json › aplicabilidadEspacial`)

| # | Decisión | Sí/No | Fundamento |
|---|---|---|---|
| 3.1 | Tramos por grupo de H5 (1869/1895) y H6 (1947/1960/1991) **sustituyen** a la regla calculada para esos grupos | **Sí** | H5 mide la compatibilidad 1869/1895 (18 de 21 grupos con el mismo contorno); H6 fija ventanas desde normas. 122 grupos declarados; 21 tramos no adoptados (registrados en `aplicabilidad-exclusiones.json`). |
| 3.2 | Chaco 1872-10-19…1884-10-15 con «forma 1895-chaco» | **Sí, como reutilización homóloga de 1869-chaco** | Mismo contorno medido por H5 (123.559 km², 95,6 % de vértices): usar el homólogo del mismo portador evita un mosaico de cortes (condición `un_solo_portador_sin_mosaico`). Certeza baja. |
| 3.3 | Capital con forma 1895 desde 1888-02-11 | **Parcial** | El grupo 1895-ciudad es aplicable desde 1888-02-11, pero el **estado** de la Capital sigue «posible» hasta 1895-05-10 (la cesión de 1880 no tiene fecha en el catálogo): no se dibuja antes. Buenos Aires usa la forma 1895 sin la ciudad desde 1888-02-11. |
| 3.4 | Habilitar el portador 1914 | **No** | Es una decisión registrada **del autor** (invariante `cortes_habilitados`). La evidencia nueva de H6 (Decreto 9375 coincide por nombre con las 4 unidades) queda para su decisión. 1914–1943: Los Andes «sin geometría validada», nunca el grupo «puna». |
| 3.5 | Grupos derivados (Chubut sin zona 1943–44) y compuesto Santa Cruz ∪ TdF (1955–56) | No | Requieren generar formas nuevas o compuestas (certeza baja). |
| 3.6 | Referencias 1947 para Chaco/La Pampa provincias (Ley 14.037 art. 2) | No | Norma con retención editorial (`ret:ley-14037-1951`); y las formas 1960 ya cubren desde 1951-08-10. Indicador «control en disputa» 1982: no se integra en esta tanda. |
| 3.7 | Restricciones de la tanda 1 (Chaco/Santiago 1869, Puna 1895) | **Retiradas** | H5 declara tramos con certeza baja que las sustituyen; se conserva la de la Capital 1895 hacia atrás. |
| 3.8 | Muestra OHM de 1884 («NO_INTEGRAR», CC0) | No | Su productor la marca «NO_INTEGRAR»; es otra familia de geometría (polígonos de colaboradores OHM) que exigiría un portador nuevo y aprobación del autor. Sin derechos pendientes por la licencia, pero sin decisión del autor para incorporarla. |
| 3.9 | Ningún `hasta` 1913-12-31 de H5 es un fin | **Sí** | Es el fin del tramo de trabajo de H5: continúa solo hasta la cota calculada por cambios documentados (marcado `continuaPorRegla`). |

## 4. Divergencias conocidas con las expectativas de las propuestas

- H1 #27 (Salta posible desde 1580): sin inicio alternativo en la base.
- H5 X17 (1888-03-01, Capital con forma): ver 3.3.
- H5 X16 (1887): Buenos Aires queda sin forma por no mezclar portadores (1869 para BA, 1895 para el resto).
- H6 #1 (1930 «marco 1914»): sin portador 1914 (3.4); se usa la referencia de 1895 con Los Andes sin forma.
- Consulta incierta de s14 (1–16-X-1884): solo Buenos Aires, Salta y Malvinas cubren el intervalo (las demás cambian de portador en la promulgación, D1 de H5).

Las 187 expectativas fechadas (H1 38, H2 24, H3 24, H4 32, H5 32, H6 37) están cubiertas en `frontend/tests/e19-historia-*.test.ts`: 172 se verifican contra el motor y 15 se declaran no verificables en el mapa (fichas, paquete público, control de 1982), cada una con su motivo.
