import { useState } from "react";
import {
  Clock,
  ExternalLink,
  PlayCircle,
  Search,
  Sparkles,
  Video,
} from "lucide-react";

// TODO: reemplazar por la URL real del canal cuando esté disponible.
const YOUTUBE_CHANNEL_URL = "";

const videos = [
  {
    id: 1,
    title: "Primeros pasos en GetBela",
    description:
      "Configura tu negocio, tu horario y deja todo listo para recibir tus primeras citas.",
    duration: "04:32",
    category: "Inicio",
    level: "Básico",
    gradient: "from-purple-600 via-fuchsia-500 to-pink-400",
  },
  {
    id: 2,
    title: "Cómo registrar tus servicios",
    description:
      "Crea servicios, asigna precios, duración, categorías y estilista en pocos minutos.",
    duration: "06:15",
    category: "Servicios",
    level: "Básico",
    gradient: "from-indigo-600 via-purple-500 to-fuchsia-400",
  },
  {
    id: 3,
    title: "Gestiona tu agenda y tus citas",
    description:
      "Aprende a confirmar, iniciar y finalizar citas, además de gestionar bloqueos de horario.",
    duration: "08:40",
    category: "Citas",
    level: "Intermedio",
    gradient: "from-violet-700 via-purple-500 to-indigo-400",
  },
  {
    id: 4,
    title: "Controla tu inventario",
    description:
      "Registra productos, ajusta existencias y configura alertas de stock mínimo.",
    duration: "05:48",
    category: "Productos",
    level: "Intermedio",
    gradient: "from-fuchsia-700 via-pink-500 to-rose-400",
  },
  {
    id: 5,
    title: "Ventas y cierre de caja",
    description:
      "Registra ventas de productos, revisa ingresos y entiende el resumen financiero.",
    duration: "07:10",
    category: "Ventas",
    level: "Intermedio",
    gradient: "from-purple-800 via-violet-600 to-blue-400",
  },
  {
    id: 6,
    title: "Consejos para hacer crecer tu negocio",
    description:
      "Buenas prácticas para organizar tu equipo, fidelizar clientes y mejorar tu catálogo.",
    duration: "09:25",
    category: "Crecimiento",
    level: "Avanzado",
    gradient: "from-rose-600 via-fuchsia-500 to-purple-400",
  },
];

const Guide = () => {
  const [search, setSearch] = useState("");
  const [showSoonMessage, setShowSoonMessage] = useState(false);

  const filteredVideos = videos.filter((video) => {
    const term = search.trim().toLowerCase();

    return (
      term === "" ||
      video.title.toLowerCase().includes(term) ||
      video.description.toLowerCase().includes(term) ||
      video.category.toLowerCase().includes(term)
    );
  });

  const handleChannelClick = (event) => {
    if (!YOUTUBE_CHANNEL_URL) {
      event.preventDefault();
      setShowSoonMessage(true);
    }
  };

  const handleVideoClick = (event, video) => {
    if (!video.url && !YOUTUBE_CHANNEL_URL) {
      event.preventDefault();
      setShowSoonMessage(true);
    }
  };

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
              href={YOUTUBE_CHANNEL_URL || "#"}
              target={YOUTUBE_CHANNEL_URL ? "_blank" : undefined}
              rel={YOUTUBE_CHANNEL_URL ? "noreferrer" : undefined}
              onClick={handleChannelClick}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-purple-950 transition hover:bg-purple-50"
            >
              <Video size={18} />
              Visitar canal de YouTube
              <ExternalLink size={14} />
            </a>
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-xs text-purple-100">
              <Clock size={14} /> Canal disponible próximamente
            </span>
          </div>
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-purple-950">Lista de videos</h2>
          <p className="mt-1 text-sm text-gray-500">
            Selecciona una guía para verla en nuestro canal.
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

      {showSoonMessage && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          El enlace del canal de YouTube estará disponible muy pronto. La lista
          de guías ya está preparada para cuando lo conectemos.
        </div>
      )}

      {filteredVideos.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-purple-200 bg-white p-12 text-center">
          <PlayCircle className="mx-auto text-purple-300" size={44} />
          <h3 className="mt-3 font-bold text-purple-950">
            No encontramos guías con esa búsqueda
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Prueba con otra palabra, por ejemplo “citas”, “productos” o “ventas”.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredVideos.map((video) => (
            <a
              key={video.id}
              href={video.url || YOUTUBE_CHANNEL_URL || "#"}
              target={video.url || YOUTUBE_CHANNEL_URL ? "_blank" : undefined}
              rel={video.url || YOUTUBE_CHANNEL_URL ? "noreferrer" : undefined}
              onClick={(event) => handleVideoClick(event, video)}
              className="group overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className={`relative flex aspect-video items-center justify-center bg-gradient-to-br ${video.gradient}`}
              >
                <div className="absolute inset-0 bg-black/10 transition group-hover:bg-black/20" />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-purple-800 shadow-lg transition group-hover:scale-110">
                  <PlayCircle size={34} />
                </span>
                <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-1 text-xs font-semibold text-white">
                  {video.duration}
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
                  Ver guía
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
          Muy pronto tendrás todas las guías en video
        </h3>
        <p className="mx-auto mt-1 max-w-xl text-sm text-gray-500">
          Estamos preparando contenido nuevo para ayudarte a dominar GetBela.
          Cuando el canal esté listo, todos los videos de esta lista se abrirán
          directamente en YouTube.
        </p>
      </div>
    </div>
  );
};

export default Guide;
