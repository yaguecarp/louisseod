"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { getInitials } from "@/lib/utils";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  LogOut,
  Menu,
  X,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/admin/turnos", label: "Turnos", icon: ClipboardList },
  { href: "/admin/pacientes", label: "Pacientes", icon: Users },
];

export default function AdminLayout({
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
    else if (currentUser.rol === "paciente") router.replace("/dashboard");
  }, [currentUser, router]);

  if (!currentUser || currentUser.rol === "paciente") return null;

  const pendingCount = appointments.filter((a) => a.estado === "pendiente").length;
  const initials = getInitials(currentUser.nombre, currentUser.apellido);

  function handleLogout() {
    logout();
    toast.success("Sesión cerrada");
    router.push("/login");
  }

  // Check active: exact for /admin, startsWith for others
  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  return (
    <div className="flex min-h-screen">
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

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 px-3 mb-2">
            Principal
          </p>
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={`nav-item ${isActive(href) ? "active" : ""}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
              {label === "Turnos" && pendingCount > 0 && (
                <span className="ml-auto text-[11px] font-semibold bg-amber-100 text-amber-700 rounded-full px-2 py-0.5">
                  {pendingCount}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="nav-item text-red-500 hover:text-red-600 hover:bg-red-50 w-full mb-1"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Cerrar sesión
          </button>
          <div className="flex items-center gap-2.5 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">
                {currentUser.nombre} {currentUser.apellido}
              </p>
              <p className="text-xs text-gray-400">Doctor / Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base font-semibold text-gray-800">
              {navItems.find((n) => isActive(n.href))?.label ?? "Admin"}
            </h1>
          </div>
          {pathname !== "/admin/turnos" && (
            <Link href="/admin/turnos?new=1">
              <Button size="sm">
                <Plus className="w-3.5 h-3.5" />
                Nuevo Turno
              </Button>
            </Link>
          )}
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
