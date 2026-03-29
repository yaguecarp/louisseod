"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { AppointmentCard } from "@/components/ui/AppointmentCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Appointment } from "@/types";
import { getTodayStr } from "@/lib/utils";
import { CalendarPlus } from "lucide-react";

export default function MisTurnosPage() {
  const { currentUser, appointments, setAppointmentStatus, updateAppointment } =
    useAppStore();

  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rsDate, setRsDate] = useState("");
  const [rsTime, setRsTime] = useState("09:00");
  const [activeTab, setActiveTab] = useState<"upcoming" | "history">("upcoming");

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
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const history = myAppts
    .filter(
      (a) =>
        a.fecha < today ||
        a.estado === "completado" ||
        a.estado === "cancelado"
    )
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  function handleCancel() {
    if (!cancelTarget) return;
    setAppointmentStatus(cancelTarget.id, "cancelado");
    setCancelTarget(null);
    toast.success("Turno cancelado");
  }

  function handleReschedule() {
    if (!rescheduleTarget || !rsDate) {
      toast.error("Seleccioná una fecha");
      return;
    }
    updateAppointment(rescheduleTarget.id, {
      fecha: rsDate,
      hora: rsTime,
      estado: "pendiente",
    });
    setRescheduleTarget(null);
    toast.success("Turno reprogramado exitosamente");
  }

  const tabs = [
    { key: "upcoming", label: `Próximos (${upcoming.length})` },
    { key: "history", label: `Historial (${history.length})` },
  ] as const;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Mis Turnos</h2>
          <p className="text-sm text-gray-500 mt-1">
            {myAppts.length} turno(s) en total
          </p>
        </div>
        <Link href="/paciente/solicitar">
          <Button size="sm">
            <CalendarPlus className="w-3.5 h-3.5" />
            Solicitar Turno
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-5">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === key
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Upcoming */}
      {activeTab === "upcoming" && (
        <div className="space-y-2.5">
          {upcoming.length === 0 ? (
            <div className="card p-12 text-center text-gray-400">
              <CalendarPlus className="w-10 h-10 mx-auto mb-3 text-gray-200" />
              <p className="font-medium text-gray-600">Sin turnos próximos</p>
              <p className="text-sm mt-1">Solicitá un turno cuando quieras</p>
            </div>
          ) : (
            upcoming.map((a) => (
              <AppointmentCard
                key={a.id}
                appointment={a}
                actions={
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const tomorrow = new Date();
                        tomorrow.setDate(tomorrow.getDate() + 1);
                        setRsDate(tomorrow.toISOString().split("T")[0]);
                        setRsTime(a.hora);
                        setRescheduleTarget(a);
                      }}
                    >
                      Reprogramar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => setCancelTarget(a)}
                    >
                      Cancelar
                    </Button>
                  </>
                }
              />
            ))
          )}
        </div>
      )}

      {/* History */}
      {activeTab === "history" && (
        <div className="space-y-2.5">
          {history.length === 0 ? (
            <div className="card p-12 text-center text-gray-400">
              <p className="font-medium text-gray-600">Sin historial de turnos</p>
            </div>
          ) : (
            history.map((a) => (
              <AppointmentCard key={a.id} appointment={a} muted />
            ))
          )}
        </div>
      )}

      {/* Cancel Modal */}
      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Cancelar Turno"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelTarget(null)}>
              Volver
            </Button>
            <Button variant="danger" onClick={handleCancel}>
              Sí, cancelar
            </Button>
          </>
        }
      >
        <p className="text-gray-600 text-sm">
          ¿Estás seguro que querés cancelar este turno?{" "}
          <strong>Esta acción no se puede deshacer.</strong>
        </p>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        open={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        title="Reprogramar Turno"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setRescheduleTarget(null)}
            >
              Cancelar
            </Button>
            <Button onClick={handleReschedule}>Reprogramar</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="form-label">Nueva fecha</label>
            <input
              type="date"
              value={rsDate}
              onChange={(e) => setRsDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label className="form-label">Nueva hora</label>
            <select
              value={rsTime}
              onChange={(e) => setRsTime(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {["09:00","09:30","10:00","10:30","11:00","11:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00"].map(
                (t) => <option key={t}>{t}</option>
              )}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
