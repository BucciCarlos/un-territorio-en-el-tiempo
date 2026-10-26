import { CATEGORY_LABEL, CATEGORY_ORDER, CERTAINTY_LABEL, type AttributionDoc, type AttributionProps } from '../domain/jurisdictions';

const REL_LABEL: Record<string, string> = { constitutiva: 'establece el estatus', acredita: 'acredita el estatus en este censo', marco: 'marco general', posterior: 'posterior al censo (contexto)' };

function NormLine({ doc, n }: { doc: AttributionDoc; n: AttributionProps['normas'][number] }) {
  const norm = doc.normas[n.ref]!;
  const read = norm.textoOficialLeido ? 'texto oficial leído' : norm.fichaOficialLeida ? 'solo la ficha oficial' : 'sin comprobar en fuente oficial';
  return (
    <li>
      {norm.url_oficial ? <a href={norm.url_oficial} target="_blank" rel="noopener noreferrer">{norm.titulo}</a> : norm.titulo}
      {' '}<span className="sx-attrpanel__meta">({REL_LABEL[n.relacion] ?? n.relacion}; {read}{n.localizador ? `; ${n.localizador}` : ''})</span>
      {norm.fechaDetalle && <span className="sx-attrpanel__meta"> {norm.fechaDetalle}</span>}
    </li>
  );
}

function Group({ doc, p }: { doc: AttributionDoc; p: AttributionProps }) {
  return (
    <details className="sx-attrpanel__group" data-testid={`attr-group-${p.fila}`} data-cat={p.categoria}>
      <summary>
        <span className="sx-attrpanel__name">{p.nombre}</span>
        <span className="sx-attrpanel__chip" data-cat={p.categoria}>{CATEGORY_LABEL[p.categoria]}</span>
        <span className="sx-attrpanel__cert" data-level={p.certeza}>Condición: certeza {CERTAINTY_LABEL[p.certeza]}</span>
        {p.etiqueta && <span className="sx-attrpanel__tag">{p.etiqueta}</span>}
      </summary>
      <div className="sx-attrpanel__body">
        {p.detalle && <p>{p.detalle}.</p>}
        <dl className="sx-attrpanel__dims">
          <dt>Existencia</dt><dd>certeza {CERTAINTY_LABEL[p.certezaExistencia]}</dd>
          <dt>Condición administrativa</dt><dd>certeza {CERTAINTY_LABEL[p.certeza]}</dd>
          <dt>Límites geográficos</dt><dd>certeza {CERTAINTY_LABEL[p.certezaLimites]} (reconstrucción retrospectiva)</dd>
          <dt>Control efectivo</dt><dd>no se representa</dd>
        </dl>
        {p.normas.length > 0 ? <><h4>Fundamento</h4><ul>{p.normas.map((n) => <NormLine key={n.ref + n.relacion} doc={doc} n={n} />)}</ul></> : <p>Sin norma ni documento que lo establezca.</p>}
        {(p.limitaciones.length > 0 || p.avisos.length > 0) && <><h4>Limitaciones</h4><ul>{p.limitaciones.map((l) => <li key={l}>{doc.limitaciones[l]}</li>)}{p.avisos.map((a) => <li key={a}>{a}</li>)}</ul></>}
        <p className="sx-attrpanel__meta">{p.unidades} {p.unidades === 1 ? 'unidad estadística' : 'unidades estadísticas'} · {p.areaKm2.toLocaleString('es-AR')} km² (aprox., sobre la reconstrucción)</p>
      </div>
    </details>
  );
}

/** Atribución administrativa del corte: qué se afirma, con qué evidencia y con qué límites. Lenguaje para el visitante; sin mensajes internos. */
export function AttributionPanel({ doc, selectedUnitId, referencia = null }: { doc: AttributionDoc; selectedUnitId: string | null; /** Fecha consultada cuando el corte se usa solo como referencia condicionada (no es el corte de esa fecha). */ referencia?: string | null }) {
  const groups = [...doc.features].map((f) => f.properties).sort((a, b) => CATEGORY_ORDER.indexOf(a.categoria) - CATEGORY_ORDER.indexOf(b.categoria) || a.nombre.localeCompare(b.nombre, 'es'));
  const own = selectedUnitId ? groups.find((g) => g.unidadIds.includes(selectedUnitId)) : null;
  const when = doc.censo.desde === doc.censo.hasta ? doc.censo.desde : `${doc.censo.desde} a ${doc.censo.hasta}`;
  return (
    <section className="sx-attrpanel" data-testid="attribution-panel" aria-labelledby="sx-attr-title">
      <h3 id="sx-attr-title">{referencia ? `Referencia del censo de ${doc.corte} para la fecha consultada (${referencia})` : `Atribución administrativa en ${doc.corte}`}</h3>
      <p className="sx-attrpanel__lead" data-testid="attribution-warning">{doc.warning}</p>
      {referencia && <p data-testid="attribution-referencia">Esta es la reconstrucción del censo de {doc.corte}, usada como referencia porque ninguna reconstrucción corresponde exactamente a la fecha consultada. No es una geometría de esa fecha.</p>}
      <p>Cada color agrupa unidades estadísticas del corte según el estatus que las normas indicadas permiten atribuirles {doc.censo.fechaVerificada ? `en la fecha del censo (${when})` : `hacia el año del censo (${doc.corte}; ${doc.censo.nota ?? 'fecha no verificada'})`}. Los límites interiores siguen las unidades reconstruidas y el contorno exterior es el actual: ninguno es una frontera política acreditada de la época. No se representa control efectivo del territorio.</p>
      {own && <p className="sx-attrpanel__own" data-testid="unit-attribution">La unidad seleccionada integra «{own.nombre}» ({CATEGORY_LABEL[own.categoria].toLowerCase()}).</p>}
      <details className="sx-attrpanel__how">
        <summary>Cómo leer la certeza</summary>
        <ul>{Object.entries(doc.dimensiones).map(([k, v]) => <li key={k}><strong>{k[0]!.toUpperCase() + k.slice(1)}:</strong> {v}</li>)}</ul>
        <ul>{Object.entries(doc.certezas).map(([k, v]) => <li key={k}><strong>{CERTAINTY_LABEL[k as keyof typeof CERTAINTY_LABEL]}:</strong> {v}</li>)}</ul>
      </details>
      <div className="sx-attrpanel__list">{groups.map((p) => <Group key={p.id} doc={doc} p={p} />)}</div>
      <p className="sx-attrpanel__meta">{doc.attribution}</p>
    </section>
  );
}
