import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        biografia: resolve(__dirname, 'biografia.html'),
        anecdota: resolve(__dirname, 'anecdota.html'),
        blog: resolve(__dirname, 'blog.html'),
        articulo: resolve(__dirname, 'articulo.html'),
        discografia: resolve(__dirname, 'discografia.html'),
        disco: resolve(__dirname, 'disco.html'),
        cancion: resolve(__dirname, 'cancion.html'),
        archivo: resolve(__dirname, 'archivo.html'),
        curiosidades: resolve(__dirname, 'curiosidades.html'),
        curiosidad: resolve(__dirname, 'curiosidad.html'),
        galeria: resolve(__dirname, 'galeria.html'),
        historia: resolve(__dirname, 'historia.html'),
        contactanos: resolve(__dirname, 'contactanos.html'),
        tienda: resolve(__dirname, 'tienda.html'),
      },
    },
  },
});