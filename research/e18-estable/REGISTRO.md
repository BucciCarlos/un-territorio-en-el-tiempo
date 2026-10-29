# Registro recuperable E18

- Carpeta canónica: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-escritorio-05`.
- Rama: `integracion-7-i2`.
- Padre del commit de consolidación: `0b2f96b9f139f5fc8d7d04ae6de9f0ca63e9a0c6`.
- Etiqueta local anotada: `e18-estable-20261029`.
- Commit exacto y árbol: resolver la etiqueta; la anotación registra los SHA completos después de crear el commit, evitando intentar incluir su propio hash dentro del árbol que lo determina.
- Recibo de cierre local: `.git/E18-S-20261029.json` (también `/tmp/e18-s-20261029/registro-final.json`).
- Inventario editorial: `evidencia/unidades.json`, 303 IDs y hashes, seis retenciones, cero cambios frente al cierre E18.
- Inventario de incorporación: `evidencia/candidatos-git.json`. Excluye su propio archivo para evitar autorreferencia; Git sí lo incluye y verifica.

Consulta sin alterar el árbol:

```sh
git rev-parse 'e18-estable-20261029^{commit}'
git rev-parse 'e18-estable-20261029^{tree}'
git show --no-patch e18-estable-20261029
git status --short --branch
```

Los recursos privados, `.env.local`, dependencias y respaldos externos no forman parte del commit. Para una restauración funcional también deben conservarse sus rutas/documentación; no deben copiarse al paquete público. La etiqueta protege una base de desarrollo y revisión, no una versión publicada o aprobada editorialmente.
