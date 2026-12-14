import { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ChevronDown, LogOut, Settings, Bell, BookOpen, Menu } from "lucide-react";
import Sidebar from "../components/Sidebar";
import api from "../api/axios";

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // Accedemos a la relación: user -> business -> campo
  // Usamos el encadenamiento opcional (?.) para evitar errores si el objeto no ha cargado
  const businessId = user?.business?.id;
  const businessName =
    user?.role === "admin"
      ? "GetBela · Super Admin"
      : user?.business?.name || "Nombre del Negocio";
  const location = useLocation();

  const fetchNotifications = async () => {
    if (!businessId) return;

    try {
      const response = await api.get(`/api/business/${businessId}/notifications`);
      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unread_count);
    } catch (error) {
      console.error("Error al cargar las notificaciones:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [businessId]);

  // En movil el menu lateral se cierra al cambiar de pagina.
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === id
            ? { ...notif, read_at: new Date().toISOString() }
            : notif,
        ),
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error al marcar como leída:", error);
    }
  };

  // NUEVA FUNCIÓN: Maneja el clic en la notificación, marca leída, cierra el menú y redirige a citas
  const handleNotificationClick = async (notif) => {
    if (!notif.read_at) {
      await handleMarkAsRead(notif.id);
    }

    setNotifDropdownOpen(false);

    if (notif.appointment_id) {
      navigate(`/appointments?highlight=${notif.appointment_id}`);
    } else {
      navigate('/appointments');
    }
  };

  // El super admin solo opera dentro del panel /admin.
  if (user?.role === "admin" && !location.pathname.startsWith("/admin")) {
    return <Navigate to="/admin" replace />;
  }

  // Un negocio (owner/employee) no puede entrar al panel de administración.
  if (user?.role !== "admin" && location.pathname.startsWith("/admin")) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between gap-3 bg-purple-950 px-4 text-white shadow-md sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-white hover:bg-purple-900 lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu size={22} />
          </button>
          <div className="truncate text-lg font-bold sm:text-xl">{businessName}</div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {/* 🔔 CAMPANA DE NOTIFICACIONES (solo owner/employee) */}
          {user?.role !== "admin" && (
          <div className="relative">
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="relative p-2 rounded-lg hover:bg-purple-900 transition-colors text-white focus:outline-none flex items-center justify-center"
              aria-label="Notificaciones"
            >
              <Bell size={20} />

              {/* Badge Rojo de No Leídas */}
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Menú Desplegable (Dropdown) de Notificaciones */}
            {notifDropdownOpen && (
              <div className="fixed left-4 right-4 top-16 z-50 mt-3 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border border-purple-100 bg-white py-3 text-gray-800 shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:w-96">
                <div className="px-4 pb-2 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-bold text-purple-950 text-sm">
                    Notificaciones de Citas
                  </h3>
                  <span className="text-xs text-gray-400 font-medium">
                    {unreadCount} nuevas
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`p-3 transition-colors cursor-pointer flex gap-3 items-start ${
                          notif.read_at
                            ? "bg-white opacity-70"
                            : "bg-purple-50/60 hover:bg-purple-100/50"
                        }`}
                      >
                        {/* Puntito indicador si no está leída */}
                        <span
                          className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${notif.read_at ? "bg-transparent" : "bg-purple-600"}`}
                        />

                        <div className="flex-1">
                          <p className="text-xs text-gray-800 font-medium leading-relaxed">
                            {notif.message}
                          </p>
                          <span className="text-[10px] text-gray-400 mt-1 block">
                            {new Date(notif.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            - {new Date(notif.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs text-gray-400 italic">
                      No tienes notificaciones recientes.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          )}

          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 hover:bg-purple-900 px-3 py-2 rounded-lg transition"
            >
              <span className="hidden max-w-[10rem] truncate sm:inline">{user?.name}</span>
              <ChevronDown size={18} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-2 text-gray-800 z-50">
                {user?.role !== "admin" && (
                  <Link
                    to="/guia"
                    className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100"
                  >
                    <BookOpen size={16} /> Guía
                  </Link>
                )}
                {user?.role !== "employee" && user?.role !== "admin" && (
                  <Link
                    to="/configuracion"
                    className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100"
                  >
                    <Settings size={16} /> Configuración
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-gray-100"
                >
                  <LogOut size={16} /> Cerrar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CUERPO: Sidebar + Contenido */}
      <div className="flex flex-1 min-h-0">
        {sidebarOpen && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 top-16 z-30 bg-black/40 lg:hidden"
            aria-label="Cerrar menú"
          />
        )}

        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex min-w-0 flex-1 justify-center overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;