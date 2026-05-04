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

  const [enrollmentsRes, issuedCertsRes] = await Promise.all([
    supabase
      .from("enrollments")
      .select(
        "id, total_hours_completed, enrolled_date, students(first_name, last_name, email), btw_packages(name, total_hours)"
      )
      .eq("org_id", profile.org_id)
      .eq("status", "active"),
    supabase
      .from("dmv_certificates")
      .select("enrollment_id")
      .eq("org_id", profile.org_id)
      .eq("status", "issued"),
  ])

  const issuedSet = new Set(
    (issuedCertsRes.data ?? []).map((c: { enrollment_id: string }) => c.enrollment_id)
  )

  const ready = (enrollmentsRes.data ?? []).filter((e: { id: string; total_hours_completed: number; btw_packages: { total_hours: number } | null }) => {
    return e.btw_packages && e.total_hours_completed >= e.btw_packages.total_hours && !issuedSet.has(e.id)
  })

  return NextResponse.json(ready)
}
