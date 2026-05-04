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

  const warnDate = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]

  const [licenseAlerts, vehicleAlerts] = await Promise.all([
    supabase
      .from("instructor_licenses")
      .select("id, license_type, expires_date, instructors(users(first_name, last_name))")
      .eq("org_id", profile.org_id)
      .lte("expires_date", warnDate)
      .order("expires_date"),
    supabase
      .from("vehicle_documents")
      .select("id, label, doc_type, expires_date, vehicles(display_name)")
      .eq("org_id", profile.org_id)
      .lte("expires_date", warnDate)
      .order("expires_date"),
  ])

  return NextResponse.json({
    instructorLicenses: licenseAlerts.data ?? [],
    vehicleDocuments: vehicleAlerts.data ?? [],
  })
}
