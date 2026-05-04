import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { StatCard } from "@/components/admin/stat-card"
import { ComplianceAlerts, type ComplianceAlert } from "@/components/admin/compliance-alerts"
import { TodaySchedule, type ScheduledLesson } from "@/components/admin/today-schedule"
import { CertsReady, type CertReadyItem } from "@/components/admin/certs-ready"
import { CompletionsChart, type MonthlyCompletion } from "@/components/admin/completions-chart"

export const metadata = { title: "Dashboard — DriveReady" }

type LessonRow = {
  id: string
  scheduled_start: string
  scheduled_end: string
  status: string
  route_type: string | null
  pickup_address: string | null
  students: { first_name: string; last_name: string } | null
  instructors: { users: { first_name: string; last_name: string } | null } | null
  vehicles: { display_name: string } | null
}

type EnrollmentRow = {
  id: string
  total_hours_completed: number
  students: { first_name: string; last_name: string } | null
  btw_packages: { name: string; total_hours: number } | null
}

type InstructorLicenseRow = {
  id: string
  license_type: string
  expires_date: string
  instructors: { users: { first_name: string; last_name: string } | null } | null
}

type VehicleDocRow = {
  id: string
  label: string | null
  doc_type: string
  expires_date: string
  vehicles: { display_name: string } | null
}

