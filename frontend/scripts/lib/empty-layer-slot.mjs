/** Una ranura vacía no contiene cartografía ni datos derivados. No acredita una validación. */
export function isEmptyLayerSlot(layer) {
  return layer !== null && typeof layer === 'object'
    && layer.geometry === null
    && layer.derivation === 'none'
    && layer.dataStatus === 'no_data';
}
