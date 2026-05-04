import Link from "next/link"
import { ArrowRight, Award } from "lucide-react"

export type CertReadyItem = {
  enrollmentId: string
  studentName: string
  hoursCompleted: number
  hoursRequired: number
  packageName: string
}

type Props = { items: CertReadyItem[] }

export function CertsReady({ items }: Props) {
  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b px-5 py-3">
        <Award className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Certificates Ready to Issue</h2>
        {items.length > 0 && (
          <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
            {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <p className="px-5 py-6 text-center text-sm text-muted-foreground">
          No certificates ready — keep up the great work!
        </p>
      ) : (
        <ul className="divide-y">
          {items.map((item) => (
            <li key={item.enrollmentId} className="flex items-center gap-3 px-5 py-3">
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium">{item.studentName}</p>
                <p className="text-xs text-muted-foreground">
                  {item.hoursCompleted}h completed · {item.packageName}
                </p>
              </div>
              <Link
                href={`/certificates?enrollment=${item.enrollmentId}`}
                className="flex shrink-0 items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Issue <ArrowRight className="h-3 w-3" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
