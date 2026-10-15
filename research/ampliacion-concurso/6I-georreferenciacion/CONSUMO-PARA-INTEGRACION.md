# Consumo de 6I después de 6H

Propuesta de contrato, sin modificaciones al frontend ni contacto con quien realiza 6H. **No activa nada en producción.**

## Archivos y correspondencias

1. Leer `escenas-geograficas.json`. Sus 30 IDs coinciden exactamente con las 20 escenas maestras y diez subescenas de `6G/cronologia-maestra.json`.
2. Resolver `localizacionPrincipal` o `localizacionesCandidatas` contra `Feature.id` de `localizaciones-verificadas.geojson`. Las coordenadas usan `[longitud, latitud]`.
3. Para un evento específico, consultar `coberturaEventos` por `paquete:id`. El ancla de una escena no se hereda automáticamente a todos sus eventos. `origen` identifica archivo y JSONPointer originales.
4. Consultar `fuentes.csv` por `fuenteCoordenadas` y por las fuentes históricas del evento. IDs como `6C:S04` y `6F:S04` son referencias distintas. `heredada_no_reconsultada` no significa nueva consulta completa.
5. Mantener los tres gates de publicación en falso y las revisiones pendientes. La decisión humana del CSV está vacía: una propuesta de decisión no es una aprobación.

## Cuatro clases y uso de cámara

| Clase | Significado | Tratamiento candidato |
|---|---|---|
| `emplazamiento_comprobado` | Identidad del sitio histórico respaldada por fuente patrimonial; coordenada representativa de edificio/parque actual | Acercamiento al sitio, con su método y límites; no marcador de firma, salón, plaza original o batalla |
| `referencia_contextual` | Ciudad, pueblo, ruina o bahía actual para orientación | Mostrar siempre «referencia actual/contextual»; no presentar como coordenada exacta del acontecimiento |
| `region_aproximada` | Punto de referencia regional del proveedor, sin extensión histórica reconstruida | Encuadre amplio; ningún polígono, frontera, ocupación ni posición militar |
| `sin_respaldo` | No hay destino principal asignado | `centro=null`; mantener encuadre o panel documental. Consultar el motivo: puede no requerirse vuelo |

La clase principal cuenta solo el ancla de cámara. La escena s03 tiene un sitio comprobado para Santa Fe, pero El Barco sigue sin ubicación; s08 tiene sede comprobada del Congreso, pero no una ruta del cruce. No presentar esas escenas como georreferenciaciones exhaustivas.

`camara.modo` distingue vuelo, mantenimiento, pausa documental y encuadre conjunto. `zoomOrientativoDiseno` es una propuesta de interfaz; no una medición ni certificación de precisión. `errorMetros=null` significa desconocido. El generador no fija un error numérico para fuentes que no lo publican.

`encuadreConjuntoIds` contiene puntos para que una implementación futura ajuste la cámara al conjunto. El rectángulo de visualización que calcule el visor no puede publicarse como geometría territorial. Cambiar de punto no dibuja rutas. Respetar movimiento reducido y las pausas de las escenas diplomáticas y humanas.

## Condiciones que deben conservarse

- Todos los puntos tienen `marcadorDeAcontecimientoPermitido=false`. Un punto candidato de cámara puede orientar sin señalar un acto exacto.
- En Malvinas conservar el aviso de controversia y administración; no mezclar Georgias, Sandwich y Antártida con la provincia nominal o con una sola administración local.
- No usar Darwin pueblo como cementerio, ni el punto de Stanley como desembarco/alturas, ni una ciudad moderna como fundación trasladada.
- El sitio de Sancti Spíritu está respaldado en área legal, pero sus coordenadas POSGAR94 se retienen fuera del GeoJSON WGS84. La cámara candidata usa Gaboto contextual. No copiar sus números originales al visor sin resolver referencia y transformación.
- Dos puntos proceden de OSM y mantienen ODbL 1.0. Georef y GeoNames mantienen CC BY 4.0 y atribuciones por componente. No aplicar automáticamente una licencia uniforme a toda la base.
- El consumo futuro debe comprobar las huellas de `insumos.sha256.json`. Un cambio legítimo de 6G exige revisar correspondencias; no restaurar ni reescribir la fase ajena.

Los eventos 5H se identifican desde su catálogo original y se mantienen en el plano de investigación. Este contrato no reemplaza el envoltorio de revisión de 6B ni el contrato de presentación que resulte de 6H.
