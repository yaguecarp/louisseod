"use client";

import { useAppStore } from "@/store/useAppStore";
import { formatDate } from "@/lib/utils";
import { FileText } from "lucide-react";

export default function HistorialPage() {
  const { currentUser, clinicalHistory } = useAppStore();
  if (!currentUser) return null;

  const entries = clinicalHistory
    .filter((h) => h.pacienteId === currentUser.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Historial Clínico
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Registro de diagnósticos y tratamientos realizados
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="card p-16 text-center text-gray-400">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-200" />
          <p className="font-medium text-gray-600">Sin historial clínico</p>
          <p className="text-sm mt-1">
            Tu médico irá cargando tu historial después de cada consulta
          </p>
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {entries.map((entry) => (
            <div key={entry.id} className="p-5">
              <p className="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                {formatDate(entry.fecha)}
              </p>
              <h3 className="font-semibold text-gray-800 mb-1.5">
                🦷 {entry.diagnostico}
              </h3>
              <p className="text-sm text-gray-600 mb-1">
                <span className="font-medium">Tratamiento:</span>{" "}
                {entry.tratamiento}
              </p>
              {entry.observaciones && (
                <p className="text-sm text-gray-500 italic">
                  {entry.observaciones}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
