import { STATUS_LABELS, type ProjectStatus } from "@/lib/projects"
import { cn } from "@/lib/utils"

/** Ciri khas panel: titik emerald = selesai, abu = dikerjakan, kosong = draf */
export function StatusDot({ status }: { status: string | null | undefined }) {
  const value = (status || "Draft") as ProjectStatus
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm">
      <span
        aria-hidden
        className={cn(
          "size-2 rounded-full border",
          value === "Completed" && "border-emerald-500 bg-emerald-500",
          value === "In Progress" && "border-foreground/40 bg-foreground/40",
          value === "Draft" && "border-foreground/40"
        )}
      />
      {STATUS_LABELS[value] ?? value}
    </span>
  )
}
