import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Datos, Foto, Momento, Municipio } from './tipos';
import { DATOS, guardar } from './util';

const ContextoDatos = createContext<Datos | null>(null);
const ContextoMomento = createContext<{ momento: Momento; setMomento: (m: Momento) => void }>({ momento: 'despues', setMomento: () => {} });

/** Carga finalistas, municipios y el SVG del mapa una sola vez para todo el sitio. */
export function ProveedorDatos({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [momento, setMomentoEstado] = useState<Momento>('despues') // tras la premiación (14 dic. 2026);

  useEffect(() => {
    Promise.all([
      fetch(`${DATOS}finalistas.json`).then(r => r.json()),
      fetch(`${DATOS}municipios.json`).then(r => r.json()),
      fetch(`${DATOS}cundinamarca.svg`).then(r => r.text()),
    ]).then(([f, m, svg]: [{ fotos: Foto[] }, { viewBox: Datos['viewBox']; municipios: Municipio[] }, string]) => {
      const muni: Record<string, Municipio> = {};
      m.municipios.forEach(x => { muni[x.cod] = x; });
      setDatos({ fotos: f.fotos, muni, viewBox: m.viewBox, svg });
    }).catch(() => setError(true));
  }, []);

  const setMomento = (m: Momento) => { setMomentoEstado(m); guardar('maqueta-momento', m); };

  if (error) return <p className="cargando">No se pudieron cargar las fotografías. Recarga la página.</p>;
  if (!datos) return <p className="cargando" aria-live="polite">Cargando las fotografías…</p>;
  return (
    <ContextoDatos.Provider value={datos}>
      <ContextoMomento.Provider value={{ momento, setMomento }}>{children}</ContextoMomento.Provider>
    </ContextoDatos.Provider>
  );
}

export function useDatos(): Datos {
  const d = useContext(ContextoDatos);
  if (!d) throw new Error('useDatos fuera de ProveedorDatos');
  return d;
}
export const useMomento = () => useContext(ContextoMomento);
