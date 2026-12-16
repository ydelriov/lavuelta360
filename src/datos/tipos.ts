export type Categoria = 'agua' | 'ecosistemas' | 'cultura' | 'inteligentes' | 'noche';
export type Estado = 'ganadora' | 'finalista' | 'seleccionada';
export type Momento = 'antes' | 'despues';

/** Una fotografía del concurso (datos en public/datos/finalistas.json). */
export interface Foto {
  id: string;
  postulacion: number;
  titulo: string;
  autor: string;
  menor: boolean;
  municipio: string; // código DANE
  categoria: Categoria;
  estado: Estado;
  puesto: number | null;
  posicion?: number;
  img: string;
  pano: boolean;
  proporcion?: number | null;
  licencia?: string;
  fuente?: string;
  video?: string | null;
  video_poster?: string | null;
  subtitulos?: string | null;
}

export interface Municipio {
  cod: string;
  nombre: string;
  provincia: string | null;
  x: number;
  y: number;
}

export interface Datos {
  fotos: Foto[];
  muni: Record<string, Municipio>;
  viewBox: [number, number, number, number];
  svg: string;
}
