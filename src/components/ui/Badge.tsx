import { AppointmentStatus } from "@/types";
import { STATUS_CLASS, STATUS_LABEL } from "@/lib/utils";
import { cn } from "@/lib/cn";

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        STATUS_CLASS[status]
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Badge({
  children,
  variant = "gray",
}: {
  children: React.ReactNode;
  variant?: "gray" | "blue" | "teal";
}) {
  const cls = {
    gray: "bg-gray-100 text-gray-600",
    blue: "bg-blue-100 text-blue-700",
    teal: "bg-teal-100 text-teal-700",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        cls[variant]
      )}
    >
      {children}
    </span>
  );
}
