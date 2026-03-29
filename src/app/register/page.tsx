"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { UserRole } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const register = useAppStore((s) => s.register);

  const [role, setRole] = useState<UserRole>("paciente");
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    email: "",
    tel: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  function validate() {
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = "Nombre requerido";
    if (!form.apellido.trim()) e.apellido = "Apellido requerido";
    if (!form.email.includes("@")) e.email = "Email inválido";
    if (form.password.length < 6) e.password = "Mínimo 6 caracteres";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    register({
      nombre: form.nombre,
      apellido: form.apellido,
      email: form.email,
      tel: form.tel,
      rol: role,
    });
    setLoading(false);
    toast.success("Cuenta creada con éxito");
    router.push(role === "doctor" ? "/admin" : "/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-teal-50">
      <div className="w-full max-w-[440px] bg-white rounded-2xl border border-gray-200 shadow-xl p-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white font-serif text-lg">
            D
          </div>
          <span className="font-serif text-2xl text-gray-800">
            Dent<span className="text-blue-600">Care</span>
          </span>
        </div>

        <h1 className="text-xl font-semibold text-gray-900 mb-1">
          Crear cuenta
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Registrate como paciente o doctor
        </p>

        {/* Role toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1 gap-1 mb-6">
          {(["paciente", "doctor"] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                role === r
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {r === "paciente" ? "Paciente" : "Doctor"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Nombre"
              placeholder="Juan"
              value={form.nombre}
              onChange={(e) => set("nombre", e.target.value)}
              error={errors.nombre}
            />
            <Input
              label="Apellido"
              placeholder="García"
              value={form.apellido}
              onChange={(e) => set("apellido", e.target.value)}
              error={errors.apellido}
            />
          </div>
          <Input
            label="Email"
            type="email"
            placeholder="tu@email.com"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            error={errors.email}
          />
          <Input
            label="Teléfono"
            type="tel"
            placeholder="+54 11 1234-5678"
            value={form.tel}
            onChange={(e) => set("tel", e.target.value)}
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
            error={errors.password}
          />
          <Button type="submit" fullWidth loading={loading} className="mt-1">
            Crear cuenta
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          ¿Ya tenés cuenta?{" "}
          <Link
            href="/login"
            className="text-blue-600 font-medium hover:underline"
          >
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
