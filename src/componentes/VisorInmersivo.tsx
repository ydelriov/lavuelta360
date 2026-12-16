import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDatos, useMomento } from '../datos/contexto';
import type { Foto } from '../datos/tipos';
import { estadoVisible, medir } from '../datos/util';
import { Distintivo, EtiquetaCategoria } from './Piezas';
import { Relato } from './Relato';
import { Visor360 } from './Visor360';

interface Props { lista: Foto[]; pos: number; onMover: (pos: number) => void; onCerrar: () => void; onVerMapa: (cod: string) => void }

/** Visor 360° a pantalla completa: recorre las fotos del bloque donde se pulsó, con el video del autor. */
export function VisorInmersivo({ lista, pos, onMover, onCerrar, onVerMapa }: Props) {
  const { muni } = useDatos();
  const { momento } = useMomento();
  const caja = useRef<HTMLDivElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  const f = lista[pos], m = muni[f.municipio];
  const mover = (d: number) => onMover((pos + d + lista.length) % lista.length);

  useEffect(() => { medir('abrir_visor', { foto_id: f.id, origen: 'inmersivo' }); }, [f.id]);
  useEffect(() => {
    cerrar.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const enCampo = (e.target as HTMLElement).closest('input');
      if (e.key === 'Escape') { e.preventDefault(); onCerrar(); }
      else if (e.key === 'ArrowLeft' && !enCampo) mover(-1);
      else if (e.key === 'ArrowRight' && !enCampo) mover(1);
      else if (e.key === 'Tab' && caja.current) { // foco atrapado dentro del visor
        const foco = [...caja.current.querySelectorAll<HTMLElement>('button, a[href], video')].filter(x => x.offsetParent !== null);
        if (!foco.length) return;
        if (e.shiftKey && document.activeElement === foco[0]) { e.preventDefault(); foco[foco.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === foco[foco.length - 1]) { e.preventDefault(); foco[0].focus(); }
      }
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  });

  return (
    <div className="inmersivo" ref={caja} role="dialog" aria-modal="true" aria-labelledby="inm-titulo">
      <div className="inmersivo-cabeza">
        <span className="contador">{pos + 1} / {lista.length}</span>
        <button ref={cerrar} className="cerrar" type="button" onClick={onCerrar}>Cerrar <span className="oculto">visor</span></button>
      </div>
      <div className="inmersivo-escena">
        <button className="flecha ant" type="button" aria-label="Foto anterior" onClick={() => mover(-1)}>←</button>
        <div id="inm-visor"><Visor360 key={f.id} foto={f} clase="visor-inm" /></div>
        <button className="flecha sig" type="button" aria-label="Foto siguiente" onClick={() => mover(1)}>→</button>
      </div>
      <div className="inmersivo-info">
        <div>
          <div className="fila"><EtiquetaCategoria cat={f.categoria} /> <Distintivo foto={f} /></div>
          <p className="ficha-titulo" id="inm-titulo" style={{ marginTop: 8 }}>{f.titulo}</p>
          <p className="meta">{m.nombre}{m.provincia ? ` · Provincia ${m.provincia}` : ''} · Foto: {f.autor}</p>
          <p className="acciones-inm">
            <Link className="enlace" to={`/lugar/${f.id}`} onClick={() => medir('clic_ver_ficha', { foto_id: f.id })}>Ver ficha completa</Link>
            <a className="enlace" href="#mapa" onClick={e => { e.preventDefault(); onVerMapa(f.municipio); }}>Ver en el mapa</a>
          </p>
        </div>
        <div>{estadoVisible(f, momento) !== 'seleccionada' && <Relato key={f.id} foto={f} />}</div>
      </div>
    </div>
  );
}
