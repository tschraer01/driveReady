import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

// POST /api/v1/certificates — issue a DMV certificate
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("users").select("org_id").eq("id", user.id).single()
  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).limit(1).maybeSingle()
  if (roleRow?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const { enrollment_id, student_id } = await req.json()
  if (!enrollment_id || !student_id) {
    return NextResponse.json({ error: "enrollment_id and student_id required" }, { status: 400 })
  }

  // Generate a cert number: CERT-{year}-{random 6 digits}
  const certNumber = `CERT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`

  const { data, error } = await supabase
    .from("dmv_certificates")
    .insert({
      org_id: profile?.org_id ?? "",
      enrollment_id,
      student_id,
      cert_number: certNumber,
      state_code: "",
      form_name: "",
      hours_completed: 0,
      training_start: new Date().toISOString(),
      training_end: new Date().toISOString(),
      instructor_id: "",
      status: "issued",
      issued_date: new Date().toISOString(),
      issued_at: new Date().toISOString(),
      issued_by: user.id,
      pdf_url: null,
      voided_at: null,
      void_reason: null,
      sent_to_student: false,
      sent_at: null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  // Mark enrollment as completed
  await supabase
    .from("enrollments")
    .update({ status: "completed" })
    .eq("id", enrollment_id)

  return NextResponse.json({ data }, { status: 201 })
}
