"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function enrollStudent(
  _prevState: { error?: string },
  formData: FormData
) {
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
  if (!profile) return { error: "Profile not found" }

  const orgId = profile.org_id

  const firstName = formData.get("first_name") as string
  const lastName = formData.get("last_name") as string
  const email = formData.get("email") as string
  const phone = (formData.get("phone") as string) || null
  const dateOfBirth = (formData.get("date_of_birth") as string) || null
  const address = (formData.get("address") as string) || null
  const city = (formData.get("city") as string) || null
  const state = (formData.get("state") as string) || null
  const zip = (formData.get("zip") as string) || null
  const packageId = formData.get("package_id") as string
  const enrollmentDate = formData.get("enrollment_date") as string
  const permitNumber = (formData.get("permit_number") as string) || null
  const permitExpiry = (formData.get("permit_expiry") as string) || null

  // Check for duplicate email
  const { data: existing } = await supabase
    .from("students")
    .select("id")
    .eq("org_id", orgId)
    .eq("email", email)
    .maybeSingle()

  if (existing) {
    return { error: "A student with this email already exists." }
  }

  const { data: student, error: studentError } = await supabase
    .from("students")
    .insert({
      org_id: orgId,
      user_id: null,
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      date_of_birth: dateOfBirth ?? "",
      address_line1: address,
      city,
      state,
      zip,
      is_active: true,
      notes: null,
      permit_number: null,
      permit_state: null,
      permit_issued: null,
      permit_expires: null,
    })
    .select("id")
    .single()

  if (studentError || !student) {
    return { error: studentError?.message ?? "Failed to create student" }
  }

  const { error: enrollError } = await supabase.from("enrollments").insert({
    org_id: orgId,
    student_id: student.id,
    package_id: packageId,
    status: "active",
    enrolled_date: enrollmentDate,
    permit_number: permitNumber,
    permit_expiry: permitExpiry,
    total_hours_completed: 0,
    classroom_hours_completed: 0,
    instructor_id: null,
    completed_date: null,
    notes: null,
  })

  if (enrollError) {
    return { error: enrollError.message }
  }

  // Optionally add guardian
  const guardianEmail = formData.get("guardian_email") as string
  if (guardianEmail) {
    await supabase.from("guardians").insert({
      student_id: student.id,
      org_id: orgId,
      user_id: null,
      first_name: (formData.get("guardian_first_name") as string) || "",
      last_name: (formData.get("guardian_last_name") as string) || "",
      email: guardianEmail,
      phone: (formData.get("guardian_phone") as string) || null,
      relationship: (formData.get("guardian_relationship") as string) || "parent",
      receives_reminders: false,
    })
  }

  redirect(`/students/${student.id}`)
}
