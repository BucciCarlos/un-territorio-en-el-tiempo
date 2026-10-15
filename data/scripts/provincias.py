"""Códigos de provincia (convención INDEC) usados por el dataset de CONICET.

Según las notas del autor, PROV_COD refiere a las PROVINCIAS ACTUALES: es una etiqueta de ubicación
moderna, no la jurisdicción de época. El código 99 aparece en 1869 («Patagonia resto») y en el campo
TERR1947 (Zona Militar de Comodoro Rivadavia); no corresponde a una provincia actual.

La tabla se verificó por muestreo de nombres de departamentos en cada código (ver VALIDACION.md).
"""

PROV_NOMBRE_ACTUAL = {
    "02": "Ciudad Autónoma de Buenos Aires",
    "06": "Buenos Aires",
    "10": "Catamarca",
    "14": "Córdoba",
    "18": "Corrientes",
    "22": "Chaco",
    "26": "Chubut",
    "30": "Entre Ríos",
    "34": "Formosa",
    "38": "Jujuy",
    "42": "La Pampa",
    "46": "La Rioja",
    "50": "Mendoza",
    "54": "Misiones",
    "58": "Neuquén",
    "62": "Río Negro",
    "66": "Salta",
    "70": "San Juan",
    "74": "San Luis",
    "78": "Santa Cruz",
    "82": "Santa Fe",
    "86": "Santiago del Estero",
    "90": "Tucumán",
    "94": "Tierra del Fuego, Antártida e Islas del Atlántico Sur",
}
PROV_99_NOTA = "Código 99 del dataset: sin provincia actual asignada (convención del autor)."
