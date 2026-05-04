import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

async function getOrgId(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase.from("users").select("org_id").eq("id", userId).single()
  return data?.org_id as string | undefined
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId(supabase, user.id)
  const body = await req.json()

  const { data, error } = await supabase
    .from("lessons")
    .update(body)
    .eq("id", id)
    .eq("org_id", orgId ?? "")
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  // If marking as completed, update enrollment hours
  if (body.status === "completed" && data.actual_hours && data.student_id) {
    const { data: enrollment } = await supabase
      .from("enrollments")
      .select("id, total_hours_completed")
      .eq("student_id", data.student_id)
      .eq("status", "active")
      .single()

    if (enrollment) {
      await supabase
        .from("enrollments")
        .update({ total_hours_completed: (enrollment.total_hours_completed ?? 0) + data.actual_hours })
        .eq("id", enrollment.id)
    }
  }

  return NextResponse.json({ data })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const orgId = await getOrgId(supabase, user.id)

  const { error } = await supabase
    .from("lessons")
    .delete()
    .eq("id", id)
    .eq("org_id", orgId ?? "")

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ success: true })
}
