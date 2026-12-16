import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIAS, ORDEN_CATEGORIAS } from '../datos/categorias';
import { useDatos, useMomento } from '../datos/contexto';
import type { Categoria, Foto } from '../datos/tipos';
import { FotoTarjeta } from './Piezas';

/** Lo que se muestra junto al mapa. */
export type Seleccion =
  | { tipo: 'top3'; cat: Categoria }
  | { tipo: 'muni'; cod: string; porUsuario?: boolean }
  | { tipo: 'vacio' };

interface Props {
  cat: Categoria | '';
  seleccion: Seleccion;
  onFiltrar: (cat: Categoria | '') => void;
  onElegirMunicipio: (cod: string) => void;
  onAbrir: (f: Foto, el: HTMLElement, lista: Foto[]) => void;
  onVerEnGaleria: (filtro: { categoria?: Categoria; municipio?: string }) => void;
}

/** Finalistas de un municipio, con o sin filtro de categoría. */
export function finalistasDe(fotos: Foto[], cod: string, cat: Categoria | '') {
  return fotos.filter(f => f.municipio === cod && f.estado !== 'seleccionada' && (!cat || f.categoria === cat));
}

/** Top 3 de una categoría, por puesto. */
export function top3(fotos: Foto[], cat: Categoria) {
  return fotos.filter(f => f.categoria === cat && f.puesto).sort((a, b) => (a.puesto || 0) - (b.puesto || 0));
}

const LEYENDA: [string, string][] = [
  ...ORDEN_CATEGORIAS.map(k => [CATEGORIAS[k].nombre, `var(--cat-${k})`] as [string, string]),
  ['Varias categorías', 'var(--azul-campana)'],
];

