"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isBefore,
  isToday,
  isSameMonth,
  getDay,
  parseISO,
  startOfDay,
} from "date-fns";
import { es } from "date-fns/locale";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { AVAILABLE_TIMES, CONSULTA_TIPOS, getTodayStr } from "@/lib/utils";
import { ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";
import { cn } from "@/lib/cn";

const DAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function SolicitarTurnoPage() {
  const router = useRouter();
  const { currentUser, appointments, addAppointment } = useAppStore();

  const [calDate, setCalDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedTipo, setSelectedTipo] = useState("Control");
  const [loading, setLoading] = useState(false);

  if (!currentUser) return null;

  // Calendar days
  const monthStart = startOfMonth(calDate);
  const monthEnd = endOfMonth(calDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  // Offset to Monday-first grid
  const startOffset = (getDay(monthStart) + 6) % 7;

  function prevMonth() {
    setCalDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }
  function nextMonth() {
    setCalDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  const takenTimes = selectedDate
    ? appointments
        .filter(
          (a) => a.fecha === selectedDate && a.estado !== "cancelado"
        )
        .map((a) => a.hora)
    : [];

  async function handleConfirm() {
    if (!selectedDate || !selectedTime || !currentUser) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    addAppointment({
      pacienteId: currentUser.id,
      fecha: selectedDate,
      hora: selectedTime,
      tipo: selectedTipo,
      estado: "pendiente",
      notas: "",
    });
    setLoading(false);
    toast.success("Turno solicitado. El doctor lo confirmará pronto.");
    router.push("/paciente/turnos");
  }

  const today = startOfDay(new Date());

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Solicitar Turno</h2>
        <p className="text-sm text-gray-500 mt-1">
          Elegí fecha, hora y tipo de consulta
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* LEFT: Calendar + times */}
        <div className="card p-5">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={prevMonth}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-gray-800 capitalize">
              {format(calDate, "MMMM yyyy", { locale: es })}
            </span>
            <button
              onClick={nextMonth}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day labels */}
          <div className="grid grid-cols-7 mb-1">
            {DAY_LABELS.map((d) => (
              <div
                key={d}
                className="text-center text-[11px] font-semibold text-gray-400 py-1"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`pad-${i}`} />
            ))}
            {days.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd");
              const isPast = isBefore(day, today) && !isToday(day);
              const isWeekend = [0, 6].includes(getDay(day));
              const disabled = isPast || isWeekend;
              const isSelected = selectedDate === dateStr;
              const dayIsToday = isToday(day);
              const hasAppt = appointments.some(
                (a) => a.fecha === dateStr && a.estado !== "cancelado"
              );

              return (
                <button
                  key={dateStr}
                  disabled={disabled}
                  onClick={() => {
                    setSelectedDate(dateStr);
                    setSelectedTime(null);
                  }}
                  className={cn(
                    "aspect-square flex items-center justify-center rounded-lg text-sm font-medium relative transition-all",
                    disabled
                      ? "text-gray-300 cursor-not-allowed"
                      : isSelected
                      ? "bg-blue-600 text-white"
                      : dayIsToday
                      ? "text-blue-600 font-bold"
                      : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                  )}
                >
                  {format(day, "d")}
                  {hasAppt && !disabled && !isSelected && (
                    <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-teal-500" />
                  )}
                  {dayIsToday && !isSelected && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Time slots */}
          <div className="mt-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Horarios disponibles
            </p>
            {!selectedDate ? (
              <p className="text-sm text-gray-400 text-center py-4">
                Seleccioná una fecha primero
              </p>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {AVAILABLE_TIMES.map((t) => {
                  const taken = takenTimes.includes(t);
                  return (
                    <button
                      key={t}
                      disabled={taken}
                      onClick={() => setSelectedTime(t)}
                      className={cn(
                        "time-slot",
                        taken ? "taken" : selectedTime === t ? "selected" : ""
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Tipo + summary */}
        <div className="space-y-4">
          {/* Tipo */}
          <div className="card p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Tipo de consulta
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CONSULTA_TIPOS.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTipo(t)}
                  className={cn(
                    "time-slot",
                    selectedTipo === t ? "selected" : ""
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="card p-5">
            {selectedDate && selectedTime ? (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <h3 className="font-semibold text-gray-800">
                    Resumen del turno
                  </h3>
                </div>
                <div className="bg-blue-50 rounded-xl p-4 space-y-2 mb-4">
                  <div className="flex gap-2 text-sm">
                    <span className="text-gray-500 w-16 shrink-0">Fecha</span>
                    <span className="font-medium text-gray-800 capitalize">
                      {format(parseISO(selectedDate), "EEEE d 'de' MMMM", {
                        locale: es,
                      })}
                    </span>
                  </div>
                  <div className="flex gap-2 text-sm">
                    <span className="text-gray-500 w-16 shrink-0">Hora</span>
                    <span className="font-medium text-gray-800">
                      {selectedTime}
                    </span>
                  </div>
                  <div className="flex gap-2 text-sm">
                    <span className="text-gray-500 w-16 shrink-0">Tipo</span>
                    <span className="font-medium text-gray-800">
                      {selectedTipo}
                    </span>
                  </div>
                </div>
                <Button fullWidth loading={loading} onClick={handleConfirm}>
                  Confirmar solicitud
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-6 h-6 text-gray-300" />
                </div>
                <p className="text-sm text-gray-500">
                  Seleccioná{" "}
                  {!selectedDate ? "fecha y hora" : "una hora"} para continuar
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
