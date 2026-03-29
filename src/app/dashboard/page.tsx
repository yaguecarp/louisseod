"use client";

import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { AppointmentCard } from "@/components/ui/AppointmentCard";
import { Button } from "@/components/ui/Button";
import { getTodayStr, formatDate } from "@/lib/utils";
import { CalendarPlus, Clock, CheckCircle, AlertCircle } from "lucide-react";

export default function PatientDashboard() {
  const { currentUser, appointments } = useAppStore();
  if (!currentUser) return null;

  const today = getTodayStr();
  const myAppts = appointments.filter((a) => a.pacienteId === currentUser.id);
  const upcoming = myAppts
    .filter(
      (a) =>
        a.fecha >= today &&
        a.estado !== "cancelado" &&
        a.estado !== "completado"
    )
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora));
  const completed = myAppts.filter((a) => a.estado === "completado").length;
  const pending = myAppts.filter((a) => a.estado === "pendiente").length;
  const nextAppt = upcoming[0];

  return (
    <div>
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-800 p-6 mb-6 text-white">
        <div className="relative z-10">
          <p className="text-blue-200 text-sm font-medium mb-1">Buenos días</p>
          <h2 className="text-2xl font-semibold mb-1">
            {currentUser.nombre} {currentUser.apellido} 👋
          </h2>
          <p className="text-blue-200 text-sm">
            Bienvenido a tu portal odontológico
          </p>

          {nextAppt ? (
            <div className="mt-4 inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3">
              <Clock className="w-5 h-5 text-blue-200 shrink-0" />
              <div>
                <p className="text-blue-200 text-[11px] uppercase tracking-wider font-medium">
                  Próximo turno
                </p>
                <p className="text-white font-semibold text-sm">
                  {nextAppt.tipo} — {formatDate(nextAppt.fecha)} · {nextAppt.hora}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 inline-flex items-center gap-2 bg-white/10 rounded-xl px-4 py-3 text-blue-200 text-sm">
              <AlertCircle className="w-4 h-4" />
              No tenés turnos próximos
            </div>
          )}
        </div>
        {/* Decorative circles */}
        <div className="absolute -top-6 -right-6 w-36 h-36 rounded-full bg-white/5" />
        <div className="absolute -bottom-8 right-16 w-24 h-24 rounded-full bg-white/5" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="stat-card">
          <p className="text-xs text-gray-500 font-medium mb-1">Próximos</p>
          <p className="text-2xl font-semibold text-gray-900">{upcoming.length}</p>
          <p className="text-xs text-gray-400 mt-0.5">turnos activos</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-gray-500 font-medium mb-1">En espera</p>
          <p className="text-2xl font-semibold text-amber-600">{pending}</p>
          <p className="text-xs text-gray-400 mt-0.5">por confirmar</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-gray-500 font-medium mb-1">Realizadas</p>
          <p className="text-2xl font-semibold text-green-600">{completed}</p>
          <p className="text-xs text-gray-400 mt-0.5">consultas</p>
        </div>
      </div>

      {/* Upcoming appointments */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Próximos turnos</h3>
          <Link href="/paciente/solicitar">
            <Button size="sm" variant="secondary">
              <CalendarPlus className="w-3.5 h-3.5" />
              Solicitar turno
            </Button>
          </Link>
        </div>
        <div className="p-4 space-y-2.5">
          {upcoming.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <CalendarPlus className="w-10 h-10 mx-auto mb-3 text-gray-200" />
              <p className="font-medium text-gray-600">Sin turnos próximos</p>
              <p className="text-sm mt-1">
                Solicitá un turno cuando lo necesites
              </p>
            </div>
          ) : (
            upcoming
              .slice(0, 3)
              .map((a) => <AppointmentCard key={a.id} appointment={a} />)
          )}
        </div>
      </div>
    </div>
  );
}
