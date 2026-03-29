"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { UserRole } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const login = useAppStore((s) => s.login);

  const [role, setRole] = useState<UserRole>("paciente");
  const [email, setEmail] = useState("luisinadeoro@gmail.com");
  const [password, setPassword] = useState("123456");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!email || !email.includes("@")) e.email = "Ingresá un email válido";
    if (!password) e.password = "La contraseña es requerida";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    const user = login(email, role);
    setLoading(false);
    if (user) {
      toast.success(`Bienvenido, ${user.nombre}!`);
      router.push(role === "doctor" ? "/admin" : "/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-teal-50">
      <div className="w-full max-w-[420px] bg-white rounded-2xl border border-gray-200 shadow-xl p-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white font-serif text-lg">
            L
          </div>
          <span className="font-serif text-2xl text-gray-800">
            Louisse<span className="text-blue-600">Od</span>
          </span>
        </div>

        <h1 className="text-xl font-semibold text-gray-900 mb-1">
          Bienvenido de vuelta
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Ingresá para acceder a tu cuenta
        </p>

        {/* Role toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1 gap-1 mb-5">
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
              {r === "paciente" ? "Soy Paciente" : "Soy Doctor"}
            </button>
          ))}
        </div>

        {/* Demo hint */}
        <div className="bg-blue-50 text-blue-700 text-xs rounded-lg px-3 py-2 mb-5">
          💡 Demo: usá cualquier email. Rol seleccionado:{" "}
          <strong>{role === "doctor" ? "Doctor" : "Paciente"}</strong>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            placeholder="tu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <Button type="submit" fullWidth loading={loading} className="mt-2">
            Iniciar sesión
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          ¿No tenés cuenta?{" "}
          <Link
            href="/register"
            className="text-blue-600 font-medium hover:underline"
          >
            Registrarse
          </Link>
        </p>
      </div>
    </div>
  );
}
