# E19 — Formato común de las propuestas históricas por tramo

Cada agente histórico escribe SOLO `research/e19/propuestas/<tramo>.json` y `research/e19/propuestas/<tramo>.md` (notas y razonamiento).
No edita ningún otro archivo del repositorio. El integrador central (motor temporal) decide qué entra al catálogo.

Reglas: nada sin fuente; no inventar fechas, fundadores, coordenadas ni límites; un extremo temporal desconocido es `null` con motivo,
nunca 2026 ni una fecha arbitraria; distinguir creación jurídica, implantación, reforma, supresión; distinguir jurisdicción declarada y
control efectivo; no trasladar provincias actuales a jurisdicciones coloniales; no convertir presencia indígena en fronteras étnicas;
no afirmar lectura directa de obras no consultadas (`lectura`: `directa` | `parcial` | `indirecta` | `catalogo`).

```json
{
  "tramo": "1516-1600",
  "asentamientos": [{
    "id": "cordoba",                       // estable, minúsculas; reutilizar ids existentes si los hay (6C/6R/territorios)
    "nombre": "Córdoba de la Nueva Andalucía",
    "nombresPosteriores": [{ "desde": 1600, "nombre": "Córdoba", "fuente": "…" }],
    "tipo": "ciudad | fuerte | reduccion | asiento | puerto | otro",
    "inicio": { "anio": 1573, "fecha": "1573-07-06", "precision": "dia|mes|anio|aprox|intervalo", "fuente": "<ref>" },
    "fin": null,                           // o { "anio": 1529, "precision": "…", "motivo": "abandono|destruccion|traslado|absorcion", "fuente": "<ref>" }
    "finDesconocido": false,               // true si se sabe que dejó de existir pero no cuándo (explicar en notas)
    "traslados": [{ "anio": 1660, "precision": "intervalo", "desde": "<sitio>", "hacia": "<sitio>", "fuente": "<ref>" }],
    "continuaHoy": true,
    "punto": {
      "lon": -64.18, "lat": -31.42,
      "procedencia": "existente:<archivo>#<id>  |  georef:<id INDEC>  |  otra:<descripción verificable>",
      "clase": "referencia_contemporanea | emplazamiento_historico_aproximado | emplazamiento_verificado",
      "advertencia": "Centroide de la localidad actual; no es el solar fundacional."
    },
    "fuentes": [{ "ref": "<id existente en el repo o cita completa>", "url": "…", "localizador": "…", "lectura": "directa|parcial|indirecta|catalogo" }],
    "certeza": "alta|media|baja",
    "notas": "…"
  }],
  "jurisdicciones": [{
    "id": "<id 6S existente si existe, p. ej. E-GOB-TUC>",
    "nombre": "Gobernación del Tucumán",
    "tipo": "virreinato|gobernacion|intendencia|provincia|territorio_nacional|estado|confederacion|otro",
    "creacion": { "anio": 1563, "fecha": "1563-08-29", "acto": "Real provisión …", "fuente": "<ref>" },
    "implantacion": null,
    "reformas": [{ "anio": 1783, "descripcion": "…", "fuente": "<ref>" }],
    "fin": { "anio": 1782, "motivo": "sustitucion", "sucesores": ["<id>"], "fuente": "<ref>" },
    "dependeDe": [{ "id": "<id>", "desde": 1563, "hasta": 1776, "fuente": "<ref>" }],
    "sede": [{ "nombre": "Santiago del Estero", "desde": 1563, "hasta": 1699, "asentamiento": "<id asentamiento>", "fuente": "<ref>" }],
    "ambito": {
      "representable": "documentado | aproximado | no_representable",
      "descripcion": "Texto documental de su extensión (ciudades comprendidas, ríos, etc.)",
      "ciudadesComprendidas": ["<ids>"],
      "evidencia": "<ref + localizador>",
      "advertencia": "…"
    },
    "fuentes": [ … ], "certeza": "…", "notas": "…"
  }],
  "conexiones": [{ "tipo": "traslado|expedicion|campana|red_fundaciones|dependencia", "desde": "<id>", "hacia": "<id>", "anio": 1573,
                   "trayecto": "conocido|aproximado|esquematico", "descripcion": "…", "fuente": "<ref>" }],
  "indigenas": [{ "nombre": "…", "tipo": "referencia_prudente", "periodo": "…", "descripcion": "presencia/circulación atribuida, no frontera",
                  "fuente": "<ref>", "advertencia": "…" }],
  "vacios": [{ "periodo": "…", "que": "…", "porque": "…" }]
}
```

Para puntos nuevos de ciudades que continúan hoy en su sitio (o cerca), está admitido el centroide oficial Georef (INDEC, CC BY 4.0;
`https://apis.datos.gob.ar/georef/api/localidades?nombre=…&provincia=…`) con clase `referencia_contemporanea` y la advertencia de que no es
el solar fundacional. Para sitios abandonados o trasladados, solo un punto existente en el repo o una fuente que dé la ubicación; si no, sin punto.
