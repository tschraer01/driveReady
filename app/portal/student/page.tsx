import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader } from "@/components/ui/page-layout"
import { statusBadge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export const metadata = { title: "My Progress — DriveReady" }

export default async function StudentPortalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("users")
    .select("first_name, last_name, org_id")
    .eq("id", user.id)
    .single()

  const { data: student } = await supabase
    .from("students")
    .select("id")
    .eq("org_id", profile?.org_id ?? "")
    .eq("email", user.email!)
    .maybeSingle()

  const studentId = student?.id

  const [{ data: rawEnrollment }, { data: recentLessons }] = await Promise.all([
    studentId
      ? supabase
          .from("enrollments")
          .select("*, btw_packages(name, total_hours, classroom_hours)")
          .eq("student_id", studentId)
          .eq("status", "active")
          .single()
      : Promise.resolve({ data: null }),
    studentId
      ? supabase
          .from("lessons")
          .select("id, scheduled_start, scheduled_end, status, route_type, actual_hours, instructors(users(first_name, last_name))")
          .eq("student_id", studentId)
          .order("scheduled_start", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] }),
  ])

  type EnrollmentWithPkg = {
    total_hours_completed: number; classroom_hours_completed: number; status: string
    btw_packages: { name: string; total_hours: number; classroom_hours: number } | null
  }
  const enrollment = rawEnrollment as unknown as EnrollmentWithPkg | null

  const pkg = enrollment?.btw_packages
  const pct = pkg && pkg.total_hours > 0
    ? Math.min(100, Math.round((enrollment.total_hours_completed / pkg.total_hours) * 100))
    : 0

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {greeting}, {profile?.first_name ?? "there"}!
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      {enrollment && pkg ? (
        <Card>
          <CardHeader title="My Training Progress" />
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 mb-4">
              <div>
                <p className="text-xs text-muted-foreground">Package</p>
                <p className="font-medium">{pkg.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">BTW Hours</p>
                <p className="font-medium">{enrollment.total_hours_completed} / {pkg.total_hours}h</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="mt-0.5">{statusBadge(enrollment.status)}</div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>Progress</span>
                <span>{pct}%</span>
              </div>
              <div className="h-3 rounded-full bg-muted">
                <div
                  className="h-3 rounded-full bg-primary transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No active enrollment found. Contact your driving school.
          </CardContent>
        </Card>
      )}

      {/* Recent Sessions */}
      <Card>
        <CardHeader
          title="Recent Sessions"
          action={
            <Link href="/portal/student/sessions" className="text-xs text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />
        <CardContent>
          {!recentLessons || recentLessons.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sessions yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recentLessons.map((l: { id: string; scheduled_start: string; status: string; route_type: string | null; actual_hours: number | null; instructors: { users: { first_name: string; last_name: string } | null } | null }) => (
                <li key={l.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">
                      {new Date(l.scheduled_start).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {l.route_type ? ` · ${l.route_type.replace(/_/g, " ")}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {l.instructors?.users ? `${l.instructors.users.first_name} ${l.instructors.users.last_name}` : ""}
                      {l.actual_hours ? ` · ${l.actual_hours}h` : ""}
                    </p>
                  </div>
                  {statusBadge(l.status)}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
