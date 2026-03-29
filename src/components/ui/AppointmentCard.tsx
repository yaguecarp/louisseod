import { Appointment } from "@/types";
import { StatusBadge } from "./Badge";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/cn";

interface AppointmentCardProps {
  appointment: Appointment;
  patientName?: string;
  actions?: React.ReactNode;
  muted?: boolean;
  onClick?: () => void;
}

export function AppointmentCard({
  appointment: a,
  patientName,
  actions,
  muted = false,
  onClick,
}: AppointmentCardProps) {
  const date = parseISO(a.fecha);
  const day = format(date, "d");
  const month = format(date, "MMM", { locale: es });

  return (
    <div
      className={cn(
        "flex items-center gap-4 p-3.5 rounded-xl border border-gray-200 bg-white transition-shadow",
        onClick && "cursor-pointer hover:shadow-md",
        muted && "opacity-60"
      )}
      onClick={onClick}
    >
      {/* Date block */}
      <div
        className={cn(
          "shrink-0 rounded-lg px-3 py-2 text-center min-w-[52px]",
          muted ? "bg-gray-100" : "bg-blue-50"
        )}
      >
        <div
          className={cn(
            "text-xl font-bold leading-none",
            muted ? "text-gray-500" : "text-blue-700"
          )}
        >
          {day}
        </div>
        <div
          className={cn(
            "text-[11px] font-medium mt-0.5 uppercase",
            muted ? "text-gray-400" : "text-blue-500"
          )}
        >
          {month}
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate">
          {patientName ? patientName + " — " : ""}
          {a.tipo}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">
          🕐 {a.hora}
          {a.notas ? ` · ${a.notas}` : ""}
        </p>
      </div>

      {/* Status + actions */}
      <div className="shrink-0 flex flex-col items-end gap-1.5">
        <StatusBadge status={a.estado} />
        {actions && <div className="flex gap-1 mt-1">{actions}</div>}
      </div>
    </div>
  );
}