export function Mapa({ cat, seleccion, onFiltrar, onElegirMunicipio, onAbrir, onVerEnGaleria }: Props) {
  const { fotos, muni, viewBox, svg } = useDatos();
  const { momento } = useMomento();
  const lienzo = useRef<HTMLDivElement>(null);
  const vista = useRef<HTMLDivElement>(null);
  const [W, H] = [viewBox[2], viewBox[3]];

  // Municipios con finalistas, por nombre.
  const codigos = useMemo(() => [...new Set(fotos.filter(f => f.estado !== 'seleccionada').map(f => f.municipio))]
    .sort((a, b) => muni[a].nombre.localeCompare(muni[b].nombre, 'es')), [fotos, muni]);
  const pines = useMemo(() => codigos.map(cod => {
    const lista = finalistasDe(fotos, cod, cat);
    const cats = [...new Set(lista.map(f => f.categoria))];
    return { cod, n: lista.length, cat: cats.length === 1 ? cats[0] : 'varias' };
  }).filter(p => p.n > 0), [codigos, fotos, cat]);

  const marcados = useMemo(() => {
    if (seleccion.tipo === 'top3') return new Set(top3(fotos, seleccion.cat).map(f => f.municipio));
    if (seleccion.tipo === 'muni') return new Set([seleccion.cod]);
    return new Set<string>();
  }, [seleccion, fotos]);

  // SVG del mapa: municipios con fotos y municipios marcados.
  const svgSeguro = useMemo(() => svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" '), [svg]);
  useEffect(() => {
    const raiz = lienzo.current; if (!raiz) return;
    const conFotos = new Set(fotos.map(f => f.municipio));
    raiz.querySelectorAll<SVGPathElement>('svg path').forEach(p => {
      const cod = p.id.slice(1);
      p.classList.toggle('con-fotos', conFotos.has(cod));
      p.classList.toggle('activo', marcados.has(cod));
    });
  }, [fotos, marcados, svgSeguro]);

  // Pines vecinos que se tocan se apartan lo justo para poder pulsarlos (cada pin queda junto a su municipio).
  const [pos, setPos] = useState<Record<string, [number, number]>>({});
  useLayoutEffect(() => {
    const separar = () => {
      const raiz = lienzo.current; if (!raiz) return;
      const k = W / (raiz.clientWidth || W);
      const tam = (raiz.querySelector<HTMLElement>('.pin')?.offsetWidth || (window.innerWidth < 600 ? 24 : 30));
      const minimo = tam * 1.15 * k;
      const p = pines.map(x => [muni[x.cod].x, muni[x.cod].y] as [number, number]);
      for (let it = 0; it < 300; it++) {
        let movio = false;
        for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
          let dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1], d = Math.hypot(dx, dy);
          if (d >= minimo) continue;
          if (d < 0.01) { dx = 1; dy = 0; d = 1; }
          const e = (minimo - d) / 2 + 0.01;
          p[i][0] -= dx / d * e; p[i][1] -= dy / d * e; p[j][0] += dx / d * e; p[j][1] += dy / d * e;
          movio = true;
        }
        if (!movio) break;
      }
      const r: Record<string, [number, number]> = {};
      pines.forEach((x, i) => { r[x.cod] = p[i]; });
      setPos(r);
    };
    separar();
    let t: number | undefined;
    const alCambiar = () => { window.clearTimeout(t); t = window.setTimeout(separar, 150); };
    window.addEventListener('resize', alCambiar);
    return () => { window.removeEventListener('resize', alCambiar); window.clearTimeout(t); };
  }, [pines, muni, W]);

  // Fotos junto al mapa.
  let titulo = '', subtitulo = '', lista: Foto[] = [], enlace: { texto: string; filtro: { categoria?: Categoria; municipio?: string } } | null = null;
  if (seleccion.tipo === 'top3') {
    lista = top3(fotos, seleccion.cat);
    titulo = `Top 3 · ${CATEGORIAS[seleccion.cat].nombre}`;
    subtitulo = 'Primer, segundo y tercer puesto';
    enlace = { texto: `Ver todas las fotos de ${CATEGORIAS[seleccion.cat].nombre} en la galería`, filtro: { categoria: seleccion.cat } };
  } else if (seleccion.tipo === 'muni') {
    const m = muni[seleccion.cod];
    lista = finalistasDe(fotos, seleccion.cod, cat);
    // Después de la premiación, las ganadoras van primero (por puesto) y luego los finalistas en el orden oficial.
    if (momento === 'despues') lista = [...lista].sort((a, b) => (a.puesto || 99) - (b.puesto || 99) || (a.posicion || 99) - (b.posicion || 99));
    titulo = m.nombre;
    subtitulo = `${lista.length} ${lista.length === 1 ? 'finalista' : 'finalistas'}${m.provincia ? ` · Provincia ${m.provincia}` : ''}`;
    enlace = { texto: `Ver todas las fotos de ${m.nombre} en la galería`, filtro: { municipio: seleccion.cod } };
  }

  // En móvil, al pulsar un pin, la página baja hasta las fotos.
  useEffect(() => {
    if (seleccion.tipo !== 'muni' || !seleccion.porUsuario || !vista.current) return;
    if (window.matchMedia('(max-width: 999px)').matches) vista.current.scrollIntoView({ block: 'start' });
    vista.current.focus({ preventScroll: true });
  }, [seleccion]);

  const total = pines.reduce((s, p) => s + p.n, 0);
  return (
    <section className="seccion alt explorar" id="mapa" aria-labelledby="titulo-mapa">
      <div className="contenedor">
        <h2 id="titulo-mapa">Recorre Cundinamarca foto a foto</h2>
        <p className="entradilla">Filtra por categoría para ver su top 3, o elige un municipio en el mapa para ver las fotos que se tomaron allí.</p>
        <div className="chips" id="filtro-mapa" role="group" aria-label="Filtrar el mapa por categoría">
          {([['', 'Todas'], ...ORDEN_CATEGORIAS.map(k => [k, CATEGORIAS[k].nombre])] as [Categoria | '', string][]).map(([v, t]) => (
            <button key={v || 'todas'} type="button" className="chip" data-valor={v} aria-pressed={cat === v} onClick={() => onFiltrar(v)}>{t}</button>
          ))}
        </div>
        <div className="explorar-zona">
          <div className="mapa">
            <div className="mapa-lienzo" id="mapa-lienzo" ref={lienzo} aria-describedby="mapa-ayuda">
              <div dangerouslySetInnerHTML={{ __html: svgSeguro }} />
              {pines.map(p => {
                const [x, y] = pos[p.cod] || [muni[p.cod].x, muni[p.cod].y];
                return (
                  <button
                    key={p.cod} type="button" className="pin" data-cod={p.cod} data-cat={p.cat}
                    aria-pressed={marcados.has(p.cod)} aria-controls="vista-muni"
                    aria-label={`${muni[p.cod].nombre}, ${p.n} ${p.n === 1 ? 'finalista' : 'finalistas'}`}
                    style={{ left: `${x / W * 100}%`, top: `${y / H * 100}%` }}
                    onClick={() => onElegirMunicipio(p.cod)}
                  >{p.n}</button>
                );
              })}
            </div>
            <p className="oculto" id="mapa-ayuda">Cada pin es un botón con el nombre del municipio y el número de finalistas. Al pulsarlo, sus fotos aparecen junto al mapa. También puedes usar la lista de municipios.</p>
            <div className="mapa-leyenda">
              {LEYENDA.map(([t, c]) => <span key={t} className="ley"><i style={{ background: c }} />{t}</span>)}
            </div>
            <details className="lista-alt">
              <summary>Ver la lista de municipios</summary>
              <p className="meta">{total} finalistas en {pines.length} municipios{cat ? ` · ${CATEGORIAS[cat].nombre}` : ''}</p>
              <ul className="lista-muni">
                {pines.map(p => <li key={p.cod}><button type="button" onClick={() => onElegirMunicipio(p.cod)}>{muni[p.cod].nombre}</button> <small>({p.n})</small></li>)}
              </ul>
            </details>
          </div>
          <div className="vista-muni" id="vista-muni" ref={vista} tabIndex={-1} aria-live="polite">
            {lista.length ? (
              <>
                <div className="vista-cabeza"><h3>{titulo}</h3><p className="meta">{subtitulo}</p></div>
                <div className="vista-fotos">
                  {lista.map(f => <FotoTarjeta key={f.id} foto={f} onAbrir={(x, el) => onAbrir(x, el, lista)} />)}
                </div>
                {enlace && <a className="enlace" href="#galeria" data-cat-galeria={enlace.filtro.categoria} data-muni={enlace.filtro.municipio} onClick={() => onVerEnGaleria(enlace!.filtro)}>{enlace.texto}</a>}
              </>
            ) : (
              <div className="vista-vacia"><p>{seleccion.tipo === 'muni' ? `No hay finalistas de esta categoría en ${muni[seleccion.cod].nombre}. Elige otro municipio.` : 'Elige un municipio en el mapa para ver sus fotos.'}</p></div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
