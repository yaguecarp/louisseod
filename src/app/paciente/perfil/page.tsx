"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export default function PerfilPage() {
  const { currentUser, updateCurrentUser } = useAppStore();

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    email: "",
    tel: "",
    edad: "",
    obraSocial: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setForm({
        nombre: currentUser.nombre || "",
        apellido: currentUser.apellido || "",
        email: currentUser.email || "",
        tel: currentUser.tel || "",
        edad: currentUser.edad?.toString() || "",
        obraSocial: currentUser.obraSocial || "",
      });
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    updateCurrentUser({
      nombre: form.nombre,
      apellido: form.apellido,
      email: form.email,
      tel: form.tel,
      edad: form.edad ? parseInt(form.edad) : undefined,
      obraSocial: form.obraSocial,
    });
    setLoading(false);
    toast.success("Perfil actualizado correctamente");
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Mi Perfil</h2>
        <p className="text-sm text-gray-500 mt-1">
          Gestioná tu información personal
        </p>
      </div>

      <div className="card max-w-xl p-6">
        {/* Avatar + name */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-semibold shrink-0">
            {getInitials(form.nombre, form.apellido)}
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900">
              {form.nombre} {form.apellido}
            </p>
            <p className="text-sm text-gray-500">{form.email}</p>
            <span className="mt-1 inline-block">
              <Badge variant="blue">Paciente</Badge>
            </span>
          </div>
        </div>

        <hr className="border-gray-100 mb-5" />

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Nombre"
              value={form.nombre}
              onChange={(e) => set("nombre", e.target.value)}
            />
            <Input
              label="Apellido"
              value={form.apellido}
              onChange={(e) => set("apellido", e.target.value)}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Teléfono"
              type="tel"
              placeholder="+54 11 1234-5678"
              value={form.tel}
              onChange={(e) => set("tel", e.target.value)}
            />
            <Input
              label="Edad"
              type="number"
              placeholder="Años"
              value={form.edad}
              onChange={(e) => set("edad", e.target.value)}
            />
          </div>
          <Input
            label="Obra Social"
            placeholder="Ej: OSDE, Swiss Medical..."
            value={form.obraSocial}
            onChange={(e) => set("obraSocial", e.target.value)}
          />
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={loading}>
              Guardar cambios
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
