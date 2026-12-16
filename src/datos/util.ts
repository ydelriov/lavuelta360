import type { Estado, Foto, Momento } from './tipos';

/** Base del sitio (/). */
export const BASE = import.meta.env.BASE_URL;
/** Fotos y videos ya preparados para la web (public/medios/). */
export const MEDIOS = `${BASE}medios/`;
/** Datos de las fotos y del mapa (public/datos/). */
export const DATOS = `${BASE}datos/`;
/** Logos (public/logos/). */
export const LOGOS = `${BASE}logos/`;

export const urlFoto = (f: Foto, ancho: 800 | 1200 | 2000) => `${MEDIOS}fotos/${f.img}-${ancho}.jpg`;
export const urlMedio = (ruta: string) => MEDIOS + ruta;
export const urlFicha = (f: Foto) => `${BASE}lugar/${f.id}`;

/** Antes de la premiación, las ganadoras se muestran como finalistas. */
export const estadoVisible = (f: Foto, momento: Momento): Estado =>
  momento === 'antes' && f.estado === 'ganadora' ? 'finalista' : f.estado;

export const textoPuesto = (n: number | null) => (n === 2 ? '2.º puesto' : `${n}.er puesto`);

export const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const slug = (s: string) => sinTildes(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

declare global {
  interface Window { dataLayer?: Record<string, unknown>[] }
}
/** Medición: en producción, estos eventos van a GA4 por Google Tag Manager. */
export function medir(evento: string, params: Record<string, unknown> = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: evento, ...params });
}

export function leer(clave: string): string | null {
  try { return sessionStorage.getItem(clave); } catch { return null; }
}
export function guardar(clave: string, valor: string) {
  try { sessionStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ }
}
