import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import { ClipboardList } from "lucide-react"

export const metadata = { title: "My Sessions — DriveReady" }

export default async function StudentSessionsPage() {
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
        .select("id, scheduled_start, scheduled_end, status, route_type, actual_hours, notes, instructors(users(first_name, last_name))")
        .eq("student_id", student.id)
        .order("scheduled_start", { ascending: false })
    : { data: [] }

  const totalHours = (lessons ?? []).reduce((sum: number, l: { actual_hours: number | null }) => sum + (l.actual_hours ?? 0), 0)

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="My Sessions" description={`${totalHours}h total completed`} />
      <Card>
        {!lessons || lessons.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-10 w-10" />}
            title="No sessions yet"
            description="Your completed sessions will appear here"
          />
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Instructor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Route Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Hours</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((l: {
                  id: string
                  scheduled_start: string
                  status: string
                  route_type: string | null
                  actual_hours: number | null
                  notes: string | null
                  instructors: { users: { first_name: string; last_name: string } | null } | null
                }) => (
                  <tr key={l.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      {new Date(l.scheduled_start).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {l.instructors?.users ? `${l.instructors.users.first_name} ${l.instructors.users.last_name}` : "—"}
                    </td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">
                      {l.route_type?.replace(/_/g, " ") ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{l.actual_hours ?? "—"}h</td>
                    <td className="px-4 py-3">{statusBadge(l.status)}</td>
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
