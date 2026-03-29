import { AppointmentStatus } from "@/types";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

export function getInitials(nombre: string, apellido: string) {
  return `${(nombre[0] || "").toUpperCase()}${(apellido[0] || "").toUpperCase()}`;
}

export function formatDate(dateStr: string) {
  return format(parseISO(dateStr), "EEEE d 'de' MMMM yyyy", { locale: es });
}

export function formatDateShort(dateStr: string) {
  return format(parseISO(dateStr), "d MMM", { locale: es });
}

export function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  completado: "Completado",
  cancelado: "Cancelado",
};

export const STATUS_CLASS: Record<AppointmentStatus, string> = {
  pendiente:
    "bg-amber-100 text-amber-700 border border-amber-200",
  confirmado:
    "bg-blue-100 text-blue-700 border border-blue-200",
  completado:
    "bg-green-100 text-green-700 border border-green-200",
  cancelado:
    "bg-red-100 text-red-600 border border-red-200",
};

export const CONSULTA_TIPOS = [
  "Control",
  "Limpieza",
  "Urgencia",
  "Ortodoncia",
  "Extracción",
  "Blanqueamiento",
  "Endodoncia",
];

export const AVAILABLE_TIMES = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00",
];
