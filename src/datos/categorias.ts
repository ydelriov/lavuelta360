import type { Categoria } from './tipos';

export const CATEGORIAS: Record<Categoria, { nombre: string; desc: string }> = {
  agua: { nombre: 'Agua', desc: 'Ríos, lagunas, cascadas y humedales.' },
  ecosistemas: { nombre: 'Ecosistemas terrestres', desc: 'Páramos, bosques y paisajes naturales.' },
  cultura: { nombre: 'Cultura y patrimonio', desc: 'Arquitectura, tradiciones y lugares con historia.' },
  inteligentes: { nombre: 'Territorios inteligentes', desc: 'Ciencia, tecnología e innovación en el territorio.' },
  noche: { nombre: 'Territorios de noche', desc: 'Cielos, luces y vida nocturna de los municipios.' },
};

export const ORDEN_CATEGORIAS = Object.keys(CATEGORIAS) as Categoria[];
