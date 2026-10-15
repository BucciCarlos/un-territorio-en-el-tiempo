# Contrato propuesto de selección editorial

No implementado en frontend. `seleccion-publica.propuesta.json` no contiene seleccionados ni aprobaciones. Los paquetes de investigación conservan siempre sus estados originales. La autorización de una versión final se registraría en un envoltorio separado, con identidad y alcance exactos.

## Unidades independientes

Escena; chip canónico; episodio hijo; párrafo de lectura; hito de símbolo/relato; material gráfico/audio; cultural; capa/punto cartográfico. La pertenencia a una escena o rango temporal solo propone asociación. Ningún normalizador, fallback de evento, búsqueda o enlace directo debe eludir el filtro. Evitar que el paquete público descargue íntegro el universo de revisión y solo lo oculte visualmente.

## Condiciones mínimas

Para cada unidad seleccionada, exigir:

- ID canónico, versión y SHA-256 del texto/componente exacto y referencias de evidencia.
- Revisión documental y editorial explícita, y las revisiones históricas, geográficas, jurídicas y de perspectivas indígenas que requiera la unidad.
- Derechos por componente, atribuciones y restricciones adjuntos.
- Autor responsable, fecha y autorización expresa de publicación para esa versión.
- Ausencia de bloqueo vigente; las exclusiones de 6L no se levantan mediante un cambio de flag.
- Toda dependencia visible debe tener decisión propia. Si falta, omitir ese componente del paquete público y resolver también sus accesos por URL, menús y exportación.

Las fuentes pueden mantenerse en el registro de investigación aunque una obra no sea reproducible. El guard debe distinguir `referencia`, `enlace`, `cita`, `parafrasis`, `reproduccion` y `transformacion_cartografica`; prohibir una geometría restringida por procedencia/licencia/uso, no por borrar el nombre de la fuente en una advertencia. ANIDA se conserva identificada internamente.

## Invariantes demostrables

1. Sin selección ni decisión humana: ningún ID se exporta a una versión pública.
2. Aprobación de padre no aprueba hijos/chips/lecturas.
3. Hash distinto invalida la decisión de esa versión.
4. Agregado por fecha no se incorpora por ese motivo.
5. «Corroborado», PASS y propuesta A no son autorización.
6. s13 y demás exclusiones siguen denegadas mientras exista su bloqueo específico.

`scripts/validar_6l.py` incluye una función demostrativa de rechazo por defecto y casos negativos en memoria. No es un sistema de aprobación ni reemplaza el trabajo de una fase de integración autorizada.
