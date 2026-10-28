import { render, screen, within, waitFor, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App, defaultPeriodId } from '../src/App';
import { prepareForD3 } from '../src/map/prepare';
import { makePath, makeProjection } from '../src/map/projection';
import { controlledFetch, diskFetch, loadRealData, readCensusGeo } from './helpers';

const BASE = 'http://test.local/data/';
beforeEach(() => window.history.replaceState(null, '', '#'));
const renderReal = (hash = '#p=corte-1869', fetchImpl = diskFetch()) => { window.history.replaceState(null, '', hash); return render(<App dataBase={BASE} fetchImpl={fetchImpl} />); };
const shapes = () => document.querySelectorAll('.shape--census');
const ready = async (n = 291) => waitFor(() => expect(shapes()).toHaveLength(n), { timeout: 8000 });
const go = async (id: string) => { fireEvent.click(screen.getByTestId('rail-' + id)); };
const details = async () => { fireEvent.click(screen.getByTestId('census-details')); return screen.findByRole('list', { name: /unidades censales del corte/i }); };
const data = loadRealData();

describe('una sola aplicación, mapa y cronología', () => {
  it('abre portada, enlace histórico o estación censal sin un visor complementario', async () => {
    expect(defaultPeriodId(data)).toBe('corte-1869');
    const first = renderReal(''); expect(await screen.findByTestId('cover')).toBeInTheDocument(); first.unmount();
    const second = renderReal('#h=s08'); expect(await screen.findByTestId('hud')).toHaveAttribute('data-scene-id','s08'); second.unmount();
    renderReal('#p=corte-1914'); await ready(454); expect(screen.getByTestId('census-hud')).toHaveTextContent('1914');
  }, 20000); // tres montajes completos con datos reales: ~2 s solo, 4,7–5,5 s con los 53 archivos en paralelo (E13-TC); el límite por defecto (5 s) era la frontera de la carga, no un defecto
  it('incorpora diez censos y treinta escenas a una única cronología', async () => {
    renderReal(); await ready(); const rail = screen.getByRole('radiogroup');
    expect(within(rail).getAllByRole('radio')).toHaveLength(65); // 54 escenas + 10 censos + el epílogo
    expect(rail.querySelectorAll('[data-entry-kind=epilogue]')).toHaveLength(1);
    expect(rail.querySelectorAll('[data-entry-kind=census]')).toHaveLength(10);
    expect(document.querySelectorAll('[aria-roledescription="mapa interactivo"]')).toHaveLength(1);
  });
  it('historia → censo → censo → historia preserva el mismo SVG y descarta unidades incompatibles', async () => {
    renderReal('#h=s08'); const svg = await screen.findByTestId('story-svg');
    await go('corte-1869'); await ready(); expect(screen.getByTestId('story-svg')).toBe(svg);
    fireEvent.click(document.querySelector('[data-unit-id="1869-99000"]')!); expect(screen.getByTestId('selected-shape')).toBeInTheDocument();
    await go('corte-1914'); await ready(454); expect(screen.queryByTestId('selected-shape')).toBeNull(); expect(screen.getByTestId('story-svg')).toBe(svg);
    await go('s08'); expect(shapes()).toHaveLength(0); expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id','s08'); expect(screen.getByTestId('story-svg')).toBe(svg);
  });
  it('el año de la URL cambia con la cronología y popstate recupera la selección', async () => {
    renderReal(); await ready(); await go('corte-1895'); await ready(424); expect(location.hash).toBe('#p=corte-1895');
    act(() => { history.replaceState(null,'','#h=s08'); window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id','s08'); expect(shapes()).toHaveLength(0);
  });
  it('enlaces antiguos y recargas resuelven sólo estaciones existentes', async () => {
    renderReal('#p=precolonial'); await ready(); expect(screen.getByTestId('census-hud')).toHaveTextContent('1869');
  });
  it('las flechas de la regla navegan por historia y censos sin una segunda regla', async () => {
    const user = userEvent.setup(); renderReal(); await ready(); const radio = screen.getByTestId('rail-corte-1869'); radio.focus();
    await user.keyboard('{ArrowRight}'); expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id','s14');
    expect(location.hash).toBe('#h=s14'); expect(screen.getByTestId('rail-s14')).toHaveFocus();
  });
});

describe('datos censales en el visor compartido', () => {
  it('sólo carga el contexto y el corte solicitado', async () => {
    const net=controlledFetch(); renderReal('#p=corte-1914',net.fn); await ready(454);
    expect(net.calls.filter((c) => c.endsWith('.geojson')).sort()).toEqual(['geo/censos/1914.geojson','geo/censos/2010.geojson']) // corte solicitado + contorno contemporáneo de referencia (2010); nunca otro corte;
  });
  it('carga los diez cortes con el número exacto de unidades, sin acumular capas', async () => {
    renderReal(); await ready(); let total=0;
    for (const cut of data.census!.cortes) { await go(cut.periodId); await ready(cut.entities); total+=cut.entities; expect(document.querySelectorAll('[data-testid=census-layer]')).toHaveLength(1); }
    expect(total).toBe(4770);
  }, 60000);
  it('cada trazado es la geometría de su unidad, con la proyección común', async () => {
    renderReal('#p=corte-1914'); await ready(454); const path=makePath(makeProjection(800,600,24));
    const fc=prepareForD3(readCensusGeo(1914)); const byId=new Map(fc.features.map((f)=>[String(f.properties!.id),path(f)]));
    for(const el of shapes()) expect(el.getAttribute('d')).toBe(byId.get(el.getAttribute('data-unit-id')!));
  });
  it('expresa todas las advertencias esenciales y la licencia del corte', async () => {
    renderReal(); await ready(); await details();
    const warnings=screen.getAllByTestId('census-warnings')[0]!;
    for (const w of ['RECONSTRUCCION_RETROSPECTIVA','ESTADISTICA_NO_JURISDICCION','NO_CONTROL_EFECTIVO','NO_TERRITORIO_INDIGENA','NO_FRONTERA_DE_EPOCA','SIMPLIFICACION_WEB']) expect(warnings.querySelector(`[data-warning="${w}"]`)).not.toBeNull();
    expect(screen.getByTestId('map-attribution')).toHaveTextContent(/Rodríguez.*CC BY 2.5 AR/);
    expect(data.layers.find((l)=>l.id==='division-censal-1869')!.dataStatus).toBe('pending_validation');
  });
  it('conserva unidades insulares y declara excluidas sin inventar Montecarlo', async () => {
    renderReal('#p=corte-1947'); await ready(482); await details();
    expect(document.querySelector('[data-marco=insular_o_antartico]')).not.toBeNull();
    expect(screen.getAllByTestId('excluded-units')[0]).toHaveTextContent(/Montecarlo/);
    expect(readCensusGeo(1947).features.some((f)=>f.properties!.nombre==='Montecarlo')).toBe(false);
  });
  it('7T-D: el mapa no dibuja la malla censal: sin casilla ni selector de color, y las unidades siguen consultables por corte', async () => {
    renderReal(); await ready();
    expect(screen.queryByLabelText('Atributo censal')).toBeNull();
    expect(screen.queryByLabelText('Mostrar divisiones estadísticas')).toBeNull();
    // en reposo ninguna unidad tiene relleno ni trazo: las áreas siguen en el DOM solo como puntos de consulta
    for (const el of shapes()) { const st = (el as SVGElement).style; expect(st.fill).toBe('transparent'); expect(st.stroke).toBe('none'); }
    await details(); expect(screen.getByTestId('census-no-mesh')).toHaveTextContent(/no dibuja las divisiones internas/);
    await go('corte-1914'); await ready(454);
    expect(screen.getByTestId('drawer')).toHaveTextContent(/1914/);
  });
  it('7T-D: señalar una unidad la muestra solo mientras se la señala, y las fuentes y la referencia actual siguen independientes', async () => {
    renderReal(); await ready();
    const unit = shapes()[0] as SVGElement;
    fireEvent.pointerMove(unit);
    expect(unit.style.stroke).not.toBe('none');
    fireEvent.pointerLeave(screen.getByTestId('census-layer'));
    expect(unit.style.stroke).toBe('none');
    expect(location.hash).toBe('#p=corte-1869');
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked','false');
    expect(screen.getByTestId('legend-census')).toBeInTheDocument();
  });
  it('los límites actuales empiezan apagados y son independientes del censo', async () => {
    const user=userEvent.setup(); renderReal(); await ready(); const paths=[...shapes()].map((p)=>p.getAttribute('d'));
    expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked','false');
    await waitFor(()=>expect(screen.getByTestId('toggle-limites')).toBeEnabled()); await user.click(screen.getByTestId('toggle-limites'));
    expect(screen.getByTestId('census-provinces')).toBeInTheDocument(); expect([...shapes()].map((p)=>p.getAttribute('d'))).toEqual(paths);
    await go('s16'); expect(screen.getByTestId('toggle-limites')).toHaveAttribute('aria-checked','true'); expect(shapes()).toHaveLength(0);
  });
});

describe('selección, filtros, ficha y exploración', () => {
  it('seleccionar una unidad resalta exactamente su geometría y alterna la selección', async () => {
    renderReal(); await ready(); const target=document.querySelector('[data-unit-id="1869-99000"]')!;
    fireEvent.click(target); expect(screen.getByTestId('selected-shape').getAttribute('d')).toBe(target.getAttribute('d'));
    fireEvent.click(target); expect(screen.queryByTestId('selected-shape')).toBeNull();
  });
  it('la ficha sólo muestra campos reales y advierte IDs no estables y ausencia de superficies', async () => {
    renderReal(); await ready(); fireEvent.click(document.querySelector('[data-unit-id="1869-99000"]')!);
    fireEvent.click(screen.getByRole('button',{name:/Ver ficha de la unidad/}));
    const card=await screen.findByTestId('unit-card'); expect(card).toHaveTextContent('Patagonia resto'); expect(card).toHaveTextContent(/código 99.*convención del autor/);
    expect(card).toHaveTextContent(/no es estable entre cortes/); expect(card).toHaveTextContent(/No se muestran superficies/);
    expect(card).toHaveTextContent('Departamentos_1869.shp');
  });
  it('Malvinas 1869 conserva código derivado y reservas de administración', async () => {
    const user=userEvent.setup(); renderReal(); await ready(); await details(); await user.type(screen.getByLabelText(/Buscar por nombre/),'malvinas');
    const item=document.querySelector('.unit-list__item')!; fireEvent.click(item); const card=screen.getByTestId('unit-card');
    expect(card).toHaveTextContent('Sin código en la fuente'); expect(card.querySelector('[data-flag=id_derivado]')).not.toBeNull(); expect(card).toHaveTextContent(/No indica administración efectiva/);
  });
  it('busca sin acentos, filtra por provincia actual y selecciona desde una lista accesible', async () => {
    const user=userEvent.setup(); renderReal('#p=corte-1914'); await ready(454); await details();
    await user.type(screen.getByLabelText(/Buscar por nombre/),'graneros'); expect(screen.getByTestId('units-count')).toHaveTextContent('2 de 454');
    await user.selectOptions(screen.getByLabelText('Provincia actual'),'14'); expect(screen.getByTestId('units-count')).toHaveTextContent('0 de 454');
    await user.selectOptions(screen.getByLabelText('Provincia actual'),'90'); expect(screen.getByTestId('units-count')).toHaveTextContent('2 de 454');
    const item=document.querySelector('.unit-list__item') as HTMLButtonElement; item.focus(); await user.keyboard('{Enter}'); expect(screen.getByTestId('selected-shape')).toBeInTheDocument();
  });
  it('Escape en el SVG limpia selección y la lista no hereda filtros de otro corte', async () => {
    renderReal(); await ready(); fireEvent.click(document.querySelector('[data-unit-id="1869-99000"]')!);
    fireEvent.keyDown(screen.getByTestId('story-svg'),{key:'Escape'}); expect(screen.queryByTestId('selected-shape')).toBeNull();
    await details(); fireEvent.change(screen.getByLabelText(/Buscar por nombre/),{target:{value:'patagonia'}});
    await go('corte-1914'); await ready(454); expect(screen.getByLabelText(/Buscar por nombre/)).toHaveValue('');
  });
  it('la exploración libre retira el HUD y vuelve al mismo censo y SVG', async () => {
    const user=userEvent.setup(); renderReal(); await ready(); const svg=screen.getByTestId('story-svg');
    await user.click(screen.getByTestId('guided-toggle')); expect(screen.getByTestId('story')).toHaveAttribute('data-exploring','true');
    await user.click(screen.getByTestId('guided-toggle')); expect(screen.getByTestId('census-hud')).toHaveTextContent('1869'); expect(screen.getByTestId('story-svg')).toBe(svg);
  });
});

describe('red, errores y contenido sin geometría', () => {
  it('1895 retrasada no reemplaza 1914 y no se usa la geometría previa como relleno', async () => {
    const net=controlledFetch(); net.hold('geo/censos/1895.geojson'); renderReal('#p=corte-1895',net.fn); await screen.findByTestId('map-loading');
    await go('corte-1914'); await ready(454); act(()=>net.release('geo/censos/1895.geojson')); await ready(454);
    expect(location.hash).toBe('#p=corte-1914'); expect(document.querySelector('[data-layer-id="division-censal-1895"]')).toBeNull();
  });
  it('error de carga permite reintento sin desmontar mapa ni cambiar la fecha', async () => {
    const net=controlledFetch(); net.fail('geo/censos/1895.geojson'); renderReal('#p=corte-1895',net.fn);
    const error=await screen.findByTestId('map-error'); net.unfail('geo/censos/1895.geojson'); const svg=screen.getByTestId('story-svg');
    fireEvent.click(within(error).getByRole('button',{name:'Reintentar'})); await ready(424); expect(screen.getByTestId('story-svg')).toBe(svg); expect(location.hash).toBe('#p=corte-1895');
  });
  it('en 1816 y 1853 no representa censo ni frontera histórica inventada', async () => {
    renderReal('#h=s08'); await screen.findByTestId('hud'); expect(shapes()).toHaveLength(0); expect(screen.getByTestId('legend-historical')).toHaveTextContent(/sin geometría verificada/);
    await go('s11'); expect(shapes()).toHaveLength(0); expect(document.querySelector('[data-category=administrative_jurisdiction]')).toBeNull();
  });
});
