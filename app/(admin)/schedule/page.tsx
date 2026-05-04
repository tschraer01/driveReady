import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { statusBadge } from "@/components/ui/badge"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { Calendar, Plus, ChevronLeft, ChevronRight } from "lucide-react"

export const metadata = { title: "Schedule — DriveReady" }

type LessonRow = {
  id: string
  scheduled_start: string
  scheduled_end: string
  status: string
  route_type: string | null
  students: { first_name: string; last_name: string } | null
  instructors: { users: { first_name: string; last_name: string } | null } | null
  vehicles: { display_name: string } | null
}

function getWeekBounds(date: Date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  return { monday, sunday }
}

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()
  if (!profile) redirect("/login")

  const { org_id: orgId } = profile

  const { week } = await searchParams
  const weekAnchor = week
    ? new Date(week)
    : new Date()
  const { monday, sunday } = getWeekBounds(weekAnchor)

  const prevWeek = new Date(monday)
  prevWeek.setDate(prevWeek.getDate() - 7)
  const nextWeek = new Date(monday)
  nextWeek.setDate(nextWeek.getDate() + 7)

  const { data: lessons } = await supabase
    .from("lessons")
    .select(
      "id, scheduled_start, scheduled_end, status, route_type, students(first_name, last_name), instructors(users(first_name, last_name)), vehicles(display_name)"
    )
    .eq("org_id", orgId)
    .gte("scheduled_start", monday.toISOString())
    .lte("scheduled_start", sunday.toISOString())
    .order("scheduled_start")

  // Group by day of week
  const byDay: Record<number, LessonRow[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
  for (const lesson of (lessons ?? []) as LessonRow[]) {
    const d = new Date(lesson.scheduled_start)
    // 0=Mon ... 6=Sun
    const dow = (d.getDay() + 6) % 7
    byDay[dow].push(lesson)
  }

  const weekLabel = `${monday.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${sunday.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Schedule"
        description="Weekly view of all driving lessons"
        action={
          <Link href="/sessions/new" className={buttonVariants({})}>
            <Plus className="h-4 w-4 mr-2" />
            Schedule Lesson
          </Link>
        }
      />

      {/* Week Navigation */}
      <Card>
        <div className="flex items-center justify-between p-4">
          <Link
            href={`/schedule?week=${prevWeek.toISOString().split("T")[0]}`}
            className="p-1.5 rounded-md hover:bg-muted transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-sm">{weekLabel}</span>
          </div>
          <Link
            href={`/schedule?week=${nextWeek.toISOString().split("T")[0]}`}
            className="p-1.5 rounded-md hover:bg-muted transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </Card>

      {/* Week Grid */}
      <div className="grid grid-cols-7 gap-3">
        {WEEK_DAYS.map((day, idx) => {
          const date = new Date(monday)
          date.setDate(monday.getDate() + idx)
          const isToday = date.toDateString() === new Date().toDateString()
          const dayLessons = byDay[idx] ?? []

          return (
            <div key={day} className="min-h-32">
              <div
                className={`text-center py-1.5 rounded-t-lg text-xs font-medium mb-2 ${
                  isToday
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <div>{day}</div>
                <div className={isToday ? "text-primary-foreground/80" : "text-muted-foreground"}>
                  {date.getDate()}
                </div>
              </div>
              <div className="space-y-1.5">
                {dayLessons.length === 0 ? (
                  <div className="text-xs text-center text-muted-foreground py-4">—</div>
                ) : (
                  dayLessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      href={`/sessions/${lesson.id}`}
                      className="block rounded-md border border-border bg-card p-1.5 hover:border-primary transition-colors"
                    >
                      <p className="text-xs font-medium truncate">
                        {new Date(lesson.scheduled_start).toLocaleTimeString([], {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {lesson.students
                          ? `${lesson.students.first_name} ${lesson.students.last_name[0]}.`
                          : "—"}
                      </p>
                      <div className="mt-0.5">
                        {statusBadge(lesson.status)}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Upcoming List */}
      <Card>
        <div className="p-4">
          <h3 className="font-semibold text-foreground mb-4">All Lessons This Week</h3>
          {!lessons || lessons.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-10 w-10" />}
              title="No lessons this week"
              description="Schedule a lesson to see it here"
            />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Date & Time</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Student</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Instructor</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Vehicle</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {(lessons as LessonRow[]).map((l) => (
                    <tr key={l.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-3 py-2.5">
                        <p className="font-medium">
                          {new Date(l.scheduled_start).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(l.scheduled_start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          {" – "}
                          {new Date(l.scheduled_end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        {l.students ? `${l.students.first_name} ${l.students.last_name}` : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {l.instructors?.users
                          ? `${l.instructors.users.first_name} ${l.instructors.users.last_name}`
                          : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {l.vehicles?.display_name ?? "—"}
                      </td>
                      <td className="px-3 py-2.5">{statusBadge(l.status)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <Link href={`/sessions/${l.id}`} className="text-xs text-primary hover:underline">
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
