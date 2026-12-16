import { useMemo, useState } from 'react';
import { ORDEN_CATEGORIAS } from '../datos/categorias';
import { EtiquetaCategoria } from './Piezas';
import { useDatos } from '../datos/contexto';
import { medir, textoPuesto, urlFoto } from '../datos/util';

/** Foto a pantalla completa: el primer puesto de cada categoría, solo con las flechas. */
export function Hero() {
  const { fotos, muni } = useDatos();
  const lista = useMemo(() => ORDEN_CATEGORIAS
    .map(k => fotos.find(f => f.categoria === k && f.puesto === 1))
    .filter((f): f is NonNullable<typeof f> => !!f), [fotos]);
  const [i, setI] = useState(0);
  const f = lista[i];
  if (!f) return null;
  const m = muni[f.municipio];
  const mover = (d: number) => setI((i + d + lista.length) % lista.length);

  return (
    <>
      <section className="hero-foto" aria-roledescription="carrusel" aria-label="Fotos ganadoras destacadas">
        <div className={`foto-img${f.pano ? ' pano' : ''}`} id="hero-foto" role="img" aria-label={`Foto 360° de ${f.titulo}, ${m.nombre}. Foto: ${f.autor}`}>
          <img src={urlFoto(f, 2000)} alt="" />
        </div>
        <div className="hero-texto">
          <div className="contenedor">
            <div>
              <p className="hero-etiquetas" aria-live="polite">
                <span className="distintivo hero-puesto">{textoPuesto(1)}</span>
                <EtiquetaCategoria cat={f.categoria} />
              </p>
              <h1 id="hero-titulo">{f.titulo}</h1>
              <p className="foto-de" aria-live="polite">{m.nombre} · <b>Foto: {f.autor}</b></p>
            </div>
            <div className="hero-controles">
              <button className="flecha" type="button" aria-label="Foto anterior" onClick={() => mover(-1)}>←</button>
              <span className="contador">{i + 1} / {lista.length}</span>
              <button className="flecha" type="button" aria-label="Foto siguiente" onClick={() => mover(1)}>→</button>
              <a className="boton" href="#mapa" onClick={() => medir('clic_explora_mapa')}>Explora el mapa</a>
              <a className="enlace" href="#galeria">Ver todas las fotos</a>
            </div>
          </div>
        </div>
      </section>
      <div className="tira" aria-label="El concurso en cifras">
        <div className="contenedor">
          <span><b>116</b>municipios</span><span><b>5</b>categorías</span>
          <span><b>{fotos.filter(x => x.estado !== 'seleccionada').length}</b>finalistas</span>
          <span><b>{fotos.filter(x => x.estado === 'ganadora').length}</b>ganadoras</span>
        </div>
      </div>
    </>
  );
}
