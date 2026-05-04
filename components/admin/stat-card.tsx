import { cn } from "@/lib/utils"

type StatCardProps = {
  title: string
  value: number | string
  description?: string
  /** "default" | "alert" (red) | "warn" (amber) */
  variant?: "default" | "alert" | "warn"
  badge?: number
}

export function StatCard({ title, value, description, variant = "default", badge }: StatCardProps) {
  return (
    <div
      className={cn(
        "relative rounded-xl border bg-card p-5 shadow-sm",
        variant === "alert" && "border-destructive/40 bg-destructive/5",
        variant === "warn" && "border-amber-400/40 bg-amber-50/40 dark:bg-amber-950/20"
      )}
    >
      {badge !== undefined && badge > 0 && (
        <span
          className={cn(
            "absolute right-4 top-4 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold",
            variant === "alert"
              ? "bg-destructive text-destructive-foreground"
              : "bg-amber-500 text-white"
          )}
        >
          {badge}
        </span>
      )}
      <p className="text-sm text-muted-foreground">{title}</p>
      <p
        className={cn(
          "mt-1 text-3xl font-bold tabular-nums",
          variant === "alert" && "text-destructive",
          variant === "warn" && "text-amber-600 dark:text-amber-400"
        )}
      >
        {value}
      </p>
      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  )
}
