"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Appointment, AppointmentStatus } from "@/types";
import { formatDateShort, CONSULTA_TIPOS, AVAILABLE_TIMES, getTodayStr } from "@/lib/utils";
import { Plus, Pencil, Trash2 } from "lucide-react";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "pendiente", label: "Pendiente" },
  { value: "confirmado", label: "Confirmado" },
  { value: "completado", label: "Completado" },
  { value: "cancelado", label: "Cancelado" },
];

const TIPO_OPTIONS = CONSULTA_TIPOS.map((t) => ({ value: t, label: t }));
const TIME_OPTIONS = AVAILABLE_TIMES.map((t) => ({ value: t, label: t }));

export default function TurnosAdminPage() {
  const searchParams = useSearchParams();
  const { appointments, users, addAppointment, updateAppointment, deleteAppointment, setAppointmentStatus } = useAppStore();

  const [tab, setTab] = useState<"pending" | "all">("pending");
  const [newModal, setNewModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Appointment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null);

  // New form
  const [nForm, setNForm] = useState({
    pacienteId: "",
    fecha: "",
    hora: "09:00",
    tipo: "Control",
    notas: "",
  });

  // Edit form
  const [eForm, setEForm] = useState({
    fecha: "",
    hora: "09:00",
    tipo: "Control",
    estado: "pendiente" as AppointmentStatus,
    notas: "",
  });

  const patients = users.filter((u) => u.rol === "paciente");
  const patientOptions = patients.map((p) => ({
    value: String(p.id),
    label: `${p.nombre} ${p.apellido}`,
  }));

  // Open new modal if ?new=1
  useEffect(() => {
    if (searchParams.get("new") === "1") setNewModal(true);
  }, [searchParams]);

  useEffect(() => {
    if (patients.length > 0 && !nForm.pacienteId) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setNForm((f) => ({
        ...f,
        pacienteId: String(patients[0].id),
        fecha: tomorrow.toISOString().split("T")[0],
      }));
    }
  }, [patients]);

  const pending = appointments.filter((a) => a.estado === "pendiente");
  const all = [...appointments].sort((a, b) =>
    b.fecha.localeCompare(a.fecha) || a.hora.localeCompare(b.hora)
  );
  const displayed = tab === "pending" ? pending : all;

  function handleCreate() {
    if (!nForm.fecha) { toast.error("Seleccioná una fecha"); return; }
    addAppointment({
      pacienteId: parseInt(nForm.pacienteId),
      fecha: nForm.fecha,
      hora: nForm.hora,
      tipo: nForm.tipo,
      estado: "confirmado",
      notas: nForm.notas,
    });
    setNewModal(false);
    toast.success("Turno creado exitosamente");
  }

  function openEdit(a: Appointment) {
    setEditTarget(a);
    setEForm({ fecha: a.fecha, hora: a.hora, tipo: a.tipo, estado: a.estado, notas: a.notas });
  }

  function handleSaveEdit() {
    if (!editTarget) return;
    updateAppointment(editTarget.id, eForm);
    setEditTarget(null);
    toast.success("Turno actualizado");
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteAppointment(deleteTarget.id);
    setDeleteTarget(null);
    setEditTarget(null);
    toast("Turno eliminado", { icon: "🗑️" });
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Gestión de Turnos
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {appointments.length} turnos registrados
          </p>
        </div>
        <Button size="sm" onClick={() => setNewModal(true)}>
          <Plus className="w-3.5 h-3.5" />
          Nuevo Turno
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-5">
        {[
          { key: "pending", label: `Pendientes (${pending.length})` },
          { key: "all", label: `Todos (${all.length})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key as "pending" | "all")}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === key
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table / Cards */}
      {displayed.length === 0 ? (
        <div className="card p-16 text-center text-gray-400">
          <p className="font-medium text-gray-600">Sin resultados</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden sm:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {["Paciente", "Fecha", "Hora", "Tipo", "Estado", "Acciones"].map(
                      (h) => (
                        <th
                          key={h}
                          className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {displayed.map((a) => {
                    const pac = users.find((u) => u.id === a.pacienteId);
                    return (
                      <tr
                        key={a.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-gray-800">
                          {pac ? `${pac.nombre} ${pac.apellido}` : "—"}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {formatDateShort(a.fecha)}
                        </td>
                        <td className="px-4 py-3 text-gray-600">{a.hora}</td>
                        <td className="px-4 py-3">
                          <Badge variant="gray">{a.tipo}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={a.estado} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {a.estado === "pendiente" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="success"
                                  onClick={() => {
                                    setAppointmentStatus(a.id, "confirmado");
                                    toast.success("Turno confirmado");
                                  }}
                                >
                                  Confirmar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => {
                                    setAppointmentStatus(a.id, "cancelado");
                                    toast("Turno rechazado", { icon: "⚠️" });
                                  }}
                                >
                                  Rechazar
                                </Button>
                              </>
                            )}
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => openEdit(a)}
                            >
                              <Pencil className="w-3 h-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col gap-3 sm:hidden">
            {displayed.map((a) => {
              const pac = users.find((u) => u.id === a.pacienteId);
              return (
                <div key={a.id} className="card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">
                        {pac ? `${pac.nombre} ${pac.apellido}` : "—"}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {formatDateShort(a.fecha)} · {a.hora}
                      </p>
                    </div>
                    <StatusBadge status={a.estado} />
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="gray">{a.tipo}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-100">
                    {a.estado === "pendiente" && (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => {
                            setAppointmentStatus(a.id, "confirmado");
                            toast.success("Turno confirmado");
                          }}
                        >
                          Confirmar
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            setAppointmentStatus(a.id, "cancelado");
                            toast("Turno rechazado", { icon: "⚠️" });
                          }}
                        >
                          Rechazar
                        </Button>
                      </>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openEdit(a)}
                    >
                      <Pencil className="w-3 h-3" />
                      Editar
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* New Appointment Modal */}
      <Modal
        open={newModal}
        onClose={() => setNewModal(false)}
        title="Nuevo Turno"
        footer={
          <>
            <Button variant="secondary" onClick={() => setNewModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate}>Crear Turno</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Paciente"
            options={patientOptions}
            value={nForm.pacienteId}
            onChange={(e) => setNForm((f) => ({ ...f, pacienteId: e.target.value }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Fecha</label>
              <input
                type="date"
                value={nForm.fecha}
                onChange={(e) => setNForm((f) => ({ ...f, fecha: e.target.value }))}
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <Select
              label="Hora"
              options={TIME_OPTIONS}
              value={nForm.hora}
              onChange={(e) => setNForm((f) => ({ ...f, hora: e.target.value }))}
            />
          </div>
          <Select
            label="Tipo de consulta"
            options={TIPO_OPTIONS}
            value={nForm.tipo}
            onChange={(e) => setNForm((f) => ({ ...f, tipo: e.target.value }))}
          />
          <div>
            <label className="form-label">Notas (opcional)</label>
            <textarea
              value={nForm.notas}
              onChange={(e) => setNForm((f) => ({ ...f, notas: e.target.value }))}
              rows={2}
              placeholder="Observaciones..."
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        title="Editar Turno"
        footer={
          <>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteTarget(editTarget)}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </Button>
            <div className="flex-1" />
            <Button variant="secondary" onClick={() => setEditTarget(null)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveEdit}>Guardar</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Estado"
            options={STATUS_OPTIONS}
            value={eForm.estado}
            onChange={(e) =>
              setEForm((f) => ({ ...f, estado: e.target.value as AppointmentStatus }))
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Fecha</label>
              <input
                type="date"
                value={eForm.fecha}
                onChange={(e) => setEForm((f) => ({ ...f, fecha: e.target.value }))}
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <Select
              label="Hora"
              options={TIME_OPTIONS}
              value={eForm.hora}
              onChange={(e) => setEForm((f) => ({ ...f, hora: e.target.value }))}
            />
          </div>
          <Select
            label="Tipo"
            options={TIPO_OPTIONS}
            value={eForm.tipo}
            onChange={(e) => setEForm((f) => ({ ...f, tipo: e.target.value }))}
          />
          <div>
            <label className="form-label">Notas</label>
            <textarea
              value={eForm.notas}
              onChange={(e) => setEForm((f) => ({ ...f, notas: e.target.value }))}
              rows={2}
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar Turno"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600">
          ¿Estás seguro que querés eliminar este turno?{" "}
          <strong>Esta acción es irreversible.</strong>
        </p>
      </Modal>
    </div>
  );
}
