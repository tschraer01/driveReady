import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge, statusBadge } from "@/components/ui/badge"
import { PageHeader, Card, EmptyState } from "@/components/ui/page-layout"
import { Users, UserPlus, Search } from "lucide-react"

export const metadata = { title: "Students — DriveReady" }

type StudentRow = {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  is_active: boolean
  enrollments: {
    id: string
    status: string
    total_hours_completed: number
    btw_packages: { name: string; total_hours: number } | null
  }[]
}

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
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
  const { q: rawQ, status: rawStatus } = await searchParams
  const q = rawQ ?? ""
  const statusFilter = rawStatus ?? ""

  let query = supabase
    .from("students")
    .select(
      "id, first_name, last_name, email, phone, is_active, enrollments(id, status, total_hours_completed, btw_packages(name, total_hours))"
    )
    .eq("org_id", orgId)
    .order("last_name")

  if (q) {
    query = query.or(
      `first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`
    )
  }

  const { data: students } = await query

  const filtered = (students ?? []).filter((s: StudentRow) => {
    if (!statusFilter) return true
    const activeEnrollment = s.enrollments?.find(
      (e) => e.status === "active" || e.status === "completed"
    )
    const currentStatus = activeEnrollment?.status ?? "no_enrollment"
    return currentStatus === statusFilter
  })

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Students"
        description="Manage enrolled students and their progress"
        action={
          <Link href="/students/new" className={buttonVariants({})}>
            <UserPlus className="h-4 w-4 mr-2" />
            Enroll Student
          </Link>
        }
      />

      {/* Search + Filters */}
      <Card>
        <div className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <form method="GET" className="flex flex-1 gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Search by name or email…"
                className="flex h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <input type="hidden" name="status" value={statusFilter} />
            <Button type="submit" variant="outline" size="sm">
              Search
            </Button>
          </form>

          <div className="flex gap-2 flex-wrap">
            {["", "active", "completed"].map((s) => (
              <Link
                key={s}
                href={`/students?q=${q}&status=${s}`}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  statusFilter === s
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                }`}
              >
                {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </Link>
            ))}
          </div>
        </div>
      </Card>

      {/* Student Table */}
      <Card>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="h-10 w-10" />}
            title="No students found"
            description={
              q
                ? "Try a different search term"
                : "Enroll your first student to get started"
            }
            action={
              !q && (
                <Link href="/students/new" className={buttonVariants({})}>Enroll Student</Link>
              )
            }
          />
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                    Student
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                    Package
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                    Progress
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((student: StudentRow) => {
                  const enrollment = student.enrollments?.[0]
                  const pkg = enrollment?.btw_packages
                  const pct =
                    pkg && pkg.total_hours > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (enrollment.total_hours_completed / pkg.total_hours) * 100
                          )
                        )
                      : null

                  return (
                    <tr
                      key={student.id}
                      className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        {student.first_name} {student.last_name}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{student.email}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {pkg?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        {pct !== null ? (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 rounded-full bg-muted">
                              <div
                                className="h-1.5 rounded-full bg-primary transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {enrollment?.total_hours_completed ?? 0}/{pkg?.total_hours}h
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {enrollment
                          ? statusBadge(enrollment.status)
                          : <Badge variant="outline">No enrollment</Badge>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/students/${student.id}`}
                          className="text-xs text-primary hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
