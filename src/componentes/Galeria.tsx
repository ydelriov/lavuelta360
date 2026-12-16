import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIAS, ORDEN_CATEGORIAS } from '../datos/categorias';
import { useDatos, useMomento } from '../datos/contexto';
import type { Categoria, Estado, Foto } from '../datos/tipos';
import { estadoVisible, medir, sinTildes, slug } from '../datos/util';
import { FotoTarjeta } from './Piezas';

export interface Filtros { q: string; categoria: Categoria | ''; municipio: string; estado: Estado | '' }
export const FILTROS_VACIOS: Filtros = { q: '', categoria: '', municipio: '', estado: '' };

/** Filtros leídos de la URL (?categoria=agua&municipio=soacha…). */
export function filtrosDeUrl(busqueda: string): Filtros {
  const p = new URLSearchParams(busqueda);
  return { q: p.get('q') || '', categoria: (p.get('categoria') || '') as Categoria | '', municipio: p.get('municipio') || '', estado: (p.get('estado') || '') as Estado | '' };
}

const POR_PAGINA = 20;
const ORDEN: Record<Estado, number> = { ganadora: 0, finalista: 1, seleccionada: 2 };

/** Mosaico de todas las fotos con buscador y filtros; los filtros quedan en la URL. */
export function Galeria({ filtros, setFiltros, onAbrir }: { filtros: Filtros; setFiltros: (f: Filtros) => void; onAbrir: (f: Foto, el: HTMLElement, lista: Foto[]) => void }) {
  const { fotos, muni } = useDatos();
  const { momento } = useMomento();
  const [pagina, setPagina] = useState(1);
  const espera = useRef<number>();

  const municipios = useMemo(() => [...new Set(fotos.map(f => f.municipio))].map(c => muni[c])
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), [fotos, muni]);

  const lista = useMemo(() => {
    const q = sinTildes(filtros.q.trim());
    return fotos.filter(f =>
      (!filtros.categoria || f.categoria === filtros.categoria) &&
      (!filtros.municipio || slug(muni[f.municipio].nombre) === filtros.municipio) &&
      (!filtros.estado || estadoVisible(f, momento) === filtros.estado) &&
      (!q || sinTildes(`${f.titulo} ${muni[f.municipio].nombre} ${f.autor}`).includes(q)))
      .sort((a, b) => ORDEN[estadoVisible(a, momento)] - ORDEN[estadoVisible(b, momento)]);
  }, [fotos, muni, filtros, momento]);
  useEffect(() => setPagina(1), [filtros]);

  const cambiar = (campo: keyof Filtros, valor: string) => {
    setFiltros({ ...filtros, [campo]: valor });
    window.clearTimeout(espera.current);
    espera.current = window.setTimeout(() => medir('filtro_galeria', { campo, valor }), campo === 'q' ? 250 : 0);
  };
  const visibles = lista.slice(0, pagina * POR_PAGINA);
  const hayFiltros = !!(filtros.q || filtros.categoria || filtros.municipio || filtros.estado);

  return (
    <section className="seccion" id="galeria" aria-labelledby="titulo-galeria">
      <div className="contenedor">
        <h2 id="titulo-galeria">Todas las fotos</h2>
        <form className="filtros filtros-b" id="filtros" role="search" onSubmit={e => e.preventDefault()}>
          <label className="campo campo-buscar">Buscar
            <input type="search" value={filtros.q} placeholder="Lugar, municipio o autor" autoComplete="off" onChange={e => cambiar('q', e.target.value)} />
          </label>
          <label className="campo">Categoría
            <select value={filtros.categoria} onChange={e => cambiar('categoria', e.target.value)}>
              <option value="">Todas</option>
              {ORDEN_CATEGORIAS.map(k => <option key={k} value={k}>{CATEGORIAS[k].nombre}</option>)}
            </select>
          </label>
          <label className="campo">Municipio
            <select value={filtros.municipio} onChange={e => cambiar('municipio', e.target.value)}>
              <option value="">Todos</option>
              {municipios.map(m => <option key={m.cod} value={slug(m.nombre)}>{m.nombre}</option>)}
            </select>
          </label>
          <label className="campo">Estado
            <select value={filtros.estado} onChange={e => cambiar('estado', e.target.value)}>
              <option value="">Todos</option>
              {/* Antes de la premiación no existe el estado «Ganadoras». */}
              <option value="ganadora" disabled={momento === 'antes'}>Ganadoras</option>
              <option value="finalista">Finalistas</option>
            </select>
          </label>
        </form>
        <div className="resultado">
          <p id="galeria-conteo" aria-live="polite">{lista.length} {lista.length === 1 ? 'fotografía' : 'fotografías'}</p>
          {hayFiltros && <button type="button" onClick={() => setFiltros(FILTROS_VACIOS)}>Limpiar filtros</button>}
        </div>
        <div className="mosaico" id="galeria-rejilla">
          {visibles.length ? visibles.map((f, i) => (
            <FotoTarjeta key={f.id} foto={f} clase={i % 10 === 0 ? 'grande' : i % 10 === 6 ? 'ancha' : ''} onAbrir={(x, el) => onAbrir(x, el, visibles)} />
          )) : <p className="vacio">No hay fotografías con estos filtros. Prueba con otra categoría o municipio.</p>}
        </div>
        {visibles.length < lista.length && <div className="mas"><button type="button" onClick={() => setPagina(pagina + 1)}>Ver más fotos</button></div>}
      </div>
    </section>
  );
}
