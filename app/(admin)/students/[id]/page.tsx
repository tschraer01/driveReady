import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge, statusBadge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, EmptyState } from "@/components/ui/page-layout"
import { ArrowLeft, Phone, Mail, MapPin, CalendarDays, FileText } from "lucide-react"

export const metadata = { title: "Student Profile — DriveReady" }

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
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

  const [{ data: student }, { data: rawEnrollments }, { data: lessons }, { data: certs }, { data: invoices }, { data: guardians }] =
    await Promise.all([
      supabase
        .from("students")
        .select("*")
        .eq("id", id)
        .eq("org_id", orgId)
        .single(),
      supabase
        .from("enrollments")
        .select("*, btw_packages(name, total_hours, classroom_hours)")
        .eq("student_id", id)
        .eq("org_id", orgId)
        .order("created_at", { ascending: false }),
      supabase
        .from("lessons")
        .select("id, scheduled_start, scheduled_end, status, route_type, actual_hours, instructors(users(first_name, last_name))")
        .eq("student_id", id)
        .eq("org_id", orgId)
        .order("scheduled_start", { ascending: false })
        .limit(20),
      supabase
        .from("dmv_certificates")
        .select("*")
        .eq("org_id", orgId)
        .in(
          "enrollment_id",
          []
        ),
      supabase
        .from("invoices")
        .select("id, amount, status, due_date, created_at")
        .eq("student_id", id)
        .eq("org_id", orgId)
        .order("created_at", { ascending: false }),
      supabase
        .from("guardians")
        .select("id, first_name, last_name, email, phone, relationship")
        .eq("student_id", id),
    ])

  type EnrollmentWithPackage = {
    id: string; status: string; total_hours_completed: number; classroom_hours_completed: number
    btw_packages: { name: string; total_hours: number; classroom_hours: number } | null
  }
  const enrollments = rawEnrollments as unknown as EnrollmentWithPackage[] | null

  if (!student) notFound()

  const activeEnrollment = enrollments?.find((e) => e.status === "active")
  const pkg = activeEnrollment?.btw_packages

  return (
    <div className="p-6 space-y-6">
      {/* Back + Header */}
      <div>
        <Link
          href="/students"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Students
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {student.first_name} {student.last_name}
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                {student.email}
              </span>
              {student.phone && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  {student.phone}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/sessions/new?student=${id}`} className={buttonVariants({ variant: "outline" })}>Log Session</Link>
            <Link href={`/schedule?student=${id}`} className={buttonVariants({})}>Schedule Lesson</Link>
          </div>
        </div>
      </div>

      {/* Active Enrollment Progress */}
      {activeEnrollment && pkg && (
        <Card>
          <CardHeader title="Active Enrollment" />
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Package</p>
                <p className="font-medium">{pkg.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">BTW Hours</p>
                <p className="font-medium">
                  {activeEnrollment.total_hours_completed} / {pkg.total_hours}h
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Classroom Hours</p>
                <p className="font-medium">
                  {activeEnrollment.classroom_hours_completed ?? 0} / {pkg.classroom_hours ?? 0}h
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="mt-0.5">{statusBadge(activeEnrollment.status)}</div>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Progress</span>
                <span>
                  {pkg.total_hours > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (activeEnrollment.total_hours_completed / pkg.total_hours) * 100
                        )
                      )
                    : 0}
                  %
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary transition-all"
                  style={{
                    width: `${pkg.total_hours > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (activeEnrollment.total_hours_completed / pkg.total_hours) * 100
                          )
                        )
                      : 0}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Sessions */}
        <Card>
          <CardHeader
            title="Recent Sessions"
            action={
              <Link href={`/sessions/new?student=${id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>+ Log Session</Link>
            }
          />
          <CardContent>
            {!lessons || lessons.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sessions yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {lessons.slice(0, 8).map((l: {
                  id: string
                  scheduled_start: string
                  scheduled_end: string
                  status: string
                  route_type: string | null
                  actual_hours: number | null
                  instructors: { users: { first_name: string; last_name: string } | null } | null
                }) => (
                  <li key={l.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">
                        {new Date(l.scheduled_start).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                        {l.route_type && ` · ${l.route_type.replace(/_/g, " ")}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {l.instructors?.users
                          ? `${l.instructors.users.first_name} ${l.instructors.users.last_name}`
                          : "No instructor"}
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

        {/* Invoices */}
        <Card>
          <CardHeader title="Invoices" />
          <CardContent>
            {!invoices || invoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No invoices yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {invoices.slice(0, 8).map((inv: {
                  id: string
                  amount: number
                  status: string
                  due_date: string | null
                  created_at: string
                }) => (
                  <li key={inv.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">
                        ${(inv.amount / 100).toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(inv.created_at).toLocaleDateString()}
                        {inv.due_date
                          ? ` · Due ${new Date(inv.due_date).toLocaleDateString()}`
                          : ""}
                      </p>
                    </div>
                    {statusBadge(inv.status)}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Guardians */}
      {guardians && guardians.length > 0 && (
        <Card>
          <CardHeader title="Guardians / Parents" />
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {(guardians as { id: string; first_name: string; last_name: string; email: string; phone: string | null; relationship: string | null }[]).map((g) => (
                <div key={g.id} className="rounded-lg border border-border p-3">
                  <p className="font-medium text-sm">
                    {g.first_name} {g.last_name}
                    {g.relationship && <span className="ml-2 text-xs text-muted-foreground">({g.relationship})</span>}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{g.email}</p>
                  {g.phone && (
                    <p className="text-xs text-muted-foreground">{g.phone}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
