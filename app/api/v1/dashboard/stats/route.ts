import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase
    .from("users")
    .select("org_id")
    .eq("id", user.id)
    .single()
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 })

  const { org_id: orgId } = profile
  const todayStr = new Date().toISOString().split("T")[0]
  const warnDate = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]

  const [activeStudents, lessonsToday, alerts, certsReady] = await Promise.all([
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
      .select("*", { count: "exact", head: true })
      .eq("org_id", orgId)
      .lte("expires_date", warnDate),
    supabase
      .from("enrollments")
      .select("id, total_hours_completed, btw_packages(total_hours)")
      .eq("org_id", orgId)
      .eq("status", "active"),
  ])

  const issuedCerts = await supabase
    .from("dmv_certificates")
    .select("enrollment_id")
    .eq("org_id", orgId)
    .eq("status", "issued")

  const issuedSet = new Set((issuedCerts.data ?? []).map((c: { enrollment_id: string }) => c.enrollment_id))
  const certsReadyCount = (certsReady.data ?? []).filter((e: { id: string; total_hours_completed: number; btw_packages: { total_hours: number } | null }) => {
    return e.btw_packages && e.total_hours_completed >= e.btw_packages.total_hours && !issuedSet.has(e.id)
  }).length

  return NextResponse.json({
    activeStudents: activeStudents.count ?? 0,
    lessonsToday: lessonsToday.count ?? 0,
    complianceAlerts: alerts.count ?? 0,
    certsReady: certsReadyCount,
  })
}
