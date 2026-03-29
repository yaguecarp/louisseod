export type UserRole = "paciente" | "doctor";

export type AppointmentStatus =
  | "pendiente"
  | "confirmado"
  | "completado"
  | "cancelado";

export interface User {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  tel: string;
  rol: UserRole;
  edad?: number;
  obraSocial?: string;
  especialidad?: string;
  matricula?: string;
}

export interface Appointment {
  id: number;
  pacienteId: number;
  fecha: string; // YYYY-MM-DD
  hora: string;  // HH:MM
  tipo: string;
  estado: AppointmentStatus;
  notas: string;
}

export interface ClinicalEntry {
  id: number;
  pacienteId: number;
  fecha: string;
  diagnostico: string;
  tratamiento: string;
  observaciones: string;
}
