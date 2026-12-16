import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Encabezado, Pie } from '../componentes/Encabezado';
import { Distintivo, EtiquetaCategoria, Tarjeta } from '../componentes/Piezas';
import { Relato } from '../componentes/Relato';
import { Visor360 } from '../componentes/Visor360';
import { CATEGORIAS } from '../datos/categorias';
import { useDatos, useMomento } from '../datos/contexto';
import { BASE, estadoVisible, medir, textoPuesto } from '../datos/util';

/** Ficha de una fotografía: una URL por lugar (/lugar/<id>). */
export function Ficha() {
  const { id } = useParams();
  const { fotos, muni } = useDatos();
  const { momento } = useMomento();
  const [copiado, setCopiado] = useState('');
  const f = fotos.find(x => x.id === id);

  useEffect(() => {
    if (f) document.title = `${f.titulo}, ${muni[f.municipio].nombre} · La vuelta a Cundinamarca 360°`;
    window.scrollTo(0, 0); setCopiado('');
  }, [f, muni]);
  if (!f) return <Navigate to="/" replace />;

  const m = muni[f.municipio], e = estadoVisible(f, momento);
  const relacionadas = fotos.filter(x => x.id !== f.id && (x.municipio === f.municipio || x.categoria === f.categoria))
    .sort((a, b) => Number(b.municipio === f.municipio) - Number(a.municipio === f.municipio)).slice(0, 4);
  const url = window.location.href;
  const copiar = async () => {
    try { await navigator.clipboard.writeText(url); setCopiado('Enlace copiado.'); } catch { setCopiado(url); }
    medir('compartir', { red: 'copiar', foto_id: f.id });
  };
  const red = (nombre: string) => () => medir('compartir', { red: nombre, foto_id: f.id });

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
          <div className="ficha-cuerpo">
            <div>
              <div className="fila"><EtiquetaCategoria cat={f.categoria} /> <Distintivo foto={f} /></div>
              <h1>{f.titulo}</h1>
              <p className="meta">{m.nombre}{m.provincia ? ` · Provincia ${m.provincia}` : ''} · Cundinamarca</p>
              <dl className="datos">
                <dt>Autor</dt><dd>{f.autor}</dd>
                <dt>Municipio</dt><dd>{m.nombre}</dd>
                {m.provincia && <><dt>Provincia</dt><dd>{m.provincia}</dd></>}
                <dt>Categoría</dt><dd>{CATEGORIAS[f.categoria].nombre}</dd>
                <dt>Estado</dt><dd>{e === 'ganadora' ? `Ganadora · ${textoPuesto(f.puesto)}` : e === 'finalista' ? 'Finalista' : 'Seleccionada'}</dd>
              </dl>
              {e !== 'seleccionada' && (
                <>
                  <h2 className="titulo-3" style={{ fontSize: 20, fontWeight: 600, margin: '24px 0 12px' }}>El autor cuenta su lugar</h2>
                  <Relato key={f.id} foto={f} conTitulo={false} />
                </>
              )}
            </div>
            <aside className="compartir" aria-labelledby="titulo-compartir">
              <h2 id="titulo-compartir">Compartir</h2>
              <button type="button" onClick={copiar}>Copiar enlace</button>
              <a href={`https://wa.me/?text=${encodeURIComponent(`${f.titulo} ${url}`)}`} target="_blank" rel="noopener" onClick={red('whatsapp')}>WhatsApp</a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener" onClick={red('facebook')}>Facebook</a>
              <a href={`https://x.com/intent/post?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener" onClick={red('x')}>X</a>
              <p className="meta" aria-live="polite">{copiado}</p>
            </aside>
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

