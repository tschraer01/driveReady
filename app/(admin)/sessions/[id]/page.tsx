import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { statusBadge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/page-layout"
import { ArrowLeft } from "lucide-react"
import { updateSession } from "@/app/(admin)/sessions/new/actions"
export const metadata = { title: "Session Detail — DriveReady" }

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: rawLesson } = await supabase
    .from("lessons")
    .select(
      "*, students(first_name, last_name), instructors(users(first_name, last_name)), vehicles(display_name)"
    )
    .eq("id", id)
    .single()

  type LessonDetail = {
    id: string; status: string; scheduled_start: string; scheduled_end: string
    actual_hours: number | null; pickup_address: string | null; route_type: string | null; notes: string | null
    students: { first_name: string; last_name: string } | null
    instructors: { users: { first_name: string; last_name: string } | null } | null
    vehicles: { display_name: string } | null
  }
  const lesson = rawLesson as unknown as LessonDetail | null

  if (!lesson) notFound()

  return (
    <div className="p-6 space-y-6">
      <div>
        <Link
          href="/sessions"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sessions
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-foreground">
            Session —{" "}
            {lesson.students
              ? `${lesson.students.first_name} ${lesson.students.last_name}`
              : "Unknown Student"}
          </h1>
          {statusBadge(lesson.status)}
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date(lesson.scheduled_start).toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Session Details" />
          <CardContent>
            <dl className="space-y-3">
              {[
                ["Instructor", lesson.instructors?.users ? `${lesson.instructors.users.first_name} ${lesson.instructors.users.last_name}` : "—"],
                ["Vehicle", lesson.vehicles?.display_name ?? "—"],
                ["Route Type", lesson.route_type?.replace(/_/g, " ") ?? "—"],
                ["Start", new Date(lesson.scheduled_start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })],
                ["End", new Date(lesson.scheduled_end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })],
                ["Actual Hours", lesson.actual_hours ? `${lesson.actual_hours}h` : "—"],
                ["Pickup Address", lesson.pickup_address ?? "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-medium text-foreground text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Update Session" />
          <CardContent>
            <form action={updateSession} className="space-y-4">
              <input type="hidden" name="lesson_id" value={lesson.id} />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium">Status</label>
                <select
                  name="status"
                  defaultValue={lesson.status}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {["completed", "scheduled", "cancelled", "no_show"].map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium">Actual Hours</label>
                <input
                  name="actual_hours"
                  type="number"
                  min="0.5"
                  max="8"
                  step="0.5"
                  defaultValue={lesson.actual_hours ?? ""}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium">Notes</label>
                <textarea
                  name="notes"
                  defaultValue={lesson.notes ?? ""}
                  rows={4}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
              <Button type="submit" className="w-full">Save Changes</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