function daysUntil(dateStr: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

function lastNMonths(n: number): { key: string; label: string }[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (n - 1 - i))
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleString("default", { month: "short" }),
    }
  })
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("users")
    .select("org_id, first_name")
    .eq("id", user.id)
    .single()
  if (!profile) redirect("/login")

  const { org_id: orgId, first_name: firstName } = profile

  const today = new Date()
  const todayStr = today.toISOString().split("T")[0]
  const warnDate = new Date(today.getTime() + 30 * 86400000).toISOString().split("T")[0]
  const sixMonthsAgo = (() => {
    const d = new Date()
    d.setMonth(d.getMonth() - 5)
    d.setDate(1)
    return d.toISOString().split("T")[0]
  })()

  const [
    activeStudentsRes,
    lessonsTodayRes,
    instructorLicensesRes,
    vehicleDocsRes,
    todayLessonsRes,
    completedEnrollmentsRes,
    enrollmentsForCertsRes,
    issuedCertsRes,
  ] = await Promise.all([
    supabase
      .from("enrollments")
      .select("*", { count: "exact", head: true })
      .eq("org_id", orgId)
      .eq("status", "active"),
    supabase
      .from("lessons")
      .select("*", { count: "exact", head: true })
      .eq("org_id", orgId)
      .eq("status", "scheduled")
      .gte("scheduled_start", `${todayStr}T00:00:00`)
      .lte("scheduled_start", `${todayStr}T23:59:59`),
    supabase
      .from("instructor_licenses")
      .select("id, license_type, expires_date, instructors(users(first_name, last_name))")
      .eq("org_id", orgId)
      .lte("expires_date", warnDate),
    supabase
      .from("vehicle_documents")
      .select("id, label, doc_type, expires_date, vehicles(display_name)")
      .eq("org_id", orgId)
      .lte("expires_date", warnDate),
    supabase
      .from("lessons")
      .select(
        "id, scheduled_start, scheduled_end, status, route_type, pickup_address, students(first_name, last_name), instructors(users(first_name, last_name)), vehicles(display_name)"
      )
      .eq("org_id", orgId)
      .gte("scheduled_start", `${todayStr}T00:00:00`)
      .lte("scheduled_start", `${todayStr}T23:59:59`)
      .order("scheduled_start"),
    supabase
      .from("enrollments")
      .select("completed_date")
      .eq("org_id", orgId)
      .eq("status", "completed")
      .gte("completed_date", sixMonthsAgo),
    supabase
      .from("enrollments")
      .select(
        "id, total_hours_completed, students(first_name, last_name), btw_packages(name, total_hours)"
      )
      .eq("org_id", orgId)
      .eq("status", "active"),
    supabase
      .from("dmv_certificates")
      .select("enrollment_id")
      .eq("org_id", orgId)
      .eq("status", "issued"),
  ])

  const alerts: ComplianceAlert[] = []

  const licenseRows = (instructorLicensesRes.data ?? []) as unknown as InstructorLicenseRow[]
  for (const lic of licenseRows) {
    const days = daysUntil(lic.expires_date)
    const users = lic.instructors?.users
    const name = users ? `${users.first_name} ${users.last_name}` : "Unknown Instructor"
    alerts.push({
      id: lic.id,
      type: "instructor_license",
      label: `${name} — ${lic.license_type} License`,
      subLabel: `Expires ${new Date(lic.expires_date).toLocaleDateString()}`,
      expiresDate: lic.expires_date,
      daysRemaining: days,
      href: "/compliance",
    })
  }

  const vehicleDocRows = (vehicleDocsRes.data ?? []) as unknown as VehicleDocRow[]
  for (const doc of vehicleDocRows) {
    const days = daysUntil(doc.expires_date)
    const vehicleName = doc.vehicles?.display_name ?? "Unknown Vehicle"
    alerts.push({
      id: doc.id,
      type: "vehicle_doc",
      label: `${vehicleName} — ${doc.label ?? doc.doc_type}`,
      subLabel: `Expires ${new Date(doc.expires_date).toLocaleDateString()}`,
      expiresDate: doc.expires_date,
      daysRemaining: days,
      href: "/compliance",
    })
  }

  const lessonRows = (todayLessonsRes.data ?? []) as unknown as LessonRow[]
  const todayLessons: ScheduledLesson[] = lessonRows.map((l) => ({
    id: l.id,
    scheduledStart: l.scheduled_start,
    scheduledEnd: l.scheduled_end,
    status: l.status,
    routeType: l.route_type,
    vehicleName: l.vehicles?.display_name ?? null,
    studentName: l.students
      ? `${l.students.first_name} ${l.students.last_name}`
      : "Unknown",
    instructorName: l.instructors?.users
      ? `${l.instructors.users.first_name} ${l.instructors.users.last_name}`
      : "Unknown",
  }))

  const issuedEnrollmentIds = new Set(
    (issuedCertsRes.data ?? []).map((c: { enrollment_id: string }) => c.enrollment_id)
  )
  const enrollmentRows = (enrollmentsForCertsRes.data ?? []) as unknown as EnrollmentRow[]
  const certsReady: CertReadyItem[] = enrollmentRows
    .filter((e) => {
      const pkg = e.btw_packages
      return pkg && e.total_hours_completed >= pkg.total_hours && !issuedEnrollmentIds.has(e.id)
    })
    .map((e) => ({
      enrollmentId: e.id,
      studentName: e.students
        ? `${e.students.first_name} ${e.students.last_name}`
        : "Unknown",
      hoursCompleted: e.total_hours_completed,
      hoursRequired: e.btw_packages!.total_hours,
      packageName: e.btw_packages!.name,
    }))

  const months = lastNMonths(6)
  const countByMonth: Record<string, number> = {}
  for (const { key } of months) countByMonth[key] = 0
  for (const row of completedEnrollmentsRes.data ?? []) {
    const key = (row.completed_date as string | null)?.substring(0, 7)
    if (key && key in countByMonth) countByMonth[key]++
  }
  const chartData: MonthlyCompletion[] = months.map(({ key, label }) => ({
    month: label,
    count: countByMonth[key] ?? 0,
  }))

  const activeStudentCount = activeStudentsRes.count ?? 0
  const lessonsTodayCount = lessonsTodayRes.count ?? 0
  const certsReadyCount = certsReady.length
  const alertCount = alerts.length

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {greeting}, {firstName ?? "there"} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Active Students" value={activeStudentCount} description="currently enrolled" />
        <StatCard title="Lessons Today" value={lessonsTodayCount} description="scheduled" />
        <StatCard
          title="Certs Ready to Issue"
          value={certsReadyCount}
          description="students completed all hours"
          variant={certsReadyCount > 0 ? "warn" : "default"}
          badge={certsReadyCount > 0 ? certsReadyCount : undefined}
        />
        <StatCard
          title="Compliance Alerts"
          value={alertCount}
          description="expiring within 30 days"
          variant={alertCount > 0 ? "alert" : "default"}
          badge={alertCount > 0 ? alertCount : undefined}
        />
      </div>

      {alerts.length > 0 && <ComplianceAlerts alerts={alerts} />}

      <div className="grid gap-4 lg:grid-cols-2">
        <TodaySchedule lessons={todayLessons} />
        <CertsReady items={certsReady} />
      </div>

      <CompletionsChart data={chartData} />
    </div>
  )
}
