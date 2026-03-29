# DentCare — Consultorio Odontológico

MVP funcional de gestión odontológica construido con **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS** y **Zustand**.

## 🚀 Instalación y uso

```bash
# 1. Instalar dependencias
npm install

# 2. Correr en desarrollo
npm run dev

# 3. Abrir en el browser
# http://localhost:3000
```

## 🔑 Credenciales de demo

La app funciona con cualquier email. Seleccioná el rol en la pantalla de login.

**Paciente demo (datos precargados):**
- Email: `juan@email.com` | Rol: Paciente

**Doctor demo:**
- Email: `dra@email.com` | Rol: Doctor

> También podés registrarte con cualquier dato nuevo.

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── login/          → Pantalla de login
│   ├── register/       → Registro de cuenta
│   ├── dashboard/      → Dashboard del paciente
│   ├── paciente/
│   │   ├── solicitar/  → Solicitar turno (calendario interactivo)
│   │   ├── turnos/     → Mis turnos (cancelar / reprogramar)
│   │   ├── historial/  → Historial clínico (solo lectura)
│   │   └── perfil/     → Editar perfil personal
│   └── admin/
│       ├── page.tsx    → Dashboard del doctor
│       ├── agenda/     → Agenda semanal
│       ├── turnos/     → CRUD completo de turnos
│       └── pacientes/  → Lista + detalle + historia clínica
├── components/
│   ├── ui/             → Button, Input, Select, Badge, Modal, AppointmentCard
│   └── layout/         → (extensible)
├── lib/
│   ├── mockData.ts     → Datos de demo
│   ├── utils.ts        → Helpers de fecha y UI
│   └── cn.ts           → Utilidad de clases
├── store/
│   └── useAppStore.ts  → Zustand store (persiste en localStorage)
└── types/
    └── index.ts        → Tipos TypeScript
```

## 🧩 Stack técnico

| Herramienta | Uso |
|---|---|
| Next.js 14 | Framework con App Router |
| TypeScript | Tipado estático |
| Tailwind CSS | Estilos utilitarios |
| Zustand + persist | Estado global con localStorage |
| react-hot-toast | Notificaciones / toasts |
| date-fns | Manejo de fechas |
| lucide-react | Íconos |

## 👥 Roles

### Paciente
- Dashboard con próximo turno y estadísticas
- Solicitar turnos con calendario interactivo
- Ver, cancelar y reprogramar turnos
- Historial clínico (solo lectura)
- Editar perfil

### Doctor / Admin
- Dashboard con agenda del día y solicitudes pendientes
- Agenda semanal visual
- CRUD completo de turnos (crear, editar, eliminar, aprobar/rechazar)
- Lista de pacientes con búsqueda
- Perfil detallado de cada paciente
- Cargar y ver historia clínica

## 🔌 Extensión a producción

Para pasar a producción reemplazá:
- `src/lib/mockData.ts` → API calls reales (fetch / axios / React Query)
- `src/store/useAppStore.ts` → Sincronización con backend
- Login → NextAuth.js o Auth0 para autenticación real
- Base de datos → PostgreSQL/Prisma o Supabase
