"use client";

import { useState } from "react";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  subDays,
  isSameDay,
} from "date-fns";
import { es } from "date-fns/locale";
import { useAppStore } from "@/store/useAppStore";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { AppointmentStatus } from "@/types";

const HOURS = [
  "09:00","09:30","10:00","10:30","11:00","11:30",
  "14:00","14:30","15:00","15:30","16:00","16:30","17:00",
];

const STATUS_COLOR: Record<AppointmentStatus, string> = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmado: "bg-blue-100 text-blue-800",
  completado: "bg-green-100 text-green-800",
  cancelado: "bg-red-100 text-red-700 opacity-60",
};

const Legend = () => (
  <div className="flex flex-wrap gap-3 mt-4">
    {(["pendiente", "confirmado", "completado", "cancelado"] as AppointmentStatus[]).map(
      (s) => (
        <div key={s} className="flex items-center gap-1.5 text-xs text-gray-600">
          <span className={cn("w-3 h-3 rounded", STATUS_COLOR[s])} />
          <span className="capitalize">{s}</span>
        </div>
      )
    )}
  </div>
);

export default function AgendaPage() {
  const { appointments, users } = useAppStore();
  const [weekStart, setWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [selectedDay, setSelectedDay] = useState(new Date());

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = new Date();

  return (
    <div>
      {/* Header — desktop */}
      <div className="hidden sm:flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Agenda Semanal</h2>
          <p className="text-sm text-gray-500 mt-1">
            Semana del{" "}
            {format(weekStart, "d 'de' MMM", { locale: es })} al{" "}
            {format(addDays(weekStart, 6), "d 'de' MMM yyyy", { locale: es })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekStart((w) => subWeeks(w, 1))}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() =>
              setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))
            }
            className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-sm font-medium text-gray-600 transition-colors"
          >
            Hoy
          </button>
          <button
            onClick={() => setWeekStart((w) => addWeeks(w, 1))}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Header — mobile */}
      <div className="flex sm:hidden items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Agenda</h2>
          <p className="text-sm text-gray-500 capitalize">
            {format(selectedDay, "EEEE d 'de' MMM yyyy", { locale: es })}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSelectedDay((d) => subDays(d, 1))}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSelectedDay(new Date())}
            className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-sm font-medium text-gray-600 transition-colors"
          >
            Hoy
          </button>
          <button
            onClick={() => setSelectedDay((d) => addDays(d, 1))}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop: weekly grid */}
      <div className="card overflow-hidden hidden sm:block">
        <div className="overflow-x-auto">
          <div style={{ minWidth: "700px" }}>
            {/* Day headers */}
            <div className="grid bg-gray-50 border-b border-gray-200" style={{ gridTemplateColumns: "56px repeat(7, 1fr)" }}>
              <div className="p-2" />
              {days.map((day) => {
                const isToday = isSameDay(day, today);
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "py-2.5 text-center border-l border-gray-200",
                      isToday && "bg-blue-50"
                    )}
                  >
                    <p className={cn("text-xs font-semibold uppercase tracking-wide", isToday ? "text-blue-600" : "text-gray-500")}>
                      {format(day, "EEE", { locale: es })}
                    </p>
                    <p className={cn("text-lg font-bold leading-tight", isToday ? "text-blue-700" : "text-gray-700")}>
                      {format(day, "d")}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Time rows */}
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="grid border-b border-gray-100"
                style={{ gridTemplateColumns: "56px repeat(7, 1fr)" }}
              >
                <div className="text-right pr-2 py-2.5 text-xs text-gray-400 font-medium border-r border-gray-100">
                  {hour}
                </div>
                {days.map((day) => {
                  const dateStr = format(day, "yyyy-MM-dd");
                  const isToday = isSameDay(day, today);
                  const appts = appointments.filter(
                    (a) => a.fecha === dateStr && a.hora === hour
                  );
                  return (
                    <div
                      key={day.toISOString()}
                      className={cn("p-1 border-l border-gray-100 min-h-[40px]", isToday && "bg-blue-50/50")}
                    >
                      {appts.map((a) => {
                        const pac = users.find((u) => u.id === a.pacienteId);
                        return (
                          <div
                            key={a.id}
                            className={cn("text-[11px] font-medium rounded px-1.5 py-1 mb-0.5 truncate", STATUS_COLOR[a.estado])}
                            title={`${pac?.nombre} ${pac?.apellido} — ${a.tipo}`}
                          >
                            {pac?.nombre} · {a.tipo}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile: single day view */}
      <div className="sm:hidden card overflow-hidden">
        {(() => {
          const dateStr = format(selectedDay, "yyyy-MM-dd");
          const isToday = isSameDay(selectedDay, today);
          const dayAppts = appointments.filter((a) => a.fecha === dateStr);

          return (
            <div>
              {/* Day label */}
              <div className={cn("px-4 py-2.5 border-b border-gray-200 bg-gray-50", isToday && "bg-blue-50")}>
                <p className={cn("text-xs font-semibold uppercase tracking-wide", isToday ? "text-blue-600" : "text-gray-500")}>
                  {isToday ? "Hoy · " : ""}{format(selectedDay, "EEEE d 'de' MMMM", { locale: es })}
                </p>
              </div>

              {dayAppts.length === 0 ? (
                <p className="text-center text-sm text-gray-400 py-10">Sin turnos para este día</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {HOURS.map((hour) => {
                    const appts = dayAppts.filter((a) => a.hora === hour);
                    if (appts.length === 0) return null;
                    return (
                      <div key={hour} className="flex gap-3 px-4 py-3">
                        <span className="text-xs text-gray-400 font-medium w-10 pt-0.5 shrink-0">{hour}</span>
                        <div className="flex flex-col gap-1.5 flex-1">
                          {appts.map((a) => {
                            const pac = users.find((u) => u.id === a.pacienteId);
                            return (
                              <div
                                key={a.id}
                                className={cn("text-xs font-medium rounded px-2.5 py-1.5", STATUS_COLOR[a.estado])}
                              >
                                <span className="font-semibold">
                                  {pac ? `${pac.nombre} ${pac.apellido}` : "—"}
                                </span>
                                <span className="mx-1 opacity-60">·</span>
                                {a.tipo}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      <Legend />
    </div>
  );
}
