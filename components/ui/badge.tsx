import { cn } from "@/lib/utils"

type BadgeVariant = "default" | "success" | "warn" | "danger" | "info" | "outline"

const variants: Record<BadgeVariant, string> = {
  default: "bg-muted text-muted-foreground",
  success: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  warn: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  danger: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  outline: "border border-border text-foreground bg-transparent",
}

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

export function statusBadge(status: string) {
  const map: Record<string, BadgeVariant> = {
    active: "success",
    completed: "info",
    scheduled: "info",
    cancelled: "danger",
    pending: "warn",
    issued: "success",
    void: "danger",
    expired: "danger",
    warning: "warn",
    overdue: "danger",
    paid: "success",
    draft: "default",
    "in-progress": "warn",
    in_progress: "warn",
  }
  return <Badge variant={map[status] ?? "default"}>{status.replace(/_/g, " ")}</Badge>
}
