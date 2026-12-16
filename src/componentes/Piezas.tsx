import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIAS } from '../datos/categorias';
import { useDatos, useMomento } from '../datos/contexto';
import type { Categoria, Foto } from '../datos/tipos';
import { estadoVisible, medir, textoPuesto, urlFicha, urlFoto } from '../datos/util';

export function EtiquetaCategoria({ cat }: { cat: Categoria }) {
  return <span className="etiqueta-cat" data-cat={cat}>{CATEGORIAS[cat].nombre}</span>;
}

/** Ganadora (amarillo con franja tricolor) o finalista (azul). */
export function Distintivo({ foto }: { foto: Foto }) {
  const { momento } = useMomento();
  const e = estadoVisible(foto, momento);
  if (e === 'ganadora') return <span className="distintivo">{textoPuesto(foto.puesto)}</span>;
  if (e === 'finalista') return <span className="distintivo finalista">Finalista</span>;
  return null;
}

/** Imagen de una foto con etiqueta de categoría arriba a la izquierda e indicador 360° a la derecha. */
export function FotoImg({ foto, grande = false }: { foto: Foto; grande?: boolean }) {
  const ancho = grande ? 1200 : 800;
  return (
    <div className="foto-img">
      <img
        src={urlFoto(foto, ancho)}
        srcSet={`${urlFoto(foto, 800)} 800w, ${urlFoto(foto, 1200)} 1200w`}
        sizes="(max-width: 767px) 100vw, 50vw"
        alt="" loading="lazy" decoding="async" width={ancho} height={Math.round(ancho * 2 / 3)}
      />
      <EtiquetaCategoria cat={foto.categoria} />
      <span className="b360">360°</span>
    </div>
  );
}

/** Foto con pie (crédito siempre visible). Un clic normal abre el visor inmersivo; con Ctrl o en otra pestaña abre la ficha. */
export function FotoTarjeta({ foto, clase = '', onAbrir }: { foto: Foto; clase?: string; onAbrir: (f: Foto, el: HTMLElement) => void }) {
  const { muni } = useDatos();
  const clic = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onAbrir(foto, e.currentTarget);
  };
  return (
    <a className={`foto ${clase}`} href={urlFicha(foto)} data-foto={foto.id} onClick={clic}>
      <Distintivo foto={foto} />
      <FotoImg foto={foto} grande={/grande|ancha/.test(clase)} />
      <span className="pie-foto"><b>{foto.titulo}</b>{muni[foto.municipio].nombre} · {CATEGORIAS[foto.categoria].nombre} · Foto: {foto.autor}</span>
    </a>
  );
}

/** Tarjeta que lleva a la ficha (fotos relacionadas). */
export function Tarjeta({ foto }: { foto: Foto }) {
  const { muni } = useDatos();
  return (
    <Link className="tarjeta" to={`/lugar/${foto.id}`} onClick={() => medir('clic_tarjeta', { foto_id: foto.id })}>
      <Distintivo foto={foto} />
      <FotoImg foto={foto} />
      <h3>{foto.titulo}</h3>
      <p className="meta">{muni[foto.municipio].nombre} · {CATEGORIAS[foto.categoria].nombre}<br />Foto: {foto.autor}</p>
    </Link>
  );
}
