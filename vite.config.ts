import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El micrositio vive en la raíz del dominio. Todo lo de public/ (logos, fotos, videos y datos) se copia tal cual
// a dist/, que es la carpeta que se publica. Después, scripts/paginas.mjs agrega una página por lugar.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', emptyOutDir: true },
});
