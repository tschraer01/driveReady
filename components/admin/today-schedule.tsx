import { CalendarClock } from "lucide-react"
import { cn } from "@/lib/utils"

export type ScheduledLesson = {
  id: string
  scheduledStart: string
  scheduledEnd: string
  studentName: string
  instructorName: string
  routeType: string | null
  vehicleName: string | null
  status: string
}

type Props = { lessons: ScheduledLesson[] }

const statusColor: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300",
  completed: "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300",
  cancelled: "bg-muted text-muted-foreground",
  no_show: "bg-destructive/10 text-destructive",
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

export function TodaySchedule({ lessons }: Props) {
  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b px-5 py-3">
        <CalendarClock className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Today&apos;s Schedule</h2>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          {lessons.length} lesson{lessons.length !== 1 ? "s" : ""}
        </span>
      </div>

      {lessons.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground text-center">
          No lessons scheduled for today.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                <th className="px-5 py-2 font-medium">Time</th>
                <th className="px-4 py-2 font-medium">Student</th>
                <th className="px-4 py-2 font-medium">Instructor</th>
                <th className="px-4 py-2 font-medium">Route</th>
                <th className="px-4 py-2 font-medium">Vehicle</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {lessons.map((lesson) => (
                <tr
                  key={lesson.id}
                  className="hover:bg-accent/40 cursor-pointer transition-colors"
                >
                  <td className="whitespace-nowrap px-5 py-2.5 font-medium tabular-nums">
                    {formatTime(lesson.scheduledStart)}
                    <span className="text-muted-foreground"> – {formatTime(lesson.scheduledEnd)}</span>
                  </td>
                  <td className="px-4 py-2.5">{lesson.studentName}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{lesson.instructorName}</td>
                  <td className="px-4 py-2.5 capitalize text-muted-foreground">
                    {lesson.routeType ?? "—"}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground">{lesson.vehicleName ?? "—"}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-medium capitalize",
                        statusColor[lesson.status] ?? statusColor.scheduled
                      )}
                    >
                      {lesson.status.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
