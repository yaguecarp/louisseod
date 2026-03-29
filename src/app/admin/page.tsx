"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { AppointmentCard } from "@/components/ui/AppointmentCard";
import { Button } from "@/components/ui/Button";
import { getTodayStr } from "@/lib/utils";
import { Users, CalendarCheck, Clock, CheckCircle } from "lucide-react";

export default function AdminDashboard() {
  const { currentUser, appointments, users, setAppointmentStatus } = useAppStore();
  if (!currentUser) return null;

  const today = getTodayStr();
  const todayAppts = appointments
    .filter((a) => a.fecha === today)
    .sort((a, b) => a.hora.localeCompare(b.hora));
  const pending = appointments.filter((a) => a.estado === "pendiente");
  const totalPatients = users.filter((u) => u.rol === "paciente").length;
  const completedAll = appointments.filter((a) => a.estado === "completado").length;

  function approve(id: number) {
    setAppointmentStatus(id, "confirmado");
    toast.success("Turno confirmado");
  }
  function reject(id: number) {
    setAppointmentStatus(id, "cancelado");
    toast("Turno rechazado", { icon: "⚠️" });
  }

  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? "Buenos días"
      : now.getHours() < 19
      ? "Buenas tardes"
      : "Buenas noches";

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {greeting}, {currentUser.nombre} 👋
        </h2>
        <p className="text-sm text-gray-500 mt-1 capitalize">
          {now.toLocaleDateString("es-AR", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Turnos hoy",
            value: todayAppts.length,
            color: "text-gray-900",
            icon: CalendarCheck,
            iconBg: "bg-blue-50 text-blue-600",
          },
          {
            label: "Pendientes",
            value: pending.length,
            color: "text-amber-600",
            icon: Clock,
            iconBg: "bg-amber-50 text-amber-500",
          },
          {
            label: "Pacientes",
            value: totalPatients,
            color: "text-gray-900",
            icon: Users,
            iconBg: "bg-teal-50 text-teal-600",
          },
          {
            label: "Completados",
            value: completedAll,
            color: "text-green-600",
            icon: CheckCircle,
            iconBg: "bg-green-50 text-green-600",
          },
        ].map(({ label, value, color, icon: Icon, iconBg }) => (
          <div key={label} className="stat-card flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">{label}</p>
              <p className={`text-2xl font-semibold ${color}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's appointments */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Turnos de Hoy</h3>
            <Link href="/admin/agenda">
              <Button size="sm" variant="secondary">
                Ver agenda
              </Button>
            </Link>
          </div>
          <div className="p-4 space-y-2.5">
            {todayAppts.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="font-medium text-gray-600">Sin turnos hoy</p>
              </div>
            ) : (
              todayAppts.map((a) => {
                const pac = users.find((u) => u.id === a.pacienteId);
                return (
                  <AppointmentCard
                    key={a.id}
                    appointment={a}
                    patientName={
                      pac ? `${pac.nombre} ${pac.apellido}` : undefined
                    }
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Pending requests */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">
              Solicitudes Pendientes
            </h3>
            <Link href="/admin/turnos">
              <Button size="sm" variant="secondary">
                Ver todas
              </Button>
            </Link>
          </div>
          <div className="p-4 space-y-2.5">
            {pending.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-gray-200" />
                <p className="font-medium text-gray-600">
                  Sin solicitudes pendientes
                </p>
              </div>
            ) : (
              pending.slice(0, 4).map((a) => {
                const pac = users.find((u) => u.id === a.pacienteId);
                return (
                  <AppointmentCard
                    key={a.id}
                    appointment={a}
                    patientName={
                      pac ? `${pac.nombre} ${pac.apellido}` : undefined
                    }
                    actions={
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => approve(a.id)}
                        >
                          ✓
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => reject(a.id)}
                        >
                          ✕
                        </Button>
                      </>
                    }
                  />
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
