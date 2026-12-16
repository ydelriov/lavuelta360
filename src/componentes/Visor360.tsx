import { useEffect, useRef, useState } from 'react';
import type { Foto } from '../datos/tipos';
import { urlFoto } from '../datos/util';

const PANNELLUM = 'https://cdnjs.cloudflare.com/ajax/libs/pannellum/2.5.6/';
interface Visor { destroy(): void; on(evento: string, fn: () => void): void }
declare global { interface Window { pannellum?: { viewer(el: HTMLElement, cfg: Record<string, unknown>): Visor } } }

let carga: Promise<void> | null = null;
/** Carga Pannellum solo cuando aparece el primer visor. */
function cargarPannellum(): Promise<void> {
  if (!carga) {
    carga = new Promise((ok, mal) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = PANNELLUM + 'pannellum.css';
      document.head.appendChild(css);
      const js = document.createElement('script');
      js.src = PANNELLUM + 'pannellum.js'; js.onload = () => ok(); js.onerror = () => { carga = null; mal(); };
      document.head.appendChild(js);
    });
  }
  return carga;
}

/** Visor 360° con el crédito del autor siempre visible. Foto 2:1 en 360° completo; panorámica ancha en 360° horizontal; foto normal como panorámica parcial. */
export function Visor360({ foto, clase = '' }: { foto: Foto; clase?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const [listo, setListo] = useState(false);
  const [tocado, setTocado] = useState(false);

  useEffect(() => {
    let visor: Visor | null = null, vivo = true;
    setListo(false); setTocado(false);
    cargarPannellum().then(() => {
      if (!vivo || !lienzo.current || !caja.current || !window.pannellum) return;
      const el = caja.current;
      // En visores altos (móvil) se cierra el campo de visión para que no aparezcan bordes vacíos.
      const campo = Math.max(30, Math.min(80, Math.round(68 * el.clientWidth / Math.max(1, el.clientHeight))));
      const prop = foto.proporcion || 0;
      const comun = { type: 'equirectangular', panorama: urlFoto(foto, 2000), autoLoad: true, compass: false, showZoomCtrl: true };
      let cfg: Record<string, unknown>;
      if (foto.pano) cfg = { ...comun, hfov: 100, keyboardZoom: true };
      else if (prop >= 1.8) {
        const vaov = Math.round(360 / prop);
        cfg = { ...comun, haov: 360, vaov, hfov: Math.min(100, campo * 1.25), minPitch: -vaov / 2, maxPitch: vaov / 2, avoidShowingBackground: true };
      } else cfg = { ...comun, haov: 120, vaov: 80, hfov: campo, minHfov: Math.min(30, campo), maxHfov: campo, minPitch: -40, maxPitch: 40, avoidShowingBackground: true };
      visor = window.pannellum.viewer(lienzo.current, cfg);
      visor.on('load', () => vivo && setListo(true));
      visor.on('mousedown', () => vivo && setTocado(true));
    }).catch(() => { /* sin visor: queda la foto fija */ });
    return () => { vivo = false; if (visor) visor.destroy(); };
  }, [foto]);

  return (
    <div ref={caja} className={`visor-360 ${clase}`} role="region" aria-label={`Visor de ${foto.titulo}. Arrastra o usa las flechas del teclado para mirar alrededor`}>
      {!listo && <img className="poster" src={urlFoto(foto, 1200)} alt={foto.titulo} />}
      <div className="pano" ref={lienzo} />
      {!tocado && <span className="pista" aria-hidden="true">{foto.pano ? 'Arrastra para mirar en 360°' : 'Arrastra para recorrer la foto'}</span>}
      <span className="vcr">Foto: {foto.autor}{foto.licencia ? ` · ${foto.licencia}` : ''}</span>
    </div>
  );
}
