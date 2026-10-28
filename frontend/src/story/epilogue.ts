/**
 * R2-C / E8-E · epílogo editorial «El recorrido continúa» (parte visual).
 *
 * Cierre del atlas, NO una escena ni un período territorial: no tiene intervalo, jurisdicción, frontera ni geometría propios, y no hereda el estado de
 * ninguna escena. Su identificador es el que E3 ya registra como `sin_estado`, de modo que no se duplica ninguna entrada.
 * Su fecha (2026) es la del cierre del recorrido y no reubica ni modifica los acontecimientos de 2026 de la escena `malvinas-10`.
 *
 * El TEXTO del epílogo no está en el código: vive en `data/epilogo/epilogo.json` y es una unidad aprobable (E8-I). Aquí solo hay identificadores y
 * rótulos de la interfaz, para que el código distribuido nunca contenga un texto no aprobado.
 */
export { EPILOGUE_ID, EPILOGUE_YEAR } from '../domain/epilogue';
export const EPILOGUE_HASH = '#epilogo';

/** Lo que dice la leyenda del mapa mientras se lee el epílogo (sobre el mapa solo hay referencia actual). */
export const EPILOGUE_LEGEND = { strong: 'Epílogo editorial:', long: ' no dibuja jurisdicciones, fronteras ni cortes de ninguna época', short: ' sin jurisdicciones ni fronteras' };
