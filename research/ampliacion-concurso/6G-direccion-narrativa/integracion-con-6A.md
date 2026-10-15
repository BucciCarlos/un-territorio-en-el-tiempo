# Contrato de integración con 6A

Este contrato sirve para una interfaz futura de cámara narrativa. Es compatible conceptualmente con 5D y el sobre de revisión de 6B; **no afirma que 6A haya terminado ni impone cambios al frontend actual**. Las decisiones se pueden implementar cuando exista el código y su API reales.

## Fuentes de verdad

- `cronologia-maestra.json` define orden editorial propuesto, capítulos, referencias a registros y niveles de escena.
- Los paquetes 6C–6F y sus catálogos son fuente de hechos, reservas y licencias. Este archivo no los reemplaza.
- El contrato 5D (`EditorialEvent`, `GrandPeriod`, `CartographicRelation`) gobierna la presentación vigente. No cambiar su tipo para acomodar campos de investigación.
- 6B define el sobre de revisión, gates de publicación y capas separadas de eventos.
- Las geometrías 5G/6B y los cortes censales conservan sus contratos propios. Coincidencia temporal no establece relación evento↔geometría.

## Envoltorio aditivo de escena

Un adaptador puede normalizar cada escena a esta forma lógica, fuera de `EditorialEvent`:

```ts
type NarrativeSceneReview = {
  id: string;
  chapterId: string;
  periodId: string;                 // gp-1 … gp-7 de 5D
  order: number;
  tier: 'central' | 'secondary' | 'optional';
  eventRefs: Array<{ package: '5H'|'6C'|'6D'|'6E'|'6F'; id: string; sourceIds: string[] }>;
  temporal: { display: string; precision: string };
  map: {
    evidence: string;
    precision: string;
    cameraIntent: string;
    cartographicRelation: { status: 'none' };
  };
  review: {
    editorial: 'pending'|'approved'|'rejected';
    historical: 'pending'|'approved'|'rejected';
    geography: 'pending'|'approved'|'not_applicable';
    rights: 'pending'|'approved'|'rejected';
    publication: 'not_approved'|'approved';
  };
};
```

El JSON 6G conserva además textos, derechos y restricciones. El adaptador debe conservar campos desconocidos en el sobre o rechazarlos con error visible; no debe eliminarlos al reducir a la forma 5D.

## Reglas de consumo

1. Traducir el período de cada acontecimiento al `grandPeriodId` existente en 5D; no crear períodos para subescenas.
2. Mantener `provisional: true`, `reviewStatus: 'en_revision'`, `validation.status: 'pending'`, `cartographicRelation: {status:'none'}` y aprobación `not_approved` para todo elemento sin decisión humana registrada. `editorial.estado = solida` en una fuente 5H significa corroboración documental y no levanta estos gates.
3. Mostrar títulos, fechas y precisión temporal desde el candidato de origen. No convertir `year`, `month`, `circa`, intervalo o fecha tradicional en un día exacto.
4. Renderizar el mapa según la evidencia de escena; sin geometría o coordenada autorizada, la cámara queda en encuadre de contexto o en ficha documental. Nunca fabricar puntos desde nombres de ciudad ni líneas desde secuencias narrativas.
5. Cargar toda cartografía como capa aparte con fecha, categoría, fuente, licencia, procedencia, incertidumbre y autorización. Etiquetar Georef como referencia contemporánea. La candidata de 1884 permanece desactivada hasta nueva decisión.
6. Conservar relación entre el hecho, cada fuente, localizador, alcance de lectura, reserva y derechos. Paráfrasis visible también necesita revisión; documentos/fotos/figuras no se copian por estar enlazados.
7. Acceso Malvinas: entrada destacada en índice y selector; cámara desde contexto continental hacia el archipiélago como cambio de escala. No mostrar banderas como respuesta, no codificar soberanía mediante color, y mantener explícitos en leyenda: reclamo argentino, administración efectiva británica, hechos históricos y controversia internacional.
8. Respetar cámara reducida, teclado, narración textual equivalente y opción de permanecer en modo libre. En Malvinas, la persona inicia la secuencia de guerra; no reproducir ataques ni explosiones.
9. `hitos-culturales` es una capa desacoplada, desactivada por defecto, excluida de los IDs del recorrido y de la cámara narrativa. Solo un cambio de preferencia explícito la muestra.
10. No alterar los paquetes originales; todo mapeo adaptado se versiona en el directorio de integración de la fase correspondiente.

## Piezas que se integrarán cuando 6A esté disponible

- Comprobar su interfaz de escena/cámara, navegación y mapa, y mapear `sceneId`, `chapterId`, paso, evento y posición de cámara sin asumir nombres de funciones aún inexistentes.
- Añadir manifiesto/índice de capítulos y adaptador desde cronología a presentación, conservando el sobre de revisión fuera del tipo 5D.
- Añadir panel de fuente y ampliación con fecha/precisión, alcance, localizador, cautela y derechos.
- Añadir estados de evidencia geográfica: `sin_evidencia`, `lugar_nombrado`, `geometria_candidata`, `geometria_aprobada`. Solo el último habilita representación de geometría; el contrato 5D seguirá usando `none` hasta que documente una relación válida.
- Añadir navegación especial de Malvinas con selección voluntaria de década/escena y cambio de encuadre desde el continente. Mantener la lista textual visible aun cuando no haya geometría utilizable.
- Añadir capa cultural separada y opt-in, con control de contexto para 1978; no insertarla en timeline principal.
- Comprobar titularidad/licencia por componente visual y añadir atribución en contexto. No descargar recursos para sortear derechos.
- Tras integrar, revisar accesibilidad, movimiento reducido, enlaces compartibles, móvil y sincronización con el modo de censos. Validar contra el contrato real de 6A en una rama/directorio autorizado por una fase futura.

## Adaptaciones que no se hacen desde 6G

Este paquete no escribe en `frontend/`, `data/`, 6A ni 5D/5H/6B, no crea campos nuevos dentro de `EditorialEvent`, no introduce áreas históricas, no cambia `publicable=false` y no importa registros candidatos de forma automática.
