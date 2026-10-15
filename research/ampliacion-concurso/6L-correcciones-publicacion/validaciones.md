# Validaciones reproducibles de 6L

Desde la raíz del repositorio, Python 3 y biblioteca estándar, sin red:

```sh
python3 -B research/ampliacion-concurso/6L-correcciones-publicacion/scripts/validar_6l.py
python3 -B research/ampliacion-concurso/6L-correcciones-publicacion/scripts/probar_rechazos.py
```

El validador escribe solo `6L/validacion.json`. Comprueba **19 controles** de integridad, cobertura de treinta escenas, 106 chips, muestra de 62, 189 unidades, 56 propuestas, diez reconstrucciones y control de identidades bibliográficas, estados pendientes, referencias internas y atribución de procedencia cartográfica. Las **18 pruebas negativas** mutan datos en memoria, sin tocar frontend ni investigaciones.

No prueban verdad histórica, exactitud geodésica, autoría creativa, permisos, autenticidad de una futura firma humana ni compatibilidad jurídica de la cesión. La función de selección es una demostración del contrato de denegación por defecto; no está implementada en 6J y no constituye un sistema de autenticación/aprobación.

## Reconstrucción y deriva

`preparar.py` materializa CSV/JSON a partir del dictamen explícito del auditor y de los insumos de solo lectura. No consulta red. Vuelve a fijar sus insumos al ejecutarse: **primero validar los hashes existentes**, investigar cualquier deriva y no regenerar para ocultarla. Los documentos narrativos y `control-bibliografico.json` conservan el cotejo editorial focalizado; no se fabrican de nuevo desde reglas de sintaxis ni se promete que las URLs seguirán accesibles.

`sellar.py` conserva las huellas de insumos y actualiza solamente `entrega.sha256.json`; usarlo tras cambios autorizados en 6L. El manifiesto excluye su propia huella y la salida variable del validador. No ejecutar constructores ni pruebas de frontend para reproducir esta auditoría.

El CSV de delimitación es idéntico al propuesto en 6K; metadatos nuevos de S04/S10/S11 y referencias internas se registran separados. Conservar la discrepancia de S04: un PASS no demuestra que fuera la obra efectivamente leída en 6C.
