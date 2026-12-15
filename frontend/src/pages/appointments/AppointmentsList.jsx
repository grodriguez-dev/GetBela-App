import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import AppointmentCard from "../../components/appointments/AppointmentCard";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const toDateKey = (value) => {
  if (!value) return "";
  return String(value).split("T")[0];
};

const formatDateKey = (dateKey) => {
  if (!dateKey) return "";
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("es-VE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const buildMonthCells = (monthDate) => {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Lunes = 0
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push({ day, dateKey });
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
};

const AppointmentsList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/api/appointments");
      // Si usas paginación de Laravel, recuerda que los datos suelen venir en response.data.data o response.data
      setAppointments(response.data.data || response.data);
    } catch (error) {
      console.error("Error al obtener las citas", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (highlightId && appointments.length > 0) {
      // Damos un pequeño respiro para asegurarnos de que el DOM ya renderizó las tarjetas
      const timer = setTimeout(() => {
        const element = document.getElementById(`appointment-${highlightId}`);

        if (element) {
          // Hacemos scroll suave hasta centrar la cita en pantalla
          element.scrollIntoView({ behavior: "smooth", block: "center" });

          // Agregamos clases de Tailwind para un borde brillante temporal
          element.classList.add("ring-4", "ring-purple-500", "bg-purple-50/60", "transition-all", "duration-500");

          // Removemos el efecto después de 3 segundos para que vuelva a la normalidad
          setTimeout(() => {
            element.classList.remove("ring-4", "ring-purple-500", "bg-purple-50/60");
          }, 3000);
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [highlightId, appointments]);

  const appointmentDates = useMemo(() => {
    return new Set(appointments.map((appointment) => toDateKey(appointment.date)).filter(Boolean));
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    if (!selectedDate) return appointments;
    return appointments.filter((appointment) => toDateKey(appointment.date) === selectedDate);
  }, [appointments, selectedDate]);

  const monthCells = useMemo(() => buildMonthCells(calendarMonth), [calendarMonth]);

  const monthLabel = calendarMonth.toLocaleDateString("es-VE", {
    month: "long",
    year: "numeric",
  });

  const handleDayClick = (dateKey, hasAppointments) => {
    if (!hasAppointments) return;

    setSelectedDate((current) => (current === dateKey ? null : dateKey));
  };

  const handlePrevMonth = () => {
    setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
  };

  if (loading) {
    return <div className="text-center py-20 text-purple-950 font-medium">Cargando historial de citas...</div>;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-purple-950">Historial y Gestión de Citas</h1>
          <button
            type="button"
            onClick={() => setShowCalendar((current) => !current)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
              showCalendar || selectedDate
                ? "border-purple-950 bg-purple-950 text-white shadow-sm"
                : "border-purple-200 bg-white text-purple-950 hover:bg-purple-50"
            }`}
            aria-label="Abrir agenda"
            aria-expanded={showCalendar}
            aria-controls="appointments-calendar"
            title="Ver agenda"
          >
            <CalendarDays size={18} />
            <span className="hidden sm:inline">Agenda</span>
          </button>
        </div>

        {selectedDate && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-950">
              {formatDateKey(selectedDate)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-purple-900 hover:bg-purple-50"
            >
              <X size={14} />
              Ver todas
            </button>
          </div>
        )}
      </div>

      {showCalendar && (
        <div
          id="appointments-calendar"
          className="mb-6 w-full max-w-md rounded-2xl border border-purple-100 bg-white p-4 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="rounded-lg p-2 text-purple-950 hover:bg-purple-50"
              aria-label="Mes anterior"
            >
              <ChevronLeft size={18} />
            </button>

            <h2 className="text-sm font-bold capitalize text-purple-950 sm:text-base">
              {monthLabel}
            </h2>

            <button
              type="button"
              onClick={handleNextMonth}
              className="rounded-lg p-2 text-purple-950 hover:bg-purple-50"
              aria-label="Mes siguiente"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-500">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {monthCells.map((cell, index) => {
              if (!cell) {
                return <div key={`empty-${index}`} className="h-10 rounded-lg" aria-hidden="true" />;
              }

              const hasAppointments = appointmentDates.has(cell.dateKey);
              const isSelected = selectedDate === cell.dateKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => handleDayClick(cell.dateKey, hasAppointments)}
                  disabled={!hasAppointments}
                  className={`h-10 rounded-lg text-sm font-medium transition ${
                    hasAppointments
                      ? isSelected
                        ? "bg-purple-950 text-white ring-2 ring-purple-300 ring-offset-1"
                        : "bg-purple-950 text-white hover:bg-purple-900"
                      : "bg-white text-gray-700"
                  } ${!hasAppointments ? "cursor-default" : "cursor-pointer"}`}
                  aria-pressed={isSelected}
                  aria-label={
                    hasAppointments
                      ? `Ver citas del ${formatDateKey(cell.dateKey)}`
                      : `${formatDateKey(cell.dateKey)} sin citas`
                  }
                  title={
                    hasAppointments
                      ? "Ver citas de este día"
                      : "Sin citas"
                  }
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-purple-950" />
              <span>Día con citas</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-gray-300 bg-white" />
              <span>Sin citas</span>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {filteredAppointments.length === 0 ? (
          <div className="text-center bg-white p-8 rounded-2xl border border-gray-200 text-gray-500">
            {selectedDate
              ? "No hay citas registradas para este día."
              : "No hay citas registradas en el sistema."}
          </div>
        ) : (
          filteredAppointments.map((appointment) => (
            <div
              key={appointment.id}
              // 4. Asignamos un ID único a cada contenedor para que el DOM lo localice fácilmente
              id={`appointment-${appointment.id}`}
              className="rounded-2xl transition-all"
            >
              <AppointmentCard
                appointment={appointment}
                refreshList={fetchAppointments}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AppointmentsList;
