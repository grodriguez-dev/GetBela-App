import { useState } from "react";
import {
  ExternalLink,
  PlayCircle,
  Search,
  Sparkles,
  Video,
} from "lucide-react";

const YOUTUBE_PLAYLIST_URL =
  "https://www.youtube.com/playlist?list=PLUbCYf8lNUxw";

const youtubeWatchUrl = (videoId) =>
  `https://www.youtube.com/watch?v=${videoId}`;

const youtubeThumbnail = (videoId) =>
  `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

// Para agregar un video nuevo, añade su ID de YouTube, título y descripción.
const videos = [
  {
    id: "6glz75Xywz4",
    title: "Cómo entrar a Configuraciones si eres un salón de belleza",
    description:
      "Aprende a entrar a Configuraciones y deja listo tu perfil, preferencias y datos del negocio.",
    category: "Configuración",
    level: "Básico",
    gradient: "from-purple-600 via-fuchsia-500 to-pink-400",
  },
  {
    id: "32-51oS5ALU",
    title: "Cómo entrar a Configuraciones si eres estilista independiente",
    description:
      "Configura tu cuenta de estilista independiente: perfil, preferencias y datos personales.",
    category: "Configuración",
    level: "Básico",
    gradient: "from-indigo-600 via-purple-500 to-fuchsia-400",
  },
  {
    id: "gmJH6su0hSQ",
    title: "Cómo registrar a un empleado",
    description:
      "Registra al profesional que atenderá a tus clientes y déjalo listo para asignarle citas y servicios.",
    category: "Empleados",
    level: "Básico",
    gradient: "from-violet-700 via-purple-500 to-indigo-400",
  },
  {
    id: "Dpcy5KMq0wI",
    title: "Cómo registrar productos de servicio",
    description:
      "Registra los productos e insumos que usa cada servicio y mantén tu inventario al día.",
    category: "Productos",
    level: "Intermedio",
    gradient: "from-fuchsia-700 via-pink-500 to-rose-400",
  },
  {
    id: "Ot2X_CIRs9g",
    title: "Cómo crear los servicios",
    description:
      "Define cada servicio, su duración, precio y el profesional que lo realiza.",
    category: "Servicios",
    level: "Básico",
    gradient: "from-purple-800 via-violet-600 to-blue-400",
  },
  {
    id: "ehQ0JMJC094",
    title: "Cómo gestionar las citas",
    description:
      "Inicia una cita agendada, consulta sus detalles y lleva el control de tus reservas.",
    category: "Citas",
    level: "Intermedio",
    gradient: "from-rose-600 via-fuchsia-500 to-purple-400",
  },
  {
    id: "kb4dEem8r8k",
    title: "Cómo usar el Dashboard y el módulo de liquidaciones",
    description:
      "Consulta las gráficas de tu negocio y aprende dónde revisar la información clave de tu operación.",
    category: "Dashboard",
    level: "Intermedio",
    gradient: "from-fuchsia-800 via-purple-600 to-indigo-400",
  },
];

const Guide = () => {
  const [search, setSearch] = useState("");

  const filteredVideos = videos.filter((video) => {
    const term = search.trim().toLowerCase();

    return (
      term === "" ||
      video.title.toLowerCase().includes(term) ||
      video.description.toLowerCase().includes(term) ||
      video.category.toLowerCase().includes(term)
    );
  });

  return (
    <div className="w-full max-w-6xl">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-purple-900 to-fuchsia-800 p-8 md:p-10 text-white shadow-xl">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-16 left-1/3 h-56 w-56 rounded-full bg-fuchsia-400/20 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-purple-100">
            <Sparkles size={14} /> Centro de aprendizaje
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-bold leading-tight">
            Guías en video para sacar el máximo provecho a GetBela
          </h1>
          <p className="mt-3 text-sm md:text-base text-purple-100/90 leading-relaxed">
            Aprende paso a paso cómo configurar tu negocio, gestionar citas,
            organizar tu equipo y hacer crecer tu marca.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={YOUTUBE_PLAYLIST_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-purple-950 transition hover:bg-purple-50"
            >
              <Video size={18} />
              Ver playlist completa
              <ExternalLink size={14} />
            </a>
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-xs text-purple-100">
              <PlayCircle size={14} /> {videos.length} guías disponibles
            </span>
          </div>
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-purple-950">Lista de videos</h2>
          <p className="mt-1 text-sm text-gray-500">
            Selecciona una guía para verla en nuestro canal de YouTube.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar una guía..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
          />
        </div>
      </div>

      {filteredVideos.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-purple-200 bg-white p-12 text-center">
          <PlayCircle className="mx-auto text-purple-300" size={44} />
          <h3 className="mt-3 font-bold text-purple-950">
            No encontramos guías con esa búsqueda
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Prueba con otra palabra, por ejemplo “citas”, “servicios” o
            “configuración”.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredVideos.map((video) => (
            <a
              key={video.id}
              href={youtubeWatchUrl(video.id)}
              target="_blank"
              rel="noreferrer"
              className="group overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className={`relative flex aspect-video items-center justify-center overflow-hidden bg-gradient-to-br ${video.gradient}`}
              >
                <img
                  src={youtubeThumbnail(video.id)}
                  alt={video.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/5 transition group-hover:from-black/75" />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-purple-800 shadow-lg transition group-hover:scale-110">
                  <PlayCircle size={34} />
                </span>
                <span className="absolute bottom-3 right-3 rounded-md bg-black/65 px-2 py-1 text-xs font-semibold text-white">
                  YouTube
                </span>
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-purple-800">
                  {video.category}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-600">
                  <Video size={14} /> Video guía
                  <span className="text-gray-300">•</span>
                  <span className="text-gray-500">{video.level}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-purple-950 transition group-hover:text-purple-700">
                  {video.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {video.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-purple-800">
                  Ver en YouTube
                  <ExternalLink size={14} />
                </span>
              </div>
            </a>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-3xl border border-purple-100 bg-white p-6 text-center shadow-sm">
        <Video className="mx-auto text-red-500" size={30} />
        <h3 className="mt-2 font-bold text-purple-950">
          Explora la serie completa
        </h3>
        <p className="mx-auto mt-1 max-w-xl text-sm text-gray-500">
          Puedes ver todos los videos en orden desde nuestra playlist de YouTube
          y suscribirte para no perderte las próximas guías.
        </p>
        <a
          href={YOUTUBE_PLAYLIST_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-purple-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-purple-800"
        >
          <Video size={16} /> Ver playlist completa
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
};

export default Guide;
