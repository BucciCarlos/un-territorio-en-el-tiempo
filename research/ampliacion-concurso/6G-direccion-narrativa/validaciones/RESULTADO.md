# Validaciones reproducibles 6G — resultado

**Fecha:** 2026-10-15. Comandos ejecutados desde la raíz del repositorio. Los validadores de paquetes originales se ejecutaron en modo lectura; no se regeneró ningún paquete ni se modificaron las fases anteriores.

| Comando | Resultado observado | Alcance |
|---|---|---|
| `python3 -I research/ampliacion-concurso/6G-direccion-narrativa/generar_storyboard.py` | PASS; 20 escenas principales + 10 subescenas Malvinas | Genera `storyboard.md` exclusivamente desde `cronologia-maestra.json`. |
| `python3 -I research/ampliacion-concurso/6G-direccion-narrativa/validar_6g.py` | PASS; referencias, 20 escenas, 10 pasos 6E, 131 filas, conteos 23/48/51/9, gates no aprobados, capa cultural apagada | Valida estructura y trazabilidad a IDs de paquetes. No prueba hechos, paráfrasis, derechos ni interfaz. |
| `bash research/ampliacion-concurso/6C-origenes-colonias/verificacion.sh` | PASS; 23 eventos, 22 fuentes, 0 puntos no respaldados, 0 publicables | Contrato/estado de 6C. |
| `python3 -I research/ampliacion-concurso/6D-conflictos-territorio/scripts/validate_6d.py` | PASS; 48 eventos, 20 expansiones de batalla, 84 fuentes, 0 localizaciones verificadas, publicación no elegible | Contrato, fuentes, hashes y localización vacía. |
| `python3 -I research/ampliacion-concurso/6E-malvinas/scripts/validar.py` | PASS; 51 eventos, 9 puntos, 41 fuentes, 3 recursos, 0 publicables, pruebas negativas PASS | Contrato, integridad y hashes; no demuestra exactitud histórica/geodésica ni autorización humana. |
| `python3 -I research/ampliacion-concurso/6F-simbolos-cultura/validaciones/validar_paquete.py` | PASS; 9 eventos, 31 fuentes, 3 símbolos, 0 coordenadas, 0 publicables; capa inactiva | Contrato y gates de 6F. |

Repetición mínima de 6G:

```sh
python3 -I research/ampliacion-concurso/6G-direccion-narrativa/generar_storyboard.py
python3 -I research/ampliacion-concurso/6G-direccion-narrativa/validar_6g.py
```

Los PASS son estructurales y de referencias. La revisión histórica especializada, indígena cuando aplique, jurídica, geográfica y de derechos sigue pendiente; no hay aprobación automática ni autorización de publicación.
