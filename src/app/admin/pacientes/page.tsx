"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { AppointmentCard } from "@/components/ui/AppointmentCard";
import { Input } from "@/components/ui/Input";
import { User } from "@/types";
import { getInitials, formatDate, formatDateShort } from "@/lib/utils";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

export default function PacientesPage() {
  const { users, appointments, clinicalHistory, addClinicalEntry } = useAppStore();

  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<User | null>(null);
  const [historyModal, setHistoryModal] = useState(false);
  const [detailTab, setDetailTab] = useState<"turnos" | "historia">("turnos");

  // New history entry form
  const [hForm, setHForm] = useState({ diagnostico: "", tratamiento: "", observaciones: "" });
  const [hErrors, setHErrors] = useState<Record<string, string>>({});

  const patients = users.filter((u) => u.rol === "paciente");
  const filtered = search.trim()
    ? patients.filter(
        (p) =>
          `${p.nombre} ${p.apellido}`.toLowerCase().includes(search.toLowerCase()) ||
          p.email.toLowerCase().includes(search.toLowerCase())
      )
    : patients;

  function getPatientAppts(patientId: number) {
    return appointments
      .filter((a) => a.pacienteId === patientId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  function getPatientHistory(patientId: number) {
    return clinicalHistory
      .filter((h) => h.pacienteId === patientId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  function handleSaveHistory() {
    const e: Record<string, string> = {};
    if (!hForm.diagnostico.trim()) e.diagnostico = "El diagnóstico es requerido";
    if (!hForm.tratamiento.trim()) e.tratamiento = "El tratamiento es requerido";
    setHErrors(e);
    if (Object.keys(e).length > 0) return;

    addClinicalEntry({
      pacienteId: selectedPatient!.id,
      fecha: new Date().toISOString().split("T")[0],
      ...hForm,
    });
    setHForm({ diagnostico: "", tratamiento: "", observaciones: "" });
    setHistoryModal(false);
    toast.success("Historia clínica actualizada");
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Pacientes</h2>
        <p className="text-sm text-gray-500 mt-1">
          {patients.length} pacientes registrados
        </p>
      </div>

      {/* Search */}
      <div className="card p-4 mb-5">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Patient list */}
      <div className="card divide-y divide-gray-100">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="font-medium text-gray-600">Sin resultados</p>
          </div>
        ) : (
          filtered.map((p) => {
            const appts = getPatientAppts(p.id);
            const lastCompleted = appts.find((a) => a.estado === "completado");
            return (
              <button
                key={p.id}
                className="flex items-center gap-3.5 px-5 py-4 w-full text-left hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setSelectedPatient(p);
                  setDetailTab("turnos");
                }}
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-sm shrink-0">
                  {getInitials(p.nombre, p.apellido)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate">
                    {p.nombre} {p.apellido}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    {p.email}
                    {p.tel ? ` · ${p.tel}` : ""}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-gray-500">
                    {appts.length} turno(s)
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {lastCompleted
                      ? `Últ: ${formatDateShort(lastCompleted.fecha)}`
                      : "Sin consultas"}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Patient Detail Modal */}
      <Modal
        open={!!selectedPatient}
        onClose={() => setSelectedPatient(null)}
        title="Perfil del Paciente"
        size="lg"
        footer={
          <Button
            variant="secondary"
            onClick={() => {
              setHistoryModal(true);
            }}
          >
            + Agregar Historia Clínica
          </Button>
        }
      >
        {selectedPatient && (
          <div>
            {/* Header */}
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-semibold shrink-0">
                {getInitials(selectedPatient.nombre, selectedPatient.apellido)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedPatient.nombre} {selectedPatient.apellido}
                </h3>
                <p className="text-sm text-gray-500">{selectedPatient.email}</p>
              </div>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 mb-5 p-4 bg-gray-50 rounded-xl text-sm">
              {[
                ["Teléfono", selectedPatient.tel || "—"],
                ["Edad", selectedPatient.edad ? `${selectedPatient.edad} años` : "—"],
                ["Obra Social", selectedPatient.obraSocial || "—"],
                [
                  "Total turnos",
                  String(getPatientAppts(selectedPatient.id).length),
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-gray-400 font-medium mb-0.5">
                    {label}
                  </p>
                  <p className="font-medium text-gray-700">{value}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-4">
              {(["turnos", "historia"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setDetailTab(t)}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors capitalize ${
                    detailTab === t
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {t === "turnos" ? "Turnos" : "Historia Clínica"}
                </button>
              ))}
            </div>

            {detailTab === "turnos" && (
              <div className="space-y-2">
                {getPatientAppts(selectedPatient.id).length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">
                    Sin turnos registrados
                  </p>
                ) : (
                  getPatientAppts(selectedPatient.id)
                    .slice(0, 5)
                    .map((a) => (
                      <AppointmentCard
                        key={a.id}
                        appointment={a}
                        muted={
                          a.estado === "cancelado" || a.estado === "completado"
                        }
                      />
                    ))
                )}
              </div>
            )}

            {detailTab === "historia" && (
              <div>
                {getPatientHistory(selectedPatient.id).length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">
                    Sin historial clínico
                  </p>
                ) : (
                  getPatientHistory(selectedPatient.id).map((h) => (
                    <div key={h.id} className="history-entry">
                      <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wide">
                        {formatDate(h.fecha)}
                      </p>
                      <p className="font-semibold text-gray-800 text-sm mb-1">
                        🦷 {h.diagnostico}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Tratamiento:</span>{" "}
                        {h.tratamiento}
                      </p>
                      {h.observaciones && (
                        <p className="text-sm text-gray-500 italic mt-1">
                          {h.observaciones}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add History Modal */}
      <Modal
        open={historyModal}
        onClose={() => setHistoryModal(false)}
        title={`Historia Clínica — ${selectedPatient?.nombre} ${selectedPatient?.apellido}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setHistoryModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveHistory}>Agregar entrada</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Diagnóstico *"
            placeholder="Ej: Caries en molar superior derecho"
            value={hForm.diagnostico}
            onChange={(e) =>
              setHForm((f) => ({ ...f, diagnostico: e.target.value }))
            }
            error={hErrors.diagnostico}
          />
          <Input
            label="Tratamiento realizado *"
            placeholder="Ej: Obturación con composite"
            value={hForm.tratamiento}
            onChange={(e) =>
              setHForm((f) => ({ ...f, tratamiento: e.target.value }))
            }
            error={hErrors.tratamiento}
          />
          <div>
            <label className="form-label">Observaciones</label>
            <textarea
              value={hForm.observaciones}
              onChange={(e) =>
                setHForm((f) => ({ ...f, observaciones: e.target.value }))
              }
              rows={3}
              placeholder="Notas adicionales..."
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
