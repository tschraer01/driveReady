import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"

export const metadata = { title: "My Schedule — DriveReady" }

export default async function StudentSchedulePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()

  const { data: student } = await supabase
    .from("students")
    .select("id")
    .eq("org_id", profile?.org_id ?? "")
    .eq("email", user.email!)
    .maybeSingle()

  const { data: lessons } = student
    ? await supabase
        .from("lessons")
        .select("id, scheduled_start, scheduled_end, status, route_type, pickup_address, instructors(users(first_name, last_name)), vehicles(display_name)")
        .eq("student_id", student.id)
        .gte("scheduled_start", new Date().toISOString())
        .order("scheduled_start")
    : { data: [] }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="My Schedule" description="Upcoming driving lessons" />
      <Card>
        {!lessons || lessons.length === 0 ? (
          <EmptyState
            icon={<Calendar className="h-10 w-10" />}
            title="No upcoming lessons"
            description="Contact your driving school to schedule a lesson"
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
                      {new Date(l.scheduled_start).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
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
                    {l.vehicles?.display_name && (
                      <p className="text-sm text-muted-foreground">Vehicle: {l.vehicles.display_name}</p>
                    )}
                    {l.pickup_address && (
                      <p className="text-sm text-muted-foreground">Pickup: {l.pickup_address}</p>
                    )}
                    {l.route_type && (
                      <p className="text-sm text-muted-foreground capitalize">
                        Route: {l.route_type.replace(/_/g, " ")}
                      </p>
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
