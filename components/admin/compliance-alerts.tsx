import { AlertTriangle, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export type ComplianceAlert = {
  id: string
  type: "instructor_license" | "vehicle_doc"
  label: string
  subLabel: string
  expiresDate: string
  daysRemaining: number
  href: string
}

function alertVariant(days: number): "expired" | "warn" | "ok" {
  if (days < 0) return "expired"
  if (days <= 30) return "warn"
  return "ok"
}

type Props = { alerts: ComplianceAlert[] }

export function ComplianceAlerts({ alerts }: Props) {
  if (alerts.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl border bg-card p-5 text-sm text-muted-foreground">
        <CheckCircle2 className="h-4 w-4 text-green-500" />
        No compliance issues — everything is up to date.
      </div>
    )
  }

  const sorted = [...alerts].sort((a, b) => a.daysRemaining - b.daysRemaining)
  const visible = sorted.slice(0, 5)

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <h2 className="text-sm font-semibold">Compliance Alerts</h2>
        {alerts.length > 5 && (
          <Link href="/compliance" className="flex items-center gap-1 text-xs text-primary hover:underline">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
      <ul className="divide-y">
        {visible.map((alert) => {
          const v = alertVariant(alert.daysRemaining)
          return (
            <li key={alert.id}>
              <Link
                href={alert.href}
                className="flex items-start gap-3 px-5 py-3 hover:bg-accent/50 transition-colors"
              >
                <span className="mt-0.5 shrink-0">
                  {v === "expired" ? (
                    <AlertCircle className="h-4 w-4 text-destructive" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{alert.label}</p>
                  <p className="text-xs text-muted-foreground">{alert.subLabel}</p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                    v === "expired"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
                  )}
                >
                  {v === "expired"
                    ? `Expired ${Math.abs(alert.daysRemaining)}d ago`
                    : `${alert.daysRemaining}d left`}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
