import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { statusBadge } from "@/components/ui/badge"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { ClipboardList, Plus } from "lucide-react"

export const metadata = { title: "BTW Sessions — DriveReady" }

type LessonRow = {
  id: string
  scheduled_start: string
  scheduled_end: string
  actual_hours: number | null
  status: string
  route_type: string | null
  students: { first_name: string; last_name: string } | null
  instructors: { users: { first_name: string; last_name: string } | null } | null
  vehicles: { display_name: string } | null
}

export default async function SessionsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; instructor?: string }>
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

  const today = new Date()
  const defaultTo = today.toISOString().split("T")[0]
  const defaultFrom = new Date(today.getTime() - 30 * 86400000).toISOString().split("T")[0]
  const { from: rawFrom, to: rawTo } = await searchParams
  const from = rawFrom ?? defaultFrom
  const to = rawTo ?? defaultTo

  const { data: lessons } = await supabase
    .from("lessons")
    .select(
      "id, scheduled_start, scheduled_end, actual_hours, status, route_type, students(first_name, last_name), instructors(users(first_name, last_name)), vehicles(display_name)"
    )
    .eq("org_id", orgId)
    .gte("scheduled_start", `${from}T00:00:00`)
    .lte("scheduled_start", `${to}T23:59:59`)
    .order("scheduled_start", { ascending: false })

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="BTW Session Log"
        description="Behind-the-wheel driving lessons"
        action={
          <Link href="/sessions/new" className={buttonVariants({})}>
            <Plus className="h-4 w-4 mr-2" />
            Log Session
          </Link>
        }
      />

      {/* Date Range Filter */}
      <Card>
        <form method="GET" className="flex flex-wrap items-end gap-3 p-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-muted-foreground">From</label>
            <input
              name="from"
              type="date"
              defaultValue={from}
              className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-muted-foreground">To</label>
            <input
              name="to"
              type="date"
              defaultValue={to}
              className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
          <Button type="submit" variant="outline">Filter</Button>
        </form>
      </Card>

      {/* Sessions Table */}
      <Card>
        {!lessons || lessons.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-10 w-10" />}
            title="No sessions found"
            description="Adjust the date range or log a new session"
            action={
              <Link href="/sessions/new" className={buttonVariants({})}>Log Session</Link>
            }
          />
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Date & Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Instructor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Vehicle</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Route Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Hours</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {(lessons as LessonRow[]).map((lesson) => (
                  <tr
                    key={lesson.id}
                    className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {new Date(lesson.scheduled_start).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(lesson.scheduled_start).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {lesson.students
                        ? `${lesson.students.first_name} ${lesson.students.last_name}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {lesson.instructors?.users
                        ? `${lesson.instructors.users.first_name} ${lesson.instructors.users.last_name}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {lesson.vehicles?.display_name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground capitalize">
                      {lesson.route_type?.replace(/_/g, " ") ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {lesson.actual_hours ?? "—"}h
                    </td>
                    <td className="px-4 py-3">
                      {statusBadge(lesson.status)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/sessions/${lesson.id}`}
                        className="text-xs text-primary hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
