import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"

export const metadata = { title: "Child's Schedule — DriveReady" }

export default async function ParentSchedulePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: guardian } = await supabase
    .from("guardians")
    .select("student_id")
    .eq("email", user.email!)
    .maybeSingle()

  const studentId = (guardian as { student_id: string } | null)?.student_id

  const { data: lessons } = studentId
    ? await supabase
        .from("lessons")
        .select("id, scheduled_start, scheduled_end, status, route_type, pickup_address, instructors(users(first_name, last_name)), vehicles(display_name)")
        .eq("student_id", studentId)
        .gte("scheduled_start", new Date().toISOString())
        .order("scheduled_start")
    : { data: [] }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Schedule" description="Upcoming driving lessons" />
      <Card>
        {!lessons || lessons.length === 0 ? (
          <EmptyState
            icon={<Calendar className="h-10 w-10" />}
            title="No upcoming lessons"
            description="No lessons scheduled yet"
          />
        ) : (
          <ul className="divide-y divide-border">
            {lessons.map((l: {
              id: string
              scheduled_start: string
              scheduled_end: string
              status: string
              route_type: string | null
              pickup_address: string | null
              instructors: { users: { first_name: string; last_name: string } | null } | null
              vehicles: { display_name: string } | null
            }) => (
              <li key={l.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold">
                      {new Date(l.scheduled_start).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(l.scheduled_start).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                      {" – "}
                      {new Date(l.scheduled_end).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    </p>
                    {l.instructors?.users && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Instructor: {l.instructors.users.first_name} {l.instructors.users.last_name}
                      </p>
                    )}
                    {l.pickup_address && (
                      <p className="text-sm text-muted-foreground">Pickup: {l.pickup_address}</p>
                    )}
                  </div>
                  {statusBadge(l.status)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
