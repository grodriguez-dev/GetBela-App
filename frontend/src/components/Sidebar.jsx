import { useLocation, Link } from "react-router-dom";
import { X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { FEATURES } from "../config/features";
import { apiUrl } from "../api/apiUrl";

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const { user } = useAuth();
  const location = useLocation();
  const isSettings = location.pathname.startsWith("/configuracion");
  const isAdmin = user?.role === "admin";
  const isIndependent = user?.business?.type === "independent";

  return (
    <aside
      className={`fixed bottom-0 left-0 top-16 z-40 w-72 max-w-[85vw] overflow-y-auto bg-purple-950 p-6 text-white transition-transform duration-200 ease-out ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } lg:sticky lg:top-16 lg:bottom-auto lg:z-auto lg:h-[calc(100vh-4rem)] lg:w-64 lg:max-w-none lg:translate-x-0 lg:self-start`}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-lg p-2 text-purple-200 hover:bg-purple-900 hover:text-white lg:hidden"
        aria-label="Cerrar menú"
      >
        <X size={20} />
      </button>

      {/* Logo del negocio (solo para owner/employee) */}
      {!isAdmin && user?.business && (
        <div className="mb-8 flex flex-col items-center">
          <div className="relative mb-3 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-purple-800 bg-purple-900 shadow-lg">
            <span className="text-4xl font-bold text-white">
              {user.business.name.charAt(0).toUpperCase()}
            </span>
            {user.business.logo && (
              <img
                src={apiUrl(`/storage/${user.business.logo}`)}
                alt="Logo"
                className="absolute inset-0 h-full w-full object-cover"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            )}
          </div>
        </div>
      )}

      <nav className="space-y-4" onClick={onClose}>
        {isAdmin ? (
          /* Navegación exclusiva del Super Admin */
          <>
            <Link to="/admin" className="block">
              📊 Dashboard
            </Link>
            <div className="my-2 border-t border-purple-800"></div>
            <Link to="/admin/categories" className="block text-purple-300">
              🗂️ Categorías
            </Link>
            <Link to="/admin/banners" className="block text-purple-300">
              🖼️ Carrusel
            </Link>
            <Link to="/admin/contacts" className="block text-purple-300">
              📞 Contacto
            </Link>
          </>
        ) : isSettings ? (
          <>
            <Link to="/dashboard" className="block text-purple-300">
              ⬅️ Volver
            </Link>
            <div className="my-4 border-t border-purple-800"></div>
            <Link to="/configuracion/business" className="block font-bold">
              💼 Mi Negocio
            </Link>
            <Link to="/configuracion/business-hours" className="block font-bold">
              🕒 Mi Horario
            </Link>
            {isIndependent && (
              <Link to="/configuracion/stylist" className="block font-bold">
                ✂️ Mi Perfil de Estilista
              </Link>
            )}
          </>
        ) : (
          <>
            <Link to="/dashboard" className="block">
              📊 Dashboard
            </Link>

            {/* Liquidaciones (solo dueño de salón) */}
            {user?.role === "owner" && !isIndependent && (
              <Link to="/liquidaciones" className="block text-purple-300">
                💵 Liquidaciones
              </Link>
            )}

            {/* Enlaces para owner/employee */}
            <Link to="/appointments" className="block text-purple-300">
              📅 Citas
            </Link>
            {user?.role !== "employee" && (
              <Link to="/configuracion" className="block text-purple-300">
                ⚙️ Configuración
              </Link>
            )}
            {user?.role !== "employee" && !isIndependent && (
              <Link to="/employees" className="block text-purple-300">
                👔 Empleados
              </Link>
            )}
            <Link to="/services" className="block text-purple-300">
              💅 Servicios
            </Link>
            <Link to="/products" className="block text-purple-300">
              🧴 Productos
            </Link>
            {/* Módulo de vitrina deshabilitado temporalmente. */}
            {FEATURES.vitrina && (
              <Link to="/postview" className="block text-purple-300">
                🛒 Venta
              </Link>
            )}
          </>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
