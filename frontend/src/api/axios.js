import axios from "axios";

// La URL de la API se resuelve en tiempo de build.
//
// En desarrollo (npm run dev) Vite reenvia /api, /sanctum y /storage al
// backend en http://127.0.0.1:8000. Asi el frontend usa rutas relativas y
// funciona igual desde localhost o desde el telefono en la red local.
//
// En produccion el frontend y la API se sirven bajo el mismo dominio
// (https://getbela.syrexsoftware.com). Ahi la URL tambien debe ser RELATIVA:
// las rutas del codigo ya incluyen el prefijo /api (por ejemplo
// api.get("/api/services")), asi que un baseURL con /api produciria
// /api/api/services.
//
// Con la base vacia, axios resuelve contra el dominio actual y la ruta
// relativa ya incluye /api. Esto ademas elimina el problema de CORS y de
// las cookies de terceros.
//
// Se define con VITE_API_URL al compilar. En produccion se deja SIN
// DEFINIR (o vacio).
const API_URL = import.meta.env.VITE_API_URL ?? "";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("getbela_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
