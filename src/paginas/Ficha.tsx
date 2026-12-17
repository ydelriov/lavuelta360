import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Encabezado, Pie } from '../componentes/Encabezado';
import { Distintivo, EtiquetaCategoria, Tarjeta } from '../componentes/Piezas';
import { VideoAutor } from '../componentes/Relato';
import { Visor360 } from '../componentes/Visor360';
import { useDatos, useMomento } from '../datos/contexto';
import { BASE, estadoVisible } from '../datos/util';

/** Ficha de una fotografía: una URL por lugar (/lugar/<id>). */
export function Ficha() {
  const { id } = useParams();
  const { fotos, muni } = useDatos();
  const { momento } = useMomento();
  const f = fotos.find(x => x.id === id);

  useEffect(() => {
    if (f) document.title = `${f.titulo}, ${muni[f.municipio].nombre} · La vuelta a Cundinamarca 360°`;
    window.scrollTo(0, 0);
  }, [f, muni]);
  if (!f) return <Navigate to="/" replace />;

  const m = muni[f.municipio], conVideo = estadoVisible(f, momento) !== 'seleccionada';
  const relacionadas = fotos.filter(x => x.id !== f.id && (x.municipio === f.municipio || x.categoria === f.categoria))
    .sort((a, b) => Number(b.municipio === f.municipio) - Number(a.municipio === f.municipio)).slice(0, 4);

  return (
    <>
      <Encabezado />
      <main>
        <div className="contenedor">
          <nav className="migas" aria-label="Volver">
            <a href={`${BASE}#mapa`}>← Volver al mapa</a>
            <a href={`${BASE}?categoria=${f.categoria}#galeria`}>Ver más en la galería</a>
          </nav>
        </div>
        <div className="contenedor"><Visor360 key={f.id} foto={f} clase="ficha-visor" /></div>
        <div className="contenedor">
          <div className={`ficha-cuerpo${conVideo ? ' con-video' : ''}`}>
            <div className="ficha-info">
              <div className="fila"><EtiquetaCategoria cat={f.categoria} /> <Distintivo foto={f} /></div>
              <h1>{f.titulo}</h1>
              <dl className="datos">
                <div><dt>Autor</dt><dd>{f.autor}</dd></div>
                <div><dt>Municipio</dt><dd>{m.nombre}</dd></div>
                {m.provincia && <div><dt>Provincia</dt><dd>{m.provincia}</dd></div>}
                {!conVideo && <div><dt>Estado</dt><dd>Seleccionada</dd></div>}
              </dl>
            </div>
            {conVideo && (
              <section className="ficha-video" aria-labelledby="titulo-video">
                <h2 id="titulo-video">El autor cuenta su lugar</h2>
                <VideoAutor key={f.id} foto={f} />
              </section>
            )}
          </div>
        </div>
        <section className="seccion alt" aria-labelledby="titulo-relacionadas">
          <div className="contenedor">
            <h2 id="titulo-relacionadas">Otras fotografías</h2>
            <div className="rejilla">{relacionadas.map(x => <Tarjeta key={x.id} foto={x} />)}</div>
          </div>
        </section>
      </main>
      <Pie />
    </>
  );
}

/** Dirección antigua (ficha?id=…): lleva a /lugar/<id>. */
export function NoEncontrada() {
  return <Navigate to="/" replace />;
}

