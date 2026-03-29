"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { getInitials } from "@/lib/utils";
import {
  LayoutDashboard,
  CalendarPlus,
  CalendarDays,
  FileText,
  UserCircle,
  LogOut,
  Menu,
  X,
  Bell,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/paciente/solicitar", label: "Solicitar Turno", icon: CalendarPlus },
  { href: "/paciente/turnos", label: "Mis Turnos", icon: CalendarDays },
  { href: "/paciente/historial", label: "Historial Clínico", icon: FileText },
  { href: "/paciente/perfil", label: "Mi Perfil", icon: UserCircle },
];

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, appointments, logout } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) router.replace("/login");
    else if (currentUser.rol === "doctor") router.replace("/admin");
  }, [currentUser, router]);

  if (!currentUser || currentUser.rol === "doctor") return null;

  const pendingCount = appointments.filter(
    (a) =>
      a.pacienteId === currentUser.id &&
      (a.estado === "pendiente" || a.estado === "confirmado") &&
      a.fecha >= new Date().toISOString().split("T")[0]
  ).length;

  function handleLogout() {
    logout();
    toast.success("Sesión cerrada");
    router.push("/login");
  }

  const initials = getInitials(currentUser.nombre, currentUser.apellido);

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-60 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white text-sm font-serif">
              L
            </div>
            <span className="font-serif text-lg text-gray-800">
              Louisse<span className="text-blue-600">Od</span>
            </span>
          </div>
          <button
            className="lg:hidden p-1 rounded-md hover:bg-gray-100 text-gray-500"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 px-3 mb-2">
            Menú
          </p>
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={`nav-item ${pathname === href ? "active" : ""}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        {/* User footer */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="nav-item text-red-500 hover:text-red-600 hover:bg-red-50 w-full"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Cerrar sesión
          </button>
          <div className="flex items-center gap-2.5 px-3 py-2 mt-1">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">
                {currentUser.nombre} {currentUser.apellido}
              </p>
              <p className="text-xs text-gray-400">Paciente</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold text-gray-800">
              {navItems.find((n) => n.href === pathname)?.label ?? "LouisseOd"}
            </h1>
          </div>
          <div className="relative">
            <Link href="/paciente/turnos">
              <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors">
                <Bell className="w-5 h-5" />
              </button>
            </Link>
            {pendingCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
