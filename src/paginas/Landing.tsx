import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Concurso } from '../componentes/Concurso';
import { Encabezado, Pie } from '../componentes/Encabezado';
import { Galeria, filtrosDeUrl, FILTROS_VACIOS, type Filtros } from '../componentes/Galeria';
import { Hero } from '../componentes/Hero';
import { finalistasDe, Mapa, top3, type Seleccion } from '../componentes/Mapa';
import { VisorInmersivo } from '../componentes/VisorInmersivo';
import { useDatos, useMomento } from '../datos/contexto';
import type { Categoria, Foto } from '../datos/tipos';
import { medir, slug } from '../datos/util';

export function Landing() {
  const { fotos, muni } = useDatos();
  const { momento } = useMomento();
  const location = useLocation();

  // Municipio con más finalistas (de una categoría o de todas).
  const masFinalistas = useCallback((cat: Categoria | '') => {
    const cuenta: Record<string, number> = {};
    fotos.filter(f => f.estado !== 'seleccionada' && (!cat || f.categoria === cat)).forEach(f => { cuenta[f.municipio] = (cuenta[f.municipio] || 0) + 1; });
    return Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a] || muni[a].nombre.localeCompare(muni[b].nombre, 'es'))[0];
  }, [fotos, muni]);

  // ---------- Mapa ----------
  const [cat, setCat] = useState<Categoria | ''>('');
  const [seleccion, setSeleccion] = useState<Seleccion>(() => {
    const c = masFinalistas(''); return c ? { tipo: 'muni', cod: c } : { tipo: 'vacio' };
  });
  const aplicarFiltro = useCallback((c: Categoria | '', actual: Seleccion) => {
    // Después de la premiación, cada categoría muestra su top 3 junto al mapa.
    if (c && momento === 'despues' && top3(fotos, c).length) { medir('ver_top3', { categoria: c }); return { tipo: 'top3', cat: c } as Seleccion; }
    const sirve = actual.tipo === 'muni' && finalistasDe(fotos, actual.cod, c).length > 0;
    const cod = sirve ? (actual as { cod: string }).cod : masFinalistas(c);
    return cod ? { tipo: 'muni', cod } as Seleccion : { tipo: 'vacio' } as Seleccion;
  }, [fotos, momento, masFinalistas]);
  const filtrar = (c: Categoria | '') => { setCat(c); medir('filtro_mapa', { categoria: c || 'todas' }); setSeleccion(s => aplicarFiltro(c, s)); };
  const primerMomento = useRef(true);
  useEffect(() => { // al cambiar el momento, el filtro del mapa se vuelve a aplicar
    if (primerMomento.current) { primerMomento.current = false; return; }
    setSeleccion(s => aplicarFiltro(cat, s));
  }, [momento]); // eslint-disable-line react-hooks/exhaustive-deps
  const elegirMunicipio = (cod: string) => { setSeleccion({ tipo: 'muni', cod, porUsuario: true }); medir('elegir_municipio', { municipio: muni[cod].nombre }); };

  // ---------- Galería (filtros en la URL) ----------
  const [filtros, setFiltros] = useState<Filtros>(() => filtrosDeUrl(location.search));
  const primerFiltro = useRef(true);
  useEffect(() => {
    if (primerFiltro.current) { primerFiltro.current = false; return; }
    const p = new URLSearchParams();
    if (filtros.q.trim()) p.set('q', filtros.q.trim());
    if (filtros.categoria) p.set('categoria', filtros.categoria);
    if (filtros.municipio) p.set('municipio', filtros.municipio);
    if (filtros.estado) p.set('estado', filtros.estado);
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${p.toString() ? `?${p}` : ''}#galeria`);
  }, [filtros]);
  const verEnGaleria = (f: { categoria?: Categoria; municipio?: string }) =>
    setFiltros({ ...FILTROS_VACIOS, categoria: f.categoria || '', municipio: f.municipio ? slug(muni[f.municipio].nombre) : '' });

  // ---------- Visor inmersivo ----------
  const [visor, setVisor] = useState<{ lista: Foto[]; pos: number } | null>(null);
  const origen = useRef<HTMLElement | null>(null);
  const abrir = (f: Foto, el: HTMLElement, lista: Foto[]) => { origen.current = el; setVisor({ lista, pos: lista.findIndex(x => x.id === f.id) }); };
  const cerrar = () => { setVisor(null); origen.current?.focus(); };
  const verEnMapa = (cod: string) => {
    origen.current = null; setVisor(null);
    setCat(''); // sin filtro, para que se vean todas las fotos del municipio
    setSeleccion({ tipo: 'muni', cod });
    requestAnimationFrame(() => {
      document.getElementById('mapa')?.scrollIntoView();
      document.querySelector<HTMLElement>(`.pin[data-cod="${cod}"]`)?.focus({ preventScroll: true });
    });
  };

  // Al llegar con un ancla (#galeria, #mapa…), se baja hasta esa sección.
  useEffect(() => {
    const id = location.hash.slice(1) || (Object.values(filtros).some(Boolean) ? 'galeria' : '');
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.title = 'La vuelta a Cundinamarca 360°'; }, []);

  return (
    <>
      <Encabezado enLanding />
      <main id="inicio">
        <Hero />
        <Mapa cat={cat} seleccion={seleccion} onFiltrar={filtrar} onElegirMunicipio={elegirMunicipio} onAbrir={abrir} onVerEnGaleria={verEnGaleria} />
        <Galeria filtros={filtros} setFiltros={setFiltros} onAbrir={abrir} />
        <Concurso />
      </main>
      <Pie />
      {visor && <VisorInmersivo lista={visor.lista} pos={visor.pos} onMover={pos => setVisor({ ...visor, pos })} onCerrar={cerrar} onVerMapa={verEnMapa} />}
    </>
  );
}
