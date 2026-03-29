"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Appointment,
  AppointmentStatus,
  ClinicalEntry,
  User,
} from "@/types";
import {
  mockAppointments,
  mockClinicalHistory,
  mockUsers,
} from "@/lib/mockData";

interface AppState {
  currentUser: User | null;
  users: User[];
  appointments: Appointment[];
  clinicalHistory: ClinicalEntry[];
  nextId: number;

  // Auth
  login: (email: string, role: "paciente" | "doctor") => User | null;
  register: (data: Omit<User, "id">) => User;
  logout: () => void;

  // Appointments
  addAppointment: (appt: Omit<Appointment, "id">) => Appointment;
  updateAppointment: (id: number, data: Partial<Appointment>) => void;
  deleteAppointment: (id: number) => void;
  setAppointmentStatus: (id: number, status: AppointmentStatus) => void;

  // Profile
  updateCurrentUser: (data: Partial<User>) => void;

  // Clinical History
  addClinicalEntry: (entry: Omit<ClinicalEntry, "id">) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: mockUsers,
      appointments: mockAppointments,
      clinicalHistory: mockClinicalHistory,
      nextId: 2000,

      login: (email, role) => {
        let user = get().users.find(
          (u) => u.email === email && u.rol === role
        );
        if (!user) {
          // Demo: auto-create user
          const name = email.split("@")[0];
          user = {
            id: Date.now(),
            nombre: name,
            apellido: "",
            email,
            tel: "",
            rol: role,
          };
          set((s) => ({ users: [...s.users, user!] }));
        }
        set({ currentUser: user });
        return user;
      },

      register: (data) => {
        const user: User = { ...data, id: Date.now() };
        set((s) => ({ users: [...s.users, user], currentUser: user }));
        return user;
      },

      logout: () => set({ currentUser: null }),

      addAppointment: (appt) => {
        const newAppt: Appointment = { ...appt, id: get().nextId };
        set((s) => ({
          appointments: [...s.appointments, newAppt],
          nextId: s.nextId + 1,
        }));
        return newAppt;
      },

      updateAppointment: (id, data) =>
        set((s) => ({
          appointments: s.appointments.map((a) =>
            a.id === id ? { ...a, ...data } : a
          ),
        })),

      deleteAppointment: (id) =>
        set((s) => ({
          appointments: s.appointments.filter((a) => a.id !== id),
        })),

      setAppointmentStatus: (id, status) =>
        set((s) => ({
          appointments: s.appointments.map((a) =>
            a.id === id ? { ...a, estado: status } : a
          ),
        })),

      updateCurrentUser: (data) =>
        set((s) => {
          const updated = s.currentUser
            ? { ...s.currentUser, ...data }
            : s.currentUser;
          return {
            currentUser: updated,
            users: s.users.map((u) =>
              u.id === s.currentUser?.id ? { ...u, ...data } : u
            ),
          };
        }),

      addClinicalEntry: (entry) =>
        set((s) => ({
          clinicalHistory: [
            ...s.clinicalHistory,
            { ...entry, id: Date.now() },
          ],
        })),
    }),
    { name: "dentcare-store" }
  )
);
