import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/postcss' // Importa el plugin de Tailwind v4

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [tailwindcss()],
    },
  },
  server: {
    // Permite abrir el frontend desde el telefono en la misma red local.
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    // El telefono entra por http://IP_DE_LA_PC:5173 y Vite reenvia la API
    // al backend local. Asi no hay que exponer el puerto 8000 ni configurar
    // CORS para la IP del telefono.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/sanctum": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/storage": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
})