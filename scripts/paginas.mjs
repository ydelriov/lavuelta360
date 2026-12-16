// Se ejecuta al final de `npm run build`. Crea en dist/ una página por lugar (/lugar/<id>/) y la de créditos,
// cada una con su título, descripción e imagen para compartir. Así esas direcciones funcionan en cualquier
// servidor sin configurar nada, y al compartir un lugar en redes se ve su foto y su nombre.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(raiz, 'dist');
const base = readFileSync(join(dist, 'index.html'), 'utf8');
const { fotos } = JSON.parse(readFileSync(join(raiz, 'public', 'datos', 'finalistas.json'), 'utf8'));
const { municipios } = JSON.parse(readFileSync(join(raiz, 'public', 'datos', 'municipios.json'), 'utf8'));
const muni = Object.fromEntries(municipios.map(m => [m.cod, m]));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function pagina(ruta, titulo, descripcion, imagen) {
  let h = base.replace(/<title>[^<]*<\/title>/, `<title>${esc(titulo)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(descripcion)}">`);
  if (imagen) h = h.replace('</head>', `<meta property="og:title" content="${esc(titulo)}">\n<meta property="og:description" content="${esc(descripcion)}">\n<meta property="og:image" content="${imagen}">\n</head>`);
  mkdirSync(join(dist, ruta), { recursive: true });
  writeFileSync(join(dist, ruta, 'index.html'), h);
}

for (const f of fotos) {
  const m = muni[f.municipio];
  pagina(`lugar/${f.id}`, `${f.titulo}, ${m.nombre} · La vuelta a Cundinamarca 360°`,
    `${f.titulo}, en ${m.nombre} (Cundinamarca). Fotografía 360° de ${f.autor}, ${f.puesto ? `${f.puesto}.º puesto` : 'finalista'} de la convocatoria La vuelta a Cundinamarca en 360 grados.`,
    `/medios/fotos/${f.img}-1200.jpg`);
}
pagina('creditos', 'Créditos de las imágenes · La vuelta a Cundinamarca 360°', 'Créditos de las fotografías del micrositio La vuelta a Cundinamarca 360°.');
console.log(`páginas: ${fotos.length} lugares + créditos`);
