"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import type { LessonStatus } from "@/lib/supabase/types"

export async function createSession(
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

  const studentId = formData.get("student_id") as string
  const instructorId = formData.get("instructor_id") as string
  const vehicleId = (formData.get("vehicle_id") as string) || null
  const scheduledDate = formData.get("scheduled_date") as string
  const scheduledStart = formData.get("scheduled_start") as string
  const scheduledEnd = formData.get("scheduled_end") as string
  const routeType = (formData.get("route_type") as string) || null
  const pickupAddress = (formData.get("pickup_address") as string) || null
  const actualHours = formData.get("actual_hours")
    ? parseFloat(formData.get("actual_hours") as string)
    : null
  const notes = (formData.get("notes") as string) || null
  const status = ((formData.get("status") as string) || "completed") as LessonStatus

  const startDt = `${scheduledDate}T${scheduledStart}:00`
  const endDt = `${scheduledDate}T${scheduledEnd}:00`

  // Find active enrollment to get enrollment_id
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id, total_hours_completed")
    .eq("student_id", studentId)
    .eq("org_id", orgId)
    .eq("status", "active")
    .maybeSingle()

  const { data: lesson, error } = await supabase
    .from("lessons")
    .insert({
      org_id: orgId,
      enrollment_id: enrollment?.id ?? "",
      student_id: studentId,
      instructor_id: instructorId || "",
      vehicle_id: vehicleId,
      scheduled_start: startDt,
      scheduled_end: endDt,
      actual_hours: actualHours,
      status,
      route_type: routeType,
      pickup_address: pickupAddress,
      notes,
      lesson_number: null,
    })
    .select("id")
    .single()

  if (error || !lesson) {
    return { error: error?.message ?? "Failed to create session" }
  }

  // Update enrollment total_hours_completed if session is completed
  if (status === "completed" && actualHours && enrollment) {
    await supabase
      .from("enrollments")
      .update({
        total_hours_completed: enrollment.total_hours_completed + actualHours,
      })
      .eq("id", enrollment.id)
  }

  redirect(`/sessions/${lesson.id}`)
}

export async function updateSession(formData: FormData): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const lessonId = formData.get("lesson_id") as string
  const status = (formData.get("status") as string) as LessonStatus
  const actualHours = formData.get("actual_hours")
    ? parseFloat(formData.get("actual_hours") as string)
    : null
  const notes = (formData.get("notes") as string) || null

  await supabase
    .from("lessons")
    .update({ status, actual_hours: actualHours, notes })
    .eq("id", lessonId)

  redirect(`/sessions/${lessonId}`)
}
