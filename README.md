# La vuelta a Cundinamarca 360°

Micrositio de la convocatoria «La vuelta a Cundinamarca en 360 grados» de la Gobernación de Cundinamarca, desarrollado por Maloka. Es una app de **React 18 + TypeScript + Vite**.

- `/` · Home: foto del primer puesto de cada categoría, mapa de Cundinamarca con los finalistas, galería con filtros y resumen del concurso.
- `/lugar/<id>` · Cada lugar: la foto en 360° con el video del autor.
- `/creditos` · Créditos de las imágenes.

## Requisitos

- [Node.js](https://nodejs.org) **20.19 o más reciente** (la versión LTS sirve). Compruébalo con `node --version`.

## Instalar y ver en tu computador

```bash
npm install
npm run dev
```

Abre http://localhost:5173.

## Compilar y publicar

```bash
npm run build
```

Genera la carpeta **`dist/`**: el sitio completo, listo para cualquier servidor web. Es estático (HTML, CSS, JavaScript, fotos y videos): no necesita PHP, base de datos ni Node en el servidor.

1. Sube **el contenido** de `dist/` a la carpeta pública del dominio o subdominio (`public_html`, `www`, `htdocs`…), de modo que `index.html` quede directamente ahí. Incluye el archivo oculto `.htaccess`.
2. Activa HTTPS (en cPanel, «SSL/TLS Status» → «Run AutoSSL»; en Linux, Certbot).
3. Revisa la home, una página de lugar (`/lugar/salto-del-tequendama-1002`), el visor 360°, un video y la vista en celular.

| Servidor | Qué hacer |
| --- | --- |
| Hosting con cPanel o Plesk, FTP | Subir el contenido de `dist/`. Nada más. |
| Apache | Nada más: `dist/.htaccess` ya trae la configuración. El sitio debe tener `AllowOverride All` y los módulos `rewrite` y `headers`. |
| Nginx | En el bloque `server`: `root /ruta/al/sitio;` y `location / { try_files $uri $uri/ /index.html; }` |
| Windows IIS | Nada más: `dist/web.config` ya trae la configuración (usa el módulo URL Rewrite; si no está instalado, borra el bloque `<rewrite>`). |
| Cloudflare Pages, Netlify, Vercel | Conectar el repositorio con *Build command* `npm run build` y *Output directory* `dist`, o arrastrar la carpeta `dist/`. |

**El sitio va en la raíz de un dominio o subdominio** (por ejemplo `https://lavuelta360.cundinamarca.gov.co/`), no en una subcarpeta.

Los visitantes cargan el visor 360° (Pannellum) desde `cdnjs.cloudflare.com` y la tipografía desde `fonts.googleapis.com`: si la red de la entidad filtra sitios, deben estar permitidos.

## Estructura

```
├─ src/
│  ├─ main.tsx · App.tsx   Arranque de la app y rutas
│  ├─ paginas/             Landing (home), Ficha (/lugar/<id>) y Créditos
│  ├─ componentes/         Encabezado y pie, hero, mapa, galería, visor 360°, video del autor…
│  ├─ datos/               Tipos, categorías, carga de datos y medición (GA4)
│  └─ estilos/             Colores, tipografía y estilos
├─ public/                 Se copia tal cual a dist/
│  ├─ medios/fotos/        Fotos para la web: 3 tamaños, sin metadatos ni ubicación GPS
│  ├─ medios/videos/       Videos de los autores y sus portadas
│  ├─ datos/               finalistas.json, municipios.json y el mapa (cundinamarca.svg)
│  ├─ logos/               Campaña, Gobernación e IDECUT
│  └─ .htaccess · web.config   Configuración para Apache e IIS
├─ scripts/
│  └─ paginas.mjs          Al compilar: una página por lugar, con su título e imagen para compartir
├─ index.html · package.json · vite.config.ts · tsconfig.json
└─ .nvmrc                  Versión de Node (22)
```

## Agregar o cambiar fotos y videos

Las fotos y los videos ya preparados para la web están en `public/medios/` y sus datos (autor, municipio, categoría, puesto, lugar, video) en `public/datos/finalistas.json`. Para agregar uno:

1. Pon el archivo en `public/medios/fotos/` (tres tamaños: `<id>-800.jpg`, `<id>-1200.jpg` y `<id>-2000.jpg`) o en `public/medios/videos/` (`<postulacion>.mp4` o `.mov` y su portada `<postulacion>.jpg`).
2. Actualiza su registro en `public/datos/finalistas.json` (por ejemplo, `"video": "videos/1009.mp4"`).
3. `npm run build` y publicar de nuevo.

Las fotos deben publicarse **sin metadatos EXIF ni ubicación GPS**, y los videos en H.264 (MP4 o MOV), de máximo 60 segundos. Maloka tiene la herramienta que prepara los originales automáticamente.

## Reglas del contenido

- Nunca publicar coordenadas GPS: los pines del mapa van en la cabecera del municipio y las fotos se publican sin metadatos.
- El crédito del autor siempre visible en tarjetas, fichas y visor.
- Autores menores de edad: solo nombre y municipio.

## Medición

Los eventos `filtro_mapa`, `ver_top3`, `elegir_municipio`, `abrir_visor`, `filtro_galeria`, `reproducir_video`, `video_completo`, `compartir`, `clic_tarjeta`, `clic_ver_ficha` y `clic_explora_mapa` se envían a `dataLayer`, listos para Google Analytics 4 por Google Tag Manager.
